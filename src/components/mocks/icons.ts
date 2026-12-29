import { svgUri } from "@/lib/svg";

const FILES = import.meta.glob<string>("../../../public/mocks/icons/*.svg", { query: "?raw", import: "default", eager: true });

/** The mock-ups' icons by file name, for an `<img src>`. Written into the page: as files they were 20 requests a visit. */
const ICONS = Object.fromEntries(Object.entries(FILES).map(([path, svg]) => [path.slice(path.lastIndexOf("/") + 1, -4), svgUri(svg)]));

export const mockIcon = (name: string) => {
  if (!ICONS[name]) throw new Error(`public/mocks/icons has no ${name}.svg`);
  return ICONS[name];
};
