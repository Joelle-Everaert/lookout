// Relative with the extension so `node --test` can load this module directly.
import { archi } from "./archi.ts";
import { dev } from "./dev.ts";

const ALL = { dev, archi };

const id = process.env.NEXT_PUBLIC_WORKSPACE as keyof typeof ALL | undefined;

/** Falls back to `dev` for local work and previews that never set the env var. */
export const workspace = (id && ALL[id]) ?? dev;
