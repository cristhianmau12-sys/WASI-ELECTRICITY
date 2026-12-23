import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import sharp from "sharp";

test("Las capas AVIF conservan las dimensiones y el encuadre de los originales WebP", async () => {
  const dir = new URL("../public/img/inmersiva/", import.meta.url);
  const files = (await readdir(dir)).filter((name) => name.endsWith(".avif"));
  assert.equal(files.length, 15);
  for (const name of files) {
    const [source, next] = await Promise.all([name.replace(".avif", ".webp"), name].map(async (file) =>
      sharp(fileURLToPath(new URL(file, dir))).removeAlpha().raw().toBuffer({ resolveWithObject: true })
    ));
    assert.equal(next.info.width, source.info.width, name);
    assert.equal(next.info.height, source.info.height, name);
    assert.equal(next.data.length, source.data.length, name);
    let error = 0;
    for (let i = 0; i < source.data.length; i++) error += Math.abs(source.data[i] - next.data[i]);
    assert.ok(error / source.data.length < 3, name);
  }
});
