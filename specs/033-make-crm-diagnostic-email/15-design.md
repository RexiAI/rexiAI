# Design Spec: 033-make-crm-diagnostic-email

## Design Read
Reading this as: a one-to-one transactional diagnostic report email for a Spanish SMB decision-maker, with a premium dark-and-gold editorial language (reference: automatizado.es report in Gmail), leaning toward a self-contained table-layout HTML email with system serif/sans stacks and a single restrained gold accent.

## Dial Values
- DESIGN_VARIANCE: 6 — editorial report structure inside a fixed 600-640px card; distinctive via typography and the highlight box, not via unconventional navigation or layout experiments.
- MOTION_INTENSITY: 1 — email clients do not run JavaScript and motion is unreliable in mail; the piece is static by construction.
- VISUAL_DENSITY: 3 — airy single-column report with generous vertical rhythm; one headline figure plus a compact metric summary.

## Design System / Foundation
No external CSS framework, no email framework, no external font or icon library. Pure deterministic HTML string helpers: one function per email section, composed by the email builder. Table-based layout, inline styles plus a progressive `<style>` block for mobile and dark-mode hints.

## Global Tokens
- Font: serif `Georgia, 'Times New Roman', serif` for headline and big figure; sans `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif` for labels, rows, body and footer.
- Accent color: `#C8A96A` (warm gold) for eyebrows, labels, hairlines and key figure.
- Neutral base: near-black outer `#080A0F`, card `#121826`, highlight panel `#1B2333`, primary text `#F5F1E8`, muted text `#A7B0C3`, subtle border `rgba(200,169,106,0.35)`.
- Corner-radius system: soft 14px on the card and highlight panel; 8px on inner blocks.
- Theme: dark, locked for the whole email.
- Icon library: none — only the existing RexiAI logo image (`https://www.rexi-ai.com/logo.png`, `alt="RexiAI"`).

## Design Laws

| Task | Law | Applies to | Concrete consequence | How a reviewer checks it |
|---|---|---|---|---|
| 4 | Miller's Law | diagnostic summary | Metrics grouped into at most two chunks: the highlighted cost box and a single summary block of at most 4 label/value rows | Count label/value rows in rendered HTML (≤ 4) and confirm one highlight panel |
| 4 | Jakob's Law | labels and metrics | Label wording and metric names mirror the existing `/result` page (`RESULT_QUALIFIED_COPY`) in each locale | Compare rendered labels against `RESULT_QUALIFIED_COPY[locale]` strings |
| 4 | Tesler's Law | calculation | The server shows one computed cost figure and concise reading; no formula or working is exposed to the visitor | Inspect text: no "× 48 semanas × 50 €/h" working or input values in visitor copy |
| 4 | Gestalt (Proximity, Common Region) | section grouping | One container per section with 32px vertical gap between sections and 8px between a label and its value; the highlight box is its own panel | Inspect spacing tokens/values in rendered HTML and confirm the highlight panel background differs from the card |
| 4 | Von Restorff | cost highlight | Only the cost box uses the lighter panel and the largest type size; gold is not used for multiple competing filled elements | Inspect HTML: exactly one panel background `#1B2333` and one large figure |
| 4 | Serial Position | email order | Brand header first, eyebrow + headline + disclaimer next, cost box before the summary block, purpose footer last | Read section order in rendered HTML |
| 4 | Peak-End | closing | Footer explains why the email arrived and links RexiAI + privacy policy; no generic system footer | Inspect final block text and hrefs |
| 3 | Aesthetic-Usability | copy honesty | The non-qualified branch must not sacrifice clarity for style: exact localized non-commercial reading, no invented figures | Inspect `encaja: false` output for honest branch reading and zero invented amounts |

**Deliberate violations** (reason + compensating control):
- Density below the baseline 4 — transactional report benefits from air; control: all required metrics still present in one viewport-friendly summary block.

**Judged inapplicable for this spec** (so omissions are visible):
- Fitts's Law — static email with no primary interactive control (only plain footer text links); touch-target sizing is owned by the mail client.
- Hick's Law — the report offers no choice set or navigation.
- Doherty Threshold — no runtime interaction or feedback loop in email.
- Parkinson's Law / Flow / Zeigarnik / Goal-Gradient — no multi-step flow inside the email.
- Motion / reduced-motion — no motion is possible or used (MOTION_INTENSITY 1).

## Per-Task Directives

### Task 3: Visitor diagnostic email content (both branches, ES/EN, escaping, redaction)
- Layout: content model only — ordered section records (preheader, header, opening, highlight, summary, reading, footer) consumed by Task 4.
- Components: pure copy helpers per locale; reuse `RESULT_QUALIFIED_COPY` metric labels, `formatEuroAmount`, and localized fit-level labels; reuse `RESULT_NOT_QUALIFIED_COPY` reason headings/body for the `encaja: false` branch.
- Typography: no styling decided here; produce plain strings and label/value pairs only.
- Motion: static.
- A11y: plain-language labels, localized; alt text for the logo supplied as a content field; all dynamic strings passed through `escapeHtml` for HTML and kept raw for the text version.
- Anti-patterns to avoid: raw `disqualify_reason`, internal tags, UTM/tracking fields, em-dashes (`—`), invented euro figures, booking CTA on the non-qualified branch.
- Watch items (Coder must check): empty name → `Hola` / `Hello` fallback; subject stripped of CR/LF; no `undefined`/`NaN`/`null` ever reaching output.

### Task 4: Visitor diagnostic email HTML/text layout and visual design
- Layout: single-column editorial report card — outer near-black table, centered card `max-width: 640px`, full-width on mobile via progressive `<style>` media query; sections: header brand row, opening block, highlight panel, summary rows, optional reading paragraph, footer.
- Components: pure section helper functions (e.g. header, opening, highlight box, summary, footer) composed in order; logo `<img>` absolute public URL with `alt`; hidden preheader `<div>`; complete `text` version alongside `html`.
- Typography: serif headline + large figure (Georgia stack), sans for labels/rows/footer; eyebrow gold uppercase with letter-spacing; primary `#F5F1E8`, secondary `#A7B0C3`; gold `#C8A96A` labels/rules only.
- Motion: none (static HTML).
- A11y: WCAG AA contrast for text on `#121826` (off-white and gold labels both above 4.5:1); semantic headings mirrored in text version; `role="presentation"` on layout tables; mobile fluid width; `color-scheme`/`supported-color-schemes` meta for Gmail dark mode; readable with images blocked because brand name is text.
- Anti-patterns to avoid: white card, pure `#000000` background, neon/outer glow, multiple accent colors, external fonts or font `<link>`, `<script>`, relative/local image paths, em-dashes in copy, generic "este es un email automático del sistema" footer.
- Watch items (Coder must check): deterministic output (no timestamps/random ids in HTML), no em-dash anywhere in copy, no `<script>`, one highlight panel only, summary block ≤ 4 rows, logo URL absolute, preheader hidden but present, dark-mode colors are inline (not only in media query).

## Out-of-scope tasks
- Task 1 (Make webhook client) — backend only, no visual surface.
- Task 2 (locale in payload) — backend/frontend data plumbing, no visual surface.
- Task 5 (Resend delivery) — backend only.
- Task 6 (`/api/quiz-submit` orchestration) — backend only.
- Task 7 (remove Meta CAPI + docs) — backend/docs only.
