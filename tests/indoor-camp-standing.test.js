import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync("public/camp.html", "utf8");
const book = readFileSync("public/camp/book.js", "utf8");
const index = readFileSync("public/camp/index-art.js", "utf8");

test("today's story opens inside Indoor Camp", () => {
  assert.match(html, /Field book/);
  assert.match(book, /#while-looking/);
  assert.match(book, /function whileLookingSpread/);
  assert.match(book, /He found it with the Reply button/);
});

test("contents contains only the retained scissors story and today's story", () => {
  assert.match(book, /const names = \["Scissors", "Reply"\]/);
  assert.match(book, /const titles = \["The shortest celebration", "While I was looking"\]/);
  assert.doesNotMatch(book, /fieldwork/);
  assert.match(index, /for \(let i = 0; i < titles\.length; i\+\+\)/);
});

test("scissors visibly cut before the celebration stops", () => {
  assert.match(book, /mode = "cutting"/);
  assert.match(book, /celebration is still running/);
  assert.match(book, /}, reduced\.matches \? 0 : 460\)/);
  assert.match(book, /mode = "done"/);
});
