import { readFileSync } from "node:fs";
import { join } from "node:path";

/** A color of the default blue theme, for a picture or an icon: those know no stylesheet. Only at build time. */
export function color(mode: "dark" | "light", name: string) {
  const palette = readFileSync(join(process.cwd(), `src/styles/themes/palettes/_blue-${mode}.scss`), "utf8");
  const found = palette.match(new RegExp(`\\b${name}: (#\\w{6}),`))?.[1];
  if (!found) throw new Error(`${name} is not in the ${mode} palette`);
  return found;
}
