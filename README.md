# https://scottspence.com

[![Tests: E2E](https://github.com/spences10/scottspence.com/actions/workflows/e2e-ci.yml/badge.svg)](https://github.com/spences10/scottspence.com/actions/workflows/e2e-ci.yml)

[![Tests: Unit](https://github.com/spences10/scottspence.com/actions/workflows/unit-test.yml/badge.svg)](https://github.com/spences10/scottspence.com/actions/workflows/unit-test.yml)

[![Check: Spelling](https://github.com/spences10/scottspence.com/actions/workflows/spelling-check.yml/badge.svg)](https://github.com/spences10/scottspence.com/actions/workflows/spelling-check.yml)

A blog made with SvelteKit, MDSveX, daisyUI and Tailwind.

Massive thanks to [Matt Jennings] for the [initial template] which has
some really useful features, like images in markdown, html preview and
more.

## Type checking

Run `pnpm check` for lint, Svelte and post diagnostics. The site uses
TypeScript 7.1 with the Svelte content mapper. To run `tsc` directly,
use `pnpm exec tsc --noEmit --runExternalCode` to enable the mapper.

The `tools/` workspace keeps TypeScript 6 for the mdsvex language
server used by Zed and `pnpm check:posts`. Running `pnpm install` at
the project root installs both versions.

## Editing posts

The `.md` files in `posts/`, `copy/` and `newsletter/` use mdsvex v1
(Penguin-Flavoured Markdown), except `newsletter/README.md`. Use
`*bold*`, `_italic_` and inline links. Run `pnpm check:posts` to check
the documents and their Svelte expressions.

Zed uses the project's Prettier plugin on save, even in Markdown mode.
For highlighting and diagnostics, install the
[mdsvex Zed extension](https://github.com/pngwn/MDsveX/tree/main/language-tools/zed)
with `zed: install dev extension` and run `pnpm dev` once to generate
the language server manifest.

<!-- Links -->

[matt jennings]: https://github.com/mattjennings
[initial template]:
	https://github.com/mattjennings/sveltekit-blog-template
[markdown showdown]:
	https://scottspence.com/posts/writing-with-markdown
