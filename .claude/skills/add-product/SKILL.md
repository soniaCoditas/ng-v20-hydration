---
name: add-product
description: Add one or more new products to public/data/products.json, following this project's Product schema (id, slug, name, price, category, description, image). Use when the user asks to add, create, or seed a new product/item in the catalog.
---

# Add Product

Adds new entries to `public/data/products.json`, the mock catalog consumed by
`src/app/services/products.ts` via `httpResource<Product[]>`.

## Schema

Every entry must match the `Product` interface in `src/app/interfaces.ts`:

```ts
export interface Product {
  id: string;
  slug: string;
  name: string;
  price: number;
  category: string;
  description: string;
  image: string;
}
```

## Steps

1. **Read** `public/data/products.json` in full before editing.
2. **Gather product details.** If the user's request doesn't already specify
   them, ask for (or reasonably infer): `name`, `price`, `category`,
   `description`. Don't invent a fictional product silently if the user only
   gave a bare instruction like "add a product" — ask what it is.
3. **Derive fields:**
   - `id`: next string integer after the current max `id` in the file (as a
     string, e.g. `"6"`).
   - `slug`: kebab-case of `name` (lowercase, spaces/punctuation → hyphens,
     strip non-alphanumeric).
   - `image`: `/assets/images/<slug>.svg` — see **Image generation** below.
     (Legacy entries use hand-placed `.png` photos; generated placeholders use
     `.svg` — do not rename or regenerate existing `.png` assets.)
4. **Validate uniqueness** of `id` and `slug` against existing entries. If a
   collision would occur, adjust (e.g. append a numeric suffix to the slug).
5. **Generate the image asset** (see **Image generation** below) and write it
   to `public/assets/images/<slug>.svg` with the Write tool, before or after
   the JSON edit.
6. **Append** the new object(s) to the JSON array, preserving existing
   formatting (2-space indent, trailing entries not re-ordered) using the
   Edit tool — do not rewrite the whole file.
7. **Verify** the result is valid JSON (no trailing comma, array still
   closes with `]`) and that price is a number, not a string.

## Image generation

There is no image-generation tool/API wired into this environment. Instead,
generate a deterministic SVG placeholder derived from the product's
`description` and `category` — no external calls, no libraries, just a
computed SVG string written directly with the Write tool.

Compute these values yourself (arithmetic on the string, not a script):

1. `hue = (sum of UTF-16 code units of description) mod 360`
2. `accentHue = (hue + 40) mod 360`
3. `initials` = uppercase first letter of each of the first two words in
   `name` (e.g. "TV Unit" → `TV`, "Wireless Mouse" → `WM`, "Super Gadget" →
   `SG`). If `name` is a single word, use its first two letters uppercased.

Then write this exact SVG template (512×320 viewBox) to
`public/assets/images/<slug>.svg`, substituting the computed values and the
literal `category`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 320">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="hsl(<hue>, 65%, 45%)" />
      <stop offset="100%" stop-color="hsl(<accentHue>, 65%, 60%)" />
    </linearGradient>
  </defs>
  <rect width="512" height="320" fill="url(#g)" />
  <circle cx="256" cy="140" r="70" fill="#ffffff" fill-opacity="0.15" />
  <text x="256" y="160" font-family="sans-serif" font-size="56" font-weight="700"
        fill="#ffffff" text-anchor="middle" dominant-baseline="middle"><initials></text>
  <text x="24" y="292" font-family="sans-serif" font-size="20" font-weight="500"
        fill="#ffffff" fill-opacity="0.85"><category></text>
</svg>
```

Worked example — `name: "TV Unit"`, `description: "55 inch digital TV"`,
`category: "Electronics"`: sum the char codes of `"55 inch digital TV"`,
mod 360, to get `hue`; `accentHue = hue + 40 mod 360`; `initials = "TV"`.
Substitute into the template and write it to
`public/assets/images/tv-unit.svg`.

This is a flat-color placeholder, not a photorealistic product photo. If the
user wants a real generated photo, they need an image-generation API/tool
connected to this environment — say so rather than faking one.

## Multiple products

If asked to add several products at once, compute all new `id`s and `slug`s
together up front (each subsequent one continues the sequence and must stay
unique against both existing and sibling new entries) before writing the
edit.

## Out of scope

This skill edits `public/data/products.json` and writes one generated SVG
placeholder per new product under `public/assets/images/`. It does not touch
`src/app/interfaces.ts` (only extend that schema if the user asks for a new
field), and does not modify components/services unless explicitly requested.
