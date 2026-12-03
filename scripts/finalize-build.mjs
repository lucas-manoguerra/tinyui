import { mkdir, writeFile } from "node:fs/promises";

const packageMarker = JSON.stringify({ type: "commonjs" }, null, 2) + "\n";

for (const directory of ["../dist/cjs", "../dist/types/cjs"]) {
  const url = new URL(`${directory}/`, import.meta.url);
  await mkdir(url, { recursive: true });
  await writeFile(new URL("package.json", url), packageMarker, "utf8");
}
