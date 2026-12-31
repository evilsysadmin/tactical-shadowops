# Art Generation Registry

## 2026-12-31 — P226, Raven MP-25 and Uzi model illustrations (publication pending)

- Context: weapon inspection cards; individual model illustrations for SIG Sauer P226, Raven Arms MP-25 and Uzi.
- Outcome: local drafts prepared (`p226-draft.png` 1536 × 1024, `raven-mp25-draft.png` 1536 × 1024, `uzi-draft.png` 1774 × 887). Publication to `art/nexo/v1/models/{p226,raven-mp25,uzi}.png` blocked: the `tactical-shadowops-assets` bucket lives in a Cloudflare account not covered by the available credentials (the token authenticates to a different account; `r2 bucket info tactical-shadowops-assets` returns code 10006). The probe reports HTTP 404 for the three; the resolver falls back to family art until they are published. Drafts kept out of Git pending upload. In-game visual review pending.

## 2026-12-23 — Škorpion vz. 61 model illustration

- Context: weapon inspection card; transparent individual model illustration matching the existing Beretta 92 card.
- Brief: side-view Škorpion vz. 61, dark metal and wooden grip, complete silhouette, isolated on transparent background, realistic game inventory artwork, no text or environment.
- Outcome: image generation rejected at the output moderation stage; no image returned. Publication and visual acceptance pending.
- ComfyUI request: reuse the existing Škorpion reference and SDXL image-to-image workflow; one complete side-view inventory illustration, dark metal, wooden grip, clean light background, no text or scene. Generation `e00a5564-7a40-4fc9-b9fe-07869c587b3d`; transparent, right-facing version `bf015862-095c-44a6-88f2-978b5614b316`, 1216 × 856 PNG. Published at `art/nexo/v1/models/skorpion-card-right-v2.png`; public bytes match the generated file. In-game visual review pending.

Record the authored artistic brief **before** requesting generation. Record the observed outcome afterward, including discarded outputs. This is a creative production log, not a way to tune or bypass moderation. Never record authentication tokens, private request payloads, or unverified effective generator prompts.

## Entry contract

- Date, project, asset ID, intended screen/context.
- Original human-readable creative brief, verbatim when available; distinguish retrospective summaries.
- Requested resolution, transparency, composition, references.
- Outcome: requested / generated / rejected / discarded / approved / published.
- Generation ID, if exposed; distinguish result description from input brief.
- Review decision, publication path, integration PR, and known limitations.
- Keep large binary assets in R2; use versioned paths. Do not mark an asset published or visually validated without evidence.

## 2026-12-17 — Armory materials v1

- Context: physical equipment racks; independently authored worn steel, perforated panel, hooks and blank plaques.
- Original effective generator prompt: unavailable. Retrospective creative brief: 2×2 material sheet, aged olive/charcoal/bronze surfaces, wear, warm highlights, no text.
- Generation ID: `1878bfc9-e8ba-4c2d-ae29-676056f06659`.
- Outcome: generated, cropped to four WebP assets; integration merged in #917.
- Target: `art/armory/rack-materials/v1/`. Publication and in-game visual review not independently verified.

## 2026-12-17 — Armory display sprites v1

- Context: cosmetic inventory imagery on physical racks, distinct from dossier and field art.
- Original effective generator prompt: unavailable. Retrospective creative brief: four stylized side-view game items, warm highlights, transparent 2×2 atlas.
- Generation ID: `8468ee8c-a12d-46af-a17e-55eb625e330a`.
- Outcome: generated; Glock 17, P226 and MP5 crops retained; Kyonshang concept discarded because category did not match the game catalog.
- Runtime crops: 480×256 transparent WebP.
- Target: `art/armory/rack-sprites/v1/`. User confirmed upload; direct availability and visual staging check not verified.
- Integration: #920. Existing SVG fallback remains available.

## 2026-12-17 — Armory display sprites v2

- Intended asset: game catalog Glock 18, Beretta 92, USP, fictional Kyonshang 2000.
- Creative brief (recorded before the next request): Four decorative 2D inventory sprites for Tactical ShadowOps, one per named game model, consistent side-view, stylized aged-metal finish, soft warm highlights, transparent 2×2 atlas, no text or environment. Runtime crops intended at 480×256.
- Prior attempts: rejected by image generation with a generic illicit/illegal activities notice. No specific rejection code or moderation stage established. Actual generator prompt unavailable.
- Final request in this session: generation did not start; no image returned. No additional moderation verdict or rejection code established. Stop for this session; no new assets claimed.
