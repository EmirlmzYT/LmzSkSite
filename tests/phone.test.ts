import test from "node:test";
import assert from "node:assert/strict";

import { normalizePhone } from "../src/lib/phone.ts";

test("normalizePhone normalizes Turkish numbers", () => {
  assert.equal(normalizePhone("0555 111 22 33"), "+905551112233");
  assert.equal(normalizePhone("+90 555 111 22 33"), "+905551112233");
  assert.equal(normalizePhone("905551112233"), "+905551112233");
});
