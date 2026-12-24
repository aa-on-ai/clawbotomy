import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync("public/camp.html", "utf8");
const book = readFileSync("public/camp/book.js", "utf8");
const index = readFileSync("public/camp/index-art.js", "utf8");

test("today's story opens inside Indoor Camp", () => {
  assert.match(html, /Field book/);
  assert.match(book, /#before-the-streets/);
  assert.match(book, /function beforeStreetsSpread/);
  assert.match(book, /The streets kept the shape of the water\./);
});

test("contents contains only the retained scissors story and today's story", () => {
  assert.match(book, /const names = \["Scissors", "Canals"\]/);
  assert.match(book, /const titles = \["The shortest celebration", "Before the streets"\]/);
  assert.doesNotMatch(book, /fieldwork/);
  assert.match(index, /for \(let i = 0; i < titles\.length; i\+\+\)/);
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
