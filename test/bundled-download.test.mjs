import { test } from "node:test";
import assert from "node:assert/strict";
import { open } from "node:fs/promises";

import { BUNDLED_DOWNLOADS, bundledDownload } from "@/lib/bundled-download";

test("the bundled brochure exists, is a PDF and is kept out of /public", async () => {
  const file = await bundledDownload("brochure");
  assert.ok(file && file.size > 0);
  assert.deepEqual([...BUNDLED_DOWNLOADS], ["brochure"]);
  assert.ok(!file.path.includes(`${"/"}public${"/"}`));
  const handle = await open(file.path);
  const { buffer } = await handle.read(Buffer.alloc(5), 0, 5, 0);
  await handle.close();
  assert.equal(buffer.toString(), "%PDF-");
});

test("only known downloads resolve to a bundled file", async () => {
  assert.equal(await bundledDownload("floor-plans"), null);
  assert.equal(await bundledDownload("../package.json"), null);
  assert.equal(await bundledDownload("__proto__"), null);
  assert.equal(await bundledDownload("toString"), null);
});
