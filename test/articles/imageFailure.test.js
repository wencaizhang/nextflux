import test from "node:test";
import assert from "node:assert/strict";
import {
  matchesFailure,
  resolveFailureUrl,
} from "../../src/domain/articles/imageFailure.js";

test("shows the requested url only when it differs from the declared one", () => {
  assert.equal(
    resolveFailureUrl("https://a.test/x.png", "https://cdn.test/x.png", true),
    "https://cdn.test/x.png",
  );
  assert.equal(
    resolveFailureUrl("https://a.test/x.png", "https://a.test/x.png", true),
    "",
  );
  assert.equal(resolveFailureUrl("https://a.test/x.png", "", true), "");
});

test("hides the requested url outside development builds", () => {
  assert.equal(
    resolveFailureUrl("https://a.test/x.png", "https://cdn.test/x.png", false),
    "",
  );
  assert.equal(
    resolveFailureUrl("https://a.test/x.png", "https://cdn.test/x.png"),
    "",
  );
});

test("restores the image when the address changes", () => {
  const failure = { src: "https://a.test/x.png", url: "" };
  assert.equal(matchesFailure(failure, "https://a.test/x.png"), true);
  assert.equal(matchesFailure(failure, "https://a.test/y.png"), false);
  assert.equal(matchesFailure(null, "https://a.test/x.png"), false);
});
