import test from "node:test";
import assert from "node:assert/strict";

import { extractUtmParams } from "../src/lib/utm.ts";

test("extractUtmParams returns UTM values", () => {
  const result = extractUtmParams(
    "https://example.com/on-kayit?utm_source=instagram&utm_medium=cpc&utm_campaign=yaz&utm_term=okculuk&utm_content=video",
  );

  assert.equal(result.source, "instagram");
  assert.equal(result.medium, "cpc");
  assert.equal(result.campaign, "yaz");
  assert.equal(result.term, "okculuk");
  assert.equal(result.content, "video");
});

test("extractUtmParams safely handles invalid url", () => {
  const result = extractUtmParams("%%%invalid");
  assert.equal(result.source, null);
  assert.equal(result.medium, null);
  assert.equal(result.campaign, null);
  assert.equal(result.term, null);
  assert.equal(result.content, null);
});
