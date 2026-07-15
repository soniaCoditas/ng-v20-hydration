---
description: Find and report all uses of the TypeScript `any` type in the codebase
argument-hint: [path]
---

Search the codebase (or `$ARGUMENTS` if a path/glob is given, otherwise default to `src/`) for uses of the TypeScript `any` type, including:

- Explicit type annotations: `: any`, `: any[]`, `: any | ...`
- Generic parameters instantiated with `any`: `<any>`, `Array<any>`, `Promise<any>`, etc.
- Type assertions: `as any`, `<any>expr`
- Function parameters/return types typed `any`
- `Record<string, any>` and similar utility-type usages
- `// @ts-ignore` / `// @ts-expect-error` comments sitting next to an `any` (flag these too, they're often used to paper over an `any`-shaped problem)

Exclude false positives:
- The substring "any" inside identifiers/words (`Company`, `many`, `anyOf` as a normal camelCase name unrelated to the type) — only match `any` as a standalone type token.
- Matches inside `node_modules`, `dist`, and generated files.

For each real match, report:
- `file:line`
- the offending line (trimmed)
- a one-line suggestion for a more specific type where it's obvious from context (e.g. the `Product`/`Post` interfaces in `src/app/interfaces.ts`, `unknown`, a proper generic, or a narrower union), otherwise just flag it for manual review

Finish with a short summary: total count of `any` usages found, grouped by file, ordered by count descending.

Do not modify any code — this is a read-only audit. If the user separately asks to fix the findings, only then propose/apply changes.
