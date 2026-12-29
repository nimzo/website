/**
 * A small SVG as a `data:` address, for the `src` of an `<img>`: it comes with the page instead of as a request of its
 * own. For drawings of a few kilobytes that every visitor sees. Import the file with `?raw` to get its text.
 */
export const svgUri = (svg: string) => `data:image/svg+xml,${svg.trim().replace(/\s+/g, " ").replace(/["#%<>]/g, encodeURIComponent)}`;
