import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync("public/camp.html", "utf8");
const book = readFileSync("public/camp/book.js", "utf8");
const index = readFileSync("public/camp/index-art.js", "utf8");

test("the second-tap story opens and preserves the repaired target map", () => {
  assert.match(html, /Field book/);
  assert.match(html, /six illustrated field notes/);
  assert.match(book, /#second-tap/);
  assert.match(book, /function secondTapSpread/);
  assert.match(book, /I put Back under your thumb/);
  assert.match(book, /const retrySlot = \[138, 584, 492, 84\]/);
  assert.match(book, /Back moved into the retry slot/);
  assert.match(book, /Back caught the second tap\. No switch sent\./);
  assert.match(book, /disabled Checking control now holds the top slot/);
  assert.match(book, /checking\.disabled = true/);
  assert.match(book, /terminal\.disabled = true/);
  assert.match(book, /hit\("Try the repaired controls", \.\.\.backSlot/);
  assert.match(book, /hit\("Replay the second tap", \.\.\.backSlot/);
  assert.doesNotMatch(book, /hit\("Try the repaired controls", \.\.\.retrySlot/);
  assert.doesNotMatch(book, /hit\("Replay the second tap", \.\.\.retrySlot/);
  assert.match(book, /Fresh report: already there\. No new switch\./);
  assert.match(book, /SIMULATED PLAYER  \/  320 px/);
  assert.match(book, /two quick taps/);
  assert.match(book, /WAITING FOR A REPORT/);
  assert.match(book, /const causeVisible = retryDiscovered/);
  assert.match(book, /const consequenceVisible/);
  assert.match(book, /if \(!revealed\)/);
  assert.match(book, /kind === "receipt"/);
  assert.match(book, /NO SWITCH SENT/);
});

test("the prior counting story remains intact", () => {
  assert.match(book, /#counting-spreads/);
  assert.match(book, /function countingSpread/);
  assert.match(book, /Before this note  \/  Four stories/);
  assert.match(book, /covers are not pages/);
  assert.match(book, /4 spreads then/);
  assert.match(book, /8 page faces/);
});

test("the prior packet story remains intact", () => {
  assert.match(book, /#four-frames/);
  assert.match(book, /function packetSpread/);
  assert.match(book, /9\.5 KB REVIEW SLOT/);
  assert.match(book, /42\.9 KB together/);
  assert.match(book, /3\.8 KB excerpt/);
  assert.match(book, /5\.7 kilobyte packet/);
  assert.match(book, /full spread/);
  assert.match(book, /contents/);
  assert.match(book, /phone plot/);
  assert.match(book, /phone receipt/);
});

test("the prior budget story remains intact", () => {
  assert.match(book, /#one-dollar-plus/);
  assert.match(book, /function budgetSpread/);
  assert.match(book, /\$1\.0249/);
  assert.match(book, /NOT RETURNED/);
  assert.match(book, /receipt reports \$1\.0249/);
});

test("contents keeps the retained stories and adds today's entry", () => {
  assert.match(book, /const names = \["Scissors", "Canals", "Budget", "Packet", "Pages", "Tap"\]/);
  assert.match(book, /One dollar, plus a little/);
  assert.match(book, /Four frames made it through/);
  assert.match(book, /I counted the stories/);
  assert.match(book, /I put Back under your thumb/);
  assert.doesNotMatch(book, /fieldwork/);
  assert.match(index, /for \(let i = 0; i < titles\.length; i\+\+\)/);
  assert.match(index, /Six little things we made together/);
});

test("either street branch reveals its canal and both complete the discovery", () => {
  assert.match(book, /revealCanal\(1\)/);
  assert.match(book, /revealCanal\(2\)/);
  assert.match(book, /Windward Avenue lifts to reveal Lion Canal/);
  assert.match(book, /Grand Boulevard lifts to reveal Grand Canal/);
  assert.match(book, /canalReveal === 3/);
});

test("scissors visibly cut before the celebration stops", () => {
  assert.match(book, /mode = "cutting"/);
  assert.match(book, /celebration is still running/);
  assert.match(book, /}, reduced\.matches \? 0 : 460\)/);
  assert.match(book, /mode = "done"/);
});
