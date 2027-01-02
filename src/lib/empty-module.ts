/**
 * Empty stand-in for Node built-ins in browser bundles (see `turbopack.resolveAlias`
 * in next.config.ts). The qpdf WASM glue only requires `fs`/`path` on its Node code path.
 */
export {};
