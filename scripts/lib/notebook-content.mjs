import { createHash } from 'node:crypto';
import catalog from '../../content/notebook/catalog.mjs';

// Pure Node ESM: no filesystem, network, clock, export or publication side effects.
// This is an operator-supplied approval policy check, NOT identity/consent proof.
const DRAFT_FIELDS = ['slug', 'title', 'deck', 'author', 'disclosure', 'blocks', 'sources'];
const PUBLICATION_FIELDS = [...DRAFT_FIELDS, 'publishedOn', 'updatedOn'];
const reserved = new Set([
  ...catalog.reservedSlugs,
  ...catalog.pages.filter(page => page.kind === 'legacy-story').map(page => page.route.slice('/notes/'.length)),
]);

export class NotebookContentError extends Error {
  constructor(path, reason) {
    super(`${path}: ${reason}`);
    this.name = 'NotebookContentError';
    this.code = 'INVALID_NOTEBOOK_CONTENT';
  }
}
const fail = (path, reason) => { throw new NotebookContentError(path, reason); };

function freeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

function record(value, fields, path, required = fields) {
  if (!value || typeof value !== 'object' || ![Object.prototype, null].includes(Object.getPrototypeOf(value))) {
    fail(path, 'expected a plain object');
  }
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== 'string' || !fields.includes(key)) fail(path, 'unexpected field');
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor.enumerable || !Object.hasOwn(descriptor, 'value')) fail(path, 'expected enumerable data fields');
  }
  for (const key of required) if (!Object.hasOwn(value, key)) fail(path, `missing field ${key}`);
  return value;
}

function array(value, path, min, max) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype || value.length < min || value.length > max) {
    fail(path, `expected an array with ${min}..${max} entries`);
  }
  if (Reflect.ownKeys(value).length !== value.length + 1) fail(path, 'expected dense array without extra fields');
  for (let index = 0; index < value.length; index++) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value')) fail(path, 'expected dense array of data values');
  }
  return value;
}

function text(value, path, max = 20000) {
  if (typeof value !== 'string' || !value.trim() || value.length > max || !value.isWellFormed()
      || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value)) {
    fail(path, 'expected nonblank, bounded plain text without control characters');
  }
  return value; // Never trim, interpret Markdown/HTML, or silently repair content.
}

function slugSyntax(value, path) {
  if (typeof value !== 'string' || value.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    fail(path, 'invalid slug');
  }
  return value;
}
function slug(value) {
  slugSyntax(value, 'note.slug');
  if (reserved.has(value)) fail('note.slug', 'reserved or existing legacy slug');
  if (catalog.retiredSlugs.includes(value)) fail('note.slug', 'retired slug');
  return value;
}

function sourceURL(value, path) {
  text(value, path, 2048);
  // Conservative public HTTPS syntax. No relative, credentialed, intranet or IP URLs.
  // No DNS/network access: public reachability and prose privacy need manual review.
  if (!/^https:\/\/[a-zA-Z0-9.-]+(?::443)?(?:[/?#]|$)/.test(value)
      || /[^\x21-\x7e]|[<>"'\\]/.test(value)
      || /%(?:0[0-9a-f]|1[0-9a-f]|7f)/i.test(value)) fail(path, 'unsafe source URL');
  let url;
  try { url = new URL(value); } catch { fail(path, 'invalid source URL'); }
  const host = url.hostname;
  if (url.protocol !== 'https:' || url.username || url.password || url.port
      || !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*$/.test(host)
      || host.length > 253 || host.split('.').some(label => label.length > 63)
      || /(?:^|\.)(?:localhost|local|localdomain|internal|intranet|lan|home|home\.arpa|test|invalid|onion)$/.test(host)) {
    fail(path, 'unsafe source URL');
  }
  return value;
}

// A closed comparison. Every reader-visible label lives in the data
// projection, including units, schematic limits and caption; no generated copy.
const MAP_FIELDS = ['heading', 'before', 'after', 'comparison', 'references', 'scope', 'storage', 'preservation', 'provenance', 'caption'];
function documentMap(value, path) {
  record(value, ['type', ...MAP_FIELDS, 'gesture'], path, ['type', ...MAP_FIELDS]);
  const labels = (input, fields, at) => {
    record(input, fields, at);
    return Object.fromEntries(fields.map(key => [key, text(input[key], `${at}.${key}`, 1000)]));
  };
  record(value.references, ['heading', 'labels', 'note'], `${path}.references`);
  return {
    type: 'document-map',
    heading: text(value.heading, `${path}.heading`, 300),
    before: labels(value.before, ['heading', 'label', 'measurement'], `${path}.before`),
    after: labels(value.after, ['heading', 'label', 'measurement'], `${path}.after`),
    comparison: text(value.comparison, `${path}.comparison`, 300),
    references: {
      heading: text(value.references.heading, `${path}.references.heading`, 300),
      labels: array(value.references.labels, `${path}.references.labels`, 4, 4).map((v, i) => text(v, `${path}.references.labels[${i}]`, 120)),
      note: text(value.references.note, `${path}.references.note`, 1000),
    },
    scope: text(value.scope, `${path}.scope`, 1000),
    storage: labels(value.storage, ['heading', 'measurement', 'delta'], `${path}.storage`),
    preservation: labels(value.preservation, ['heading', 'duplicates', 'verification'], `${path}.preservation`),
    provenance: text(value.provenance, `${path}.provenance`, 1000),
    caption: text(value.caption, `${path}.caption`, 2000),
    ...(Object.hasOwn(value, 'gesture') ? { gesture: labels(value.gesture, ['label', 'hint'], `${path}.gesture`) } : {}),
  };
}

// Recorded gate runs: one test page, a 2x2 grid of this page under each rule
// combination, and one known-bad control. Every visible label is committed data;
// outcomes are a closed enum used only for styling and the reveal order.
const GATE_FIELDS = ['heading', 'intro', 'predict', 'test', 'grid', 'control', 'grain', 'controls', 'provenance'];
const GATE_CONTROLS = ['runTest', 'runPage', 'choose', 'fixBase', 'fixData', 'other', 'runControl', 'reset', 'notRun', 'guess'];
function gateRuns(value, path) {
  record(value, ['type', ...GATE_FIELDS], path);
  const run = (input, at) => {
    record(input, ['outcome', 'summary', 'message'], at);
    if (!['passed', 'refused'].includes(input.outcome)) fail(`${at}.outcome`, 'expected passed or refused');
    return { outcome: input.outcome, summary: text(input.summary, `${at}.summary`, 120), message: text(input.message, `${at}.message`, 300) };
  };
  const labels = (input, at, n, max) => array(input, at, n, n).map((v, i) => text(v, `${at}[${i}]`, max));
  record(value.predict, ['question', 'options', 'reveal'], `${path}.predict`);
  record(value.test, ['heading', 'code', 'run'], `${path}.test`);
  record(value.grid, ['heading', 'rows', 'columns', 'cells'], `${path}.grid`);
  record(value.control, ['heading', 'run'], `${path}.control`);
  record(value.grain, ['heading', 'note'], `${path}.grain`);
  record(value.controls, GATE_CONTROLS, `${path}.controls`);
  return {
    type: 'gate-runs',
    heading: text(value.heading, `${path}.heading`, 300),
    intro: text(value.intro, `${path}.intro`, 1000),
    predict: {
      question: text(value.predict.question, `${path}.predict.question`, 300),
      options: labels(value.predict.options, `${path}.predict.options`, 3, 60),
      reveal: text(value.predict.reveal, `${path}.predict.reveal`, 1000),
    },
    test: {
      heading: text(value.test.heading, `${path}.test.heading`, 300),
      code: text(value.test.code, `${path}.test.code`, 2000),
      run: run(value.test.run, `${path}.test.run`),
    },
    grid: {
      heading: text(value.grid.heading, `${path}.grid.heading`, 300),
      rows: labels(value.grid.rows, `${path}.grid.rows`, 2, 120),
      columns: labels(value.grid.columns, `${path}.grid.columns`, 2, 120),
      cells: array(value.grid.cells, `${path}.grid.cells`, 4, 4).map((cell, i) => run(cell, `${path}.grid.cells[${i}]`)),
    },
    control: { heading: text(value.control.heading, `${path}.control.heading`, 300), run: run(value.control.run, `${path}.control.run`) },
    grain: { heading: text(value.grain.heading, `${path}.grain.heading`, 300), note: text(value.grain.note, `${path}.grain.note`, 1000) },
    controls: Object.fromEntries(GATE_CONTROLS.map(key => [key, text(value.controls[key], `${path}.controls.${key}`, 120)])),
    provenance: text(value.provenance, `${path}.provenance`, 1000),
  };
}

function block(value, index) {
  const path = `note.blocks[${index}]`;
  // Read the discriminant only after ruling out accessors and unexpected fields.
  record(value, ['type', 'text', 'level', 'ordered', 'items', 'language', ...new Set([...MAP_FIELDS, 'gesture', ...GATE_FIELDS])], path, ['type']);
  switch (value.type) {
    case 'document-map': return documentMap(value, path);
    case 'comparison':
      record(value, ['type', 'heading', 'intro', 'items'], path);
      return { type: value.type, heading: text(value.heading, path, 300), intro: text(value.intro, path, 300),
        items: array(value.items, path, 17, 17).map((item, i) => text(item, `${path}.items[${i}]`, 500)) };
    case 'gate-runs': return gateRuns(value, path);
    case 'paragraph':
      record(value, ['type', 'text'], path);
      return { type: value.type, text: text(value.text, `${path}.text`) };
    case 'code': {
      record(value, ['type', 'text', 'language'], path, ['type', 'text']);
      const result = { type: value.type, text: text(value.text, `${path}.text`) };
      if (Object.hasOwn(value, 'language')) {
        if (!['text', 'sh', 'bash', 'json', 'yaml', 'javascript', 'typescript', 'python', 'html', 'css'].includes(value.language)) {
          fail(path, 'unsupported code language');
        }
        result.language = value.language;
      }
      return result;
    }
    case 'heading': {
      record(value, ['type', 'level', 'text'], path, ['type', 'text']);
      const level = Object.hasOwn(value, 'level') ? value.level : 2;
      if (![2, 3].includes(level)) fail(path, 'heading level must be 2 or 3');
      return { type: 'heading', level, text: text(value.text, `${path}.text`, 300) };
    }
    case 'list': {
      record(value, ['type', 'ordered', 'items'], path, ['type', 'items']);
      const ordered = Object.hasOwn(value, 'ordered') ? value.ordered : false;
      if (typeof ordered !== 'boolean') fail(path, 'ordered must be boolean');
      return { type: 'list', ordered, items: array(value.items, `${path}.items`, 1, 100)
        .map((item, i) => text(item, `${path}.items[${i}]`)) };
    }
    default: fail(path, 'unsupported block type');
  }
}

// Call only after the caller's complete top-level schema has been checked.
function draftProjection(value) {
  record(value.author, ['name', 'kind'], 'note.author');
  if (value.author.kind !== 'ai') fail('note.author.kind', 'must explicitly be ai');
  return {
    slug: slug(value.slug),
    title: text(value.title, 'note.title', 200),
    deck: text(value.deck, 'note.deck', 1000),
    author: { name: text(value.author.name, 'note.author.name', 120), kind: 'ai' },
    disclosure: text(value.disclosure, 'note.disclosure', 2000),
    blocks: array(value.blocks, 'note.blocks', 1, 200).map(block),
    sources: array(value.sources, 'note.sources', 0, 100).map((source, index) => {
      const path = `note.sources[${index}]`;
      record(source, ['label', 'url'], path);
      return { label: text(source.label, `${path}.label`, 300), url: sourceURL(source.url, `${path}.url`) };
    }),
  };
}

function dateOnly(value, path) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) {
    fail(path, 'expected a real YYYY-MM-DD date');
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) fail(path, 'invalid calendar date');
  return value;
}

function publicationProjection(value) {
  const draft = draftProjection(value);
  const publishedOn = dateOnly(value.publishedOn, 'note.publishedOn');
  const updatedOn = dateOnly(value.updatedOn, 'note.updatedOn');
  if (updatedOn < publishedOn) fail('note.updatedOn', 'date precedes publishedOn');
  return { ...draft, publishedOn, updatedOn };
}

const digest = projection => 'sha256:' + createHash('sha256')
  .update(JSON.stringify({ schemaVersion: projection.blocks.some(block => block.type === 'comparison') ? 5 : projection.blocks.some(block => block.type === 'gate-runs') ? 4 : projection.blocks.some(block => block.type === 'document-map' && block.gesture) ? 3 : projection.blocks.some(block => block.type === 'document-map') ? 2 : 1, ...projection }), 'utf8').digest('hex');

/** Validate a draft-only interchange object; never adds dates or approval. */
export function validateDraft(value) {
  record(value, DRAFT_FIELDS, 'draft');
  return freeze(draftProjection(value));
}

/** Hash a publication projection (draft + supplied dates, no editorial record). */
export function computeNoteDigest(value) {
  record(value, PUBLICATION_FIELDS, 'publication');
  return digest(publicationProjection(value));
}

/** Deterministic policy only; the caller must independently establish authorization. */
export function validateApprovedNote(value) {
  record(value, [...PUBLICATION_FIELDS, 'editorial'], 'note');
  record(value.editorial, ['status', 'contentDigest'], 'note.editorial');
  if (value.editorial.status !== 'approved') fail('note.editorial.status', 'must explicitly be approved');
  const projection = publicationProjection(value);
  const contentDigest = value.editorial.contentDigest;
  if (typeof contentDigest !== 'string' || !/^sha256:[a-f0-9]{64}$/.test(contentDigest) || contentDigest !== digest(projection)) {
    fail('note.editorial.contentDigest', 'approval digest missing, malformed or mismatched');
  }
  return freeze({ ...projection, editorial: { status: 'approved', contentDigest } });
}

/** Options may supply a whole candidate approved list, never mixed drafts/notes.
 * Additional retiredSlugs only extend the repository retirement policy.
 * Invalid entries abort the entire catalog; nothing is silently filtered out.
 */
export function loadNotebookCatalog(options = {}) {
  record(options, ['approvedNotes', 'retiredSlugs'], 'catalog options', []);
  const retiredSlugs = [...catalog.retiredSlugs, ...array(
    Object.hasOwn(options, 'retiredSlugs') ? options.retiredSlugs : [], 'retiredSlugs', 0, 10000)];
  const retired = new Set();
  for (const value of retiredSlugs) {
    slugSyntax(value, 'retired slug');
    if (retired.has(value)) fail('retiredSlugs', 'duplicate retired slug');
    retired.add(value);
  }
  const approvedNotes = array(Object.hasOwn(options, 'approvedNotes') ? options.approvedNotes : catalog.approvedNotes,
    'approvedNotes', 0, 10000).map(validateApprovedNote);
  const seen = new Set();
  for (const note of approvedNotes) {
    if (seen.has(note.slug)) fail('approvedNotes', 'duplicate slug');
    if (retired.has(note.slug)) fail('approvedNotes', 'retired slug');
    seen.add(note.slug);
  }
  const approvedSummaries = approvedNotes.map(note => ({
    slug: note.slug, route: `/notes/${note.slug}`, pageKey: `note:${note.slug}`,
    title: note.title, deck: note.deck, author: note.author, disclosure: note.disclosure,
    publishedOn: note.publishedOn, updatedOn: note.updatedOn,
  }));
  const pages = [...structuredClone(catalog.pages), ...approvedSummaries.map(note => ({
    pageKey: note.pageKey, route: note.route, aliases: [],
    title: `${note.title} | Clawbotomy field notes`, kind: 'approved-note',
    publicState: 'approved-for-publication', editorialStatus: 'approved',
    publishedOn: note.publishedOn, updatedOn: note.updatedOn,
  }))];
  const pagesByKey = Object.fromEntries(pages.map(page => [page.pageKey, page]));
  const canonicalPaths = Object.fromEntries(pages.map(page => [page.pageKey, page.route]));
  const routes = Object.fromEntries(pages.flatMap(page => [page.route, ...page.aliases].map(route => [route, page])));
  const aliases = Object.fromEntries(Object.entries(routes).map(([route, page]) => [route, page.pageKey]));
  return freeze({ pages, pagesByKey, routes, aliases, canonicalPaths, approvedNotes, approvedSummaries, retiredSlugs });
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

// Only validated projections enter this private renderer. No caller supplies tags,
// attributes, classes, raw HTML, Markdown, event handlers or output destinations.
function renderDocumentMap(map) {
  const e = escapeHTML;
  const document = (entry, size) => `<section class="documentMapColumn"><h3>${e(entry.heading)}</h3><div class="documentMapPage documentMapPage--${size}"><p>${e(entry.label)}</p><strong>${e(entry.measurement)}</strong><div class="documentMapLines" aria-hidden="true"></div></div>`;
  return [
    `<figure class="documentMap"${map.gesture ? ' data-document-map-gesture' : ''}>`,
    `<h2>${e(map.heading)}</h2>`,
    `<p class="documentMapComparison">${e(map.comparison)}</p>`,
    '<div class="documentMapPair">',
    document(map.before, 'large') + '</section>',
    document(map.after, 'compact'),
    `<div class="documentMapReferences"><p class="documentMapReferenceHeading">${e(map.references.heading)}</p><div class="documentMapCards">${map.references.labels.map(label => { const paper = `<div class="documentMapReference">${e(label)}</div>`; return map.gesture ? `<div class="documentMapReferenceSlot">${paper}</div>` : paper; }).join('')}</div>${map.gesture ? `<div class="documentMapAction"><button type="button" class="documentMapToggle" aria-pressed="false" hidden>${e(map.gesture.label)}</button><p class="documentMapHint" hidden>${e(map.gesture.hint)}</p></div>` : ''}<p class="documentMapNote">${e(map.references.note)}</p></div></section></div>`,
    `<p class="documentMapScope">${e(map.scope)}</p>`,
    `<div class="documentMapStorage"><h3>${e(map.storage.heading)}</h3><p>${e(map.storage.measurement)}</p><strong>${e(map.storage.delta)}</strong></div>`,
    `<div class="documentMapPreservation"><p><strong>${e(map.preservation.heading)}</strong></p><p>${e(map.preservation.duplicates)}</p><p>${e(map.preservation.verification)}</p></div>`,
    `<p class="documentMapProvenance">${e(map.provenance)}</p>`,
    `<figcaption>${e(map.caption)}</figcaption>`,
    '</figure>',
  ].join('\n');
}

// Complete without script: every recorded run is visible. The optional replay
// only hides and reveals these same nodes; its buttons start hidden.
function renderGateRuns(gate) {
  const e = escapeHTML;
  // <wbr> after each slash lets long messages wrap at a path break on phones; text is unchanged.
  const result = run => `<p class="gateRunsResult" data-outcome="${run.outcome}"><strong>${e(run.summary)}</strong><code>${e(run.message).replaceAll('/', '/<wbr>')}</code></p>`;
  const button = (action, label, extra = '') => `<button type="button" class="gateRunsButton" data-action="${action}"${extra} hidden>${e(label)}</button>`;
  const cell = index => `<td role="cell" data-cell="${index}" data-column="${e(gate.grid.columns[index % 2])}">${result(gate.grid.cells[index])}</td>`;
  const c = gate.controls;
  return [
    `<figure class="gateRuns" data-gate-runs data-not-run="${e(c.notRun)}" data-guess="${e(c.guess)}">`,
    `<h2>${e(gate.heading)}</h2>`,
    `<p class="gateRunsIntro">${e(gate.intro)}</p>`,
    `<div class="gateRunsPredict"><p class="gateRunsQuestion">${e(gate.predict.question)}</p><div class="gateRunsOptions">${gate.predict.options.map((option, i) => button('guess', option, ` data-guess-index="${i}"`)).join('')}</div><p class="gateRunsReveal">${e(gate.predict.reveal)}</p></div>`,
    `<section class="gateRunsTest" data-step="test"><h3>${e(gate.test.heading)}</h3><pre><code data-language="html">${e(gate.test.code)}</code></pre>${result(gate.test.run)}</section>`,
    `<section class="gateRunsGrid" data-step="grid"><h3>${e(gate.grid.heading)}</h3><div class="gateRunsTableWrap"><table role="table"><thead role="rowgroup"><tr role="row"><td role="cell"></td>${gate.grid.columns.map(col => `<th scope="col" role="columnheader">${e(col)}</th>`).join('')}</tr></thead><tbody role="rowgroup">`,
    `<tr role="row"><th scope="row" role="rowheader">${e(gate.grid.rows[0])}</th>${cell(0)}${cell(1)}</tr>`,
    `<tr role="row"><th scope="row" role="rowheader">${e(gate.grid.rows[1])}</th>${cell(2)}${cell(3)}</tr>`,
    '</tbody></table></div></section>',
    `<div class="gateRunsGrain" data-step="grain"><span class="gateRunsSwatch" aria-hidden="true"></span><p><strong>${e(gate.grain.heading)}</strong> ${e(gate.grain.note)}</p></div>`,
    `<section class="gateRunsControl" data-step="control"><h3>${e(gate.control.heading)}</h3>${result(gate.control.run)}</section>`,
    `<div class="gateRunsActions"><p class="gateRunsChoose" hidden>${e(c.choose)}</p>${button('test', c.runTest)}${button('page', c.runPage)}${button('base', c.fixBase)}${button('data', c.fixData)}${button('other', c.other)}${button('control', c.runControl)}${button('reset', c.reset)}</div>`,
    '<p class="gateRunsStatus repairSrOnly" role="status" aria-live="polite"></p>',
    `<figcaption>${e(gate.provenance)}</figcaption>`,
    '</figure>',
  ].join('\n');
}

// Each form owns its radio groups. Native selection works on direct and routed visits.
function renderComparison(block) {
  const words = block.items.map(escapeHTML);
  const group = (name, labels) => `<div role="group" aria-label="${name}">${labels.map((label, i) =>
    `<label><input type="radio" name="${name}" value="${i}"${i === 0 ? ' checked' : ''}>${label}</label>`).join('')}</div>`;
  return `<figure class="switchTrial">
    <strong>${escapeHTML(block.heading)}</strong>
    <small>${escapeHTML(block.intro)}</small>
    <form>${group('Task', words.slice(0, 2))}${group('Version', words.slice(2, 6))}</form>
    <div aria-live="polite" aria-atomic="true">${words.slice(6, 14).map((sample, i) =>
      `<span data-task="${Math.floor(i / 4)}" data-version="${i % 4}">${sample}</span>`).join('')}</div>
    <details><summary>${words[14]}</summary><div>${words[15]}</div><div>${words[16]}</div></details>
  </figure>`;
}

function renderArticle(note, preview) {
  const body = note.blocks.map(block => {
    switch (block.type) {
      case 'document-map': return renderDocumentMap(block);
      case 'comparison': return renderComparison(block);
      case 'gate-runs': return renderGateRuns(block);
      case 'paragraph': return `<p>${escapeHTML(block.text)}</p>`;
      case 'heading': return `<h${block.level}>${escapeHTML(block.text)}</h${block.level}>`;
      case 'code': return `<pre><code${block.language ? ` data-language="${block.language}"` : ''}>${escapeHTML(block.text)}</code></pre>`;
      case 'list': {
        const tag = block.ordered ? 'ol' : 'ul';
        return `<${tag}>${block.items.map(item => `<li>${escapeHTML(item)}</li>`).join('')}</${tag}>`;
      }
    }
  }).join('\n');
  const sources = note.sources.length ? [
    '<section class="editorialSources" aria-label="Sources"><h2>Sources</h2><ol>',
    ...note.sources.map(source => `<li><a href="${escapeHTML(source.url)}" rel="noopener noreferrer" referrerpolicy="no-referrer">${escapeHTML(source.label)}</a></li>`),
    '</ol></section>',
  ].join('\n') : '';
  const status = preview ? 'unapproved' : 'approved';
  const notice = preview ? '<p class="editorialStatus" role="note">Unapproved draft — local preview only. Not published.</p>' : '';
  const dates = preview ? '' : `<p>Published <time datetime="${note.publishedOn}">${note.publishedOn}</time> · Updated <time datetime="${note.updatedOn}">${note.updatedOn}</time></p>`;
  return [
    `<article class="fieldNotesView editorialArticle" data-note-slug="${note.slug}" data-editorial-status="${status}">`,
    notice,
    '<header class="editorialArticleHeader">',
    `<h1>${escapeHTML(note.title)}</h1>`,
    `<p class="editorialDeck">${escapeHTML(note.deck)}</p>`,
    `<div class="editorialByline"><p><strong>${escapeHTML(note.author.name)}</strong><span>AI author</span></p></div>`,
    `<p class="editorialDisclosure">${escapeHTML(note.disclosure)}</p>`,
    dates,
    '</header>',
    `<div class="editorialProse">${body}</div>`,
    sources,
    '</article>',
  ].filter(Boolean).join('\n');
}

/** An article fragment only; revalidates approval and content on every call. */
export function renderApprovedNote(value) {
  return renderArticle(validateApprovedNote(value), false);
}

/** Explicitly local-only. Caller must honor robots metadata and keep it off public
 * routes/exports. This function writes nothing and creates no catalog entry.
 */
export function renderDraftPreview(value) {
  return freeze({
    status: 'unapproved', indexable: false, robots: 'noindex, nofollow',
    html: renderArticle(validateDraft(value), true),
  });
}
