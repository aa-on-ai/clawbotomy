import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync("public/camp.html", "utf8");
const book = readFileSync("public/camp/book.js", "utf8");
const index = readFileSync("public/camp/index-art.js", "utf8");

test("today's story opens inside Indoor Camp", () => {
  assert.match(html, /Field book/);
  assert.match(book, /#what-reset-forgot/);
  assert.match(book, /function whatResetForgotSpread/);
  assert.match(book, /The counter forgot\. The crooked route stayed\./);
});

test("contents contains only the retained scissors story and today's story", () => {
  assert.match(book, /const names = \["Scissors", "Trace"\]/);
  assert.match(book, /const titles = \["The shortest celebration", "What reset forgot"\]/);
  assert.doesNotMatch(book, /fieldwork/);
  assert.match(index, /for \(let i = 0; i < titles\.length; i\+\+\)/);
});

test("reset clears the active count but preserves the previous route", () => {
  assert.match(book, /resetMode = "reset"/);
  assert.match(book, /threadPath\(r, resetMode === "reset"\)/);
  assert.match(book, /0 active pegs/);
  assert.match(book, /previous route/);
});

test("scissors visibly cut before the celebration stops", () => {
  assert.match(book, /mode = "cutting"/);
  assert.match(book, /celebration is still running/);
  assert.match(book, /}, reduced\.matches \? 0 : 460\)/);
  assert.match(book, /mode = "done"/);
});
