/** A file imported with `?raw`: its text. The rule that makes it so is in next.config.ts. */
declare module "*.svg?raw" {
  const text: string;
  export default text;
}
