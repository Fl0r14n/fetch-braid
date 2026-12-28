# fetch-braid

A `fetch` interceptor chain (`src/fetch.ts`) and a small REST client (`src/rest.ts`), published to npm with no
dependencies. `README.md` is the documentation: a change in behaviour changes it in the same commit.

## Commands

Always `bun`, never npm, yarn or pnpm; `npm publish` in `publish.yml` is the one exception.

**Run `bun run verify` before every commit.** It runs CI's checks in CI's order and stops at the first failure.
`bun run format` fixes formatting; the other scripts are in `package.json`.

## Conventions

The style is oidcraft's.

- **No commentary in code.** One exception: a fact the code cannot state and a reader could violate — an invariant,
  a constraint, a deliberate omission. One line.
- **Exports carry JSDoc** all the same: this is a library, and that is what a user's editor shows.
- **No explicit return type where it can be inferred**, except where it names a public type (`FetchClient`,
  `RestClient`, `RequestInit`).
- **No file extension on a relative import** — `from './fetch'`, never `'./fetch.js'`.
- **A file using a Bun global carries `/// <reference types="bun" />` itself.**
- 140 columns, single quotes, no semicolons, no trailing commas, 2-space indent. `[fmt]` in `bunfig.toml` settles it
  and `bun run format` applies it. Do not argue with it.
- **One word per meaning.** `create<Thing>` makes a `<Thing>`; `parse<Thing>` turns untrusted text into a typed value;
  `with<Thing>(x)` returns `x`'s shape with something added; `to<Shape>(x)` is the same thing in another
  representation; `is<Thing>` answers a boolean; `assert<Rule>` throws.
- **Bun's own tools only**: `bun test`, `bun check`, `bun lint`, `bun fmt`, `bun build`. Do not add a bundler, a test
  runner, a linter or `typescript`.
- Tests sit beside the source as `*.test.ts`. A bug fix comes with a test that fails without it.

## Hard rules

- **No runtime dependencies, and nothing from `node:` or `Bun.` in `src`** outside tests. It runs in browsers and
  workers; `tsconfig.dom.json` checks it without Bun's types.
- **No top-level `await` in `src`.** The package is ESM only, and that would break `require()` of it, which
  `scripts/smoke.mjs` checks.
- **`Transport` is not `typeof fetch`.** Bun's carries `fetch.preconnect`, which no arrow-function interceptor has.
- **Public types name nothing that only the DOM lib has**, such as `RequestInfo`: a Node project without that lib
  must type-check too.
- **An interceptor never mutates the `init` it is handed**, and `withHeader` takes the `input` because headers in
  `init` replace all of a `Request`'s own.
- **Nothing is dropped in silence.** An option, header or body the client cannot handle is a type error or a throw.
- A change to an exported name, signature or type, or to what is sent or thrown, is a breaking change.

## Releasing

Only when the maintainer asks: npm versions and GitHub releases here cannot be changed afterwards.

1. Set `version` in `package.json`, commit as `release: x.y.z`, push, and wait for CI.
2. Create the GitHub release `vx.y.z`. `publish.yml` checks the tag against `package.json` and publishes through
   npm's trusted publishing.

`main` takes signed commits and linear history only.
