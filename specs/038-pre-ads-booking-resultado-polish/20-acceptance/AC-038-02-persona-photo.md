# AC-038-02: Install Daniel Bueno's photo and render avatar with initials fallback on `/resultado`

## AC-038-04 — Photo asset is installed in `public/` and referenced in `PERSONA.foto`
Given the built repository files and `src/funnel/resultadoCopy.ts`
When `public/daniel-bueno.png` and `PERSONA.foto` are checked
Then `public/daniel-bueno.png` exists and is non-empty
And `PERSONA.foto` equals `"/daniel-bueno.png"`

## AC-038-05 — Qualified `/resultado` renders Daniel Bueno's photo inside `#persona-avatar`
Given a qualified `diag_result` stored in `localStorage`
And `PERSONA.foto` is `"/daniel-bueno.png"`
When `/resultado` initializes
Then `#persona-avatar` contains an `<img>` element with `src` ending in `"/daniel-bueno.png"`
And the `<img>` has `alt` equal to `"Daniel Bueno"`, class `"funnel-persona__img"`, `width` `82`, `height` `82`, and `decoding` `"async"`
And `#persona-avatar` does not have `aria-hidden="true"`

## AC-038-06 — Empty or whitespace-only photo falls back to initials
Given `#persona-avatar` in the `/resultado` DOM
When `renderPersonaAvatar` is called with `""` or `"   "`
Then `#persona-avatar` contains no `<img>` element
And `#persona-avatar` text content is `"DB"`
And `#persona-avatar` has `aria-hidden="true"`

## AC-038-07 — Runtime image load error falls back to initials
Given a qualified `/resultado` screen where `#persona-avatar` rendered an `<img>` for `"/daniel-bueno.png"`
When the `<img>` dispatches an `"error"` event
Then `#persona-avatar` contains no `<img>` element
And `#persona-avatar` text content is `"DB"`
And `#persona-avatar` has `aria-hidden="true"`
