import pc from "picocolors";

export const log = {
  info: (msg: string) => console.log(`${pc.cyan("•")} ${msg}`),
  step: (msg: string) => console.log(`\n${pc.bold(pc.cyan("▸"))} ${pc.bold(msg)}`),
  ok: (msg: string) => console.log(`${pc.green("✓")} ${msg}`),
  warn: (msg: string) => console.warn(`${pc.yellow("!")} ${msg}`),
  error: (msg: string) => console.error(`${pc.red("✗")} ${msg}`),
  dim: (msg: string) => console.log(pc.dim(msg)),
};

/** Error with a message meant for the user (no stack trace). */
export class CliError extends Error {}
