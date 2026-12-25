import assert from "node:assert/strict";
import { test } from "node:test";
import { withQuery } from "./link-utils.js";

test("adds ? and the query", () => {
  assert.equal(withQuery("/book", "test=psa-test"), "/book?test=psa-test");
});
test("puts the query before the anchor", () => {
  assert.equal(withQuery("/book#form", "test=psa-test&ref=email"), "/book?test=psa-test&ref=email#form");
});
test("strips a leading ? the editor typed", () => {
  assert.equal(withQuery("/book", "?test=abc"), "/book?test=abc");
  assert.equal(withQuery("/book#x", "??a=1"), "/book?a=1#x");
});
test("empty or missing query: no ?", () => {
  assert.equal(withQuery("/book", ""), "/book");
  assert.equal(withQuery("/book", "  "), "/book");
  assert.equal(withQuery("/book", "?"), "/book");
  assert.equal(withQuery("/book#x", null), "/book#x");
  assert.equal(withQuery("/book", undefined), "/book");
});
test("joins an existing query with &", () => {
  assert.equal(withQuery("https://x.com/a?b=1", "c=2"), "https://x.com/a?b=1&c=2");
  assert.equal(withQuery("https://x.com/a?b=1#top", "c=2"), "https://x.com/a?b=1&c=2#top");
  assert.equal(withQuery("https://x.com/a?", "c=2"), "https://x.com/a?c=2");
  assert.equal(withQuery("mailto:hi@x.com", "subject=Hello"), "mailto:hi@x.com?subject=Hello");
});
