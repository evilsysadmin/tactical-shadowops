# Art Generation Registry

## 2026-12-23 — Škorpion vz. 61 model illustration

- Context: weapon inspection card; transparent individual model illustration matching the existing Beretta 92 card.
- Brief: side-view Škorpion vz. 61, dark metal and wooden grip, complete silhouette, isolated on transparent background, realistic game inventory artwork, no text or environment.
- Outcome: image generation rejected at the output moderation stage; no image returned. Publication and visual acceptance pending.
- ComfyUI request: reuse the existing Škorpion reference and SDXL image-to-image workflow; one complete side-view inventory illustration, dark metal, wooden grip, clean light background, no text or scene. Generation `e00a5564-7a40-4fc9-b9fe-07869c587b3d`; transparent, right-facing version `bf015862-095c-44a6-88f2-978b5614b316`, 1216 × 856 PNG. Published at `art/nexo/v1/models/skorpion-card-right-v2.png`; public bytes match the generated file. In-game visual review pending.

Record the authored artistic brief **before** requesting generation. Record the observed outcome afterward, including discarded outputs. This is a creative production log, not a way to tune or bypass moderation. Never record authentication tokens, private request payloads, or unverified effective generator prompts.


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
- Target: `art/armory/rack-materials/v1/`. Never published (404); removed from the game on 2026-12-28.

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

## 2026-12-24 — Rival and civilian field sprites v1

- Context: top-down field actors; eight-direction idle sheets, 1024×512, 4×2 cells of 256.
- Assets: `public/art/enemies/{street_thug,street_soldier,street_lieutenant,private_guard,bodyguard,soldier,biker,hotel_staff,office_worker,dock_worker,housekeeper,secretary}_idle_8.webp`, bundled with the game rather than hosted on R2.
- Creative brief: keep the current guard's poses and camera; replace the tactical uniform with everyday clothes for street rivals (sweater, jacket, jeans) and the matching outfit for site guards, bodyguards, soldiers, bikers and civilians. Civilians carry nothing in their hands.
- Method: local SDXL base, image to image over the recoloured guard sheet, denoise 0.6; background removed and cells placed locally.
- Outcome: generated and integrated. Site guard, bodyguard, soldier, biker, office worker and dock worker reviewed in game; hotel staff, housekeeper and secretary reviewed only as sheets. Denoise 0.68 discarded for the women: rear views turned to face the camera.
- Known limitations: a single standing pose; walking and falling reuse it.

## Combat zone fighters and market contacts

- `public/art/enemies/{militia,zealot,warlord}_idle_8.webp`: SDXL base 1.0 on a local ComfyUI, image to image from the recoloured guard sheet, denoise 0.6, seed 7, 36 steps, CFG 7.
- `public/art/brokers/{chata,bastian,grillo,sable}.webp`: SDXL base 1.0 text to image, seed 11, 32 steps, CFG 6.5, resized to 384 px. Fictional people.

## Shotguns

- `public/art/weapons/generated/r870.webp`: SDXL base 1.0 on a local ComfyUI, text to image, seed 27, 30 steps, CFG 6.5; one of the two guns in the result, background removed.
- `public/art/weapons/generated/zabala-12.webp`: same model, image to image over a hand-drawn block sketch, denoise 0.55, seed 5, 34 steps, CFG 6.5. Text to image kept producing flintlocks.
- `public/art/weapons/rack/{r870,zabala-12}-rack-v1.webp`: the same cutouts in the 480 x 256 rack frame. Reviewed in the stock room and at Nexo.

## 2026-12-25 — Second looks for rivals and four more weapons

- `public/art/enemies/{street_thug_b,street_thug_c,street_soldier_b,biker_b,private_guard_b,bodyguard_b,soldier_b,militia_b,militia_c}_idle_8.webp`: SDXL base 1.0 on a local ComfyUI, image to image from the recoloured guard sheet, denoise 0.6, seed 7, 36 steps, CFG 7. Seed 21 discarded: poses aim at the camera. A blond bodyguard was discarded for resembling a public figure. In `street_soldier_b` a bright object in the hand was darkened locally.
- `public/art/weapons/generated/{usp,p90,mp7,veil-4}.webp` and their `rack/*-rack-v1.webp`: same model, image to image over hand-drawn block sketches, 34 steps, CFG 6.5; USP denoise 0.58 seed 19, the others 0.66 seed 33. Text to image did not produce recognisable models. Background and drop shadow removed and midtones lifted locally.

## 2026-12-25 — Fallen poses

- `public/art/enemies/*_down.webp` (24, 256 x 256): SDXL base 1.0 on a local ComfyUI, image to image over the original guard's lying pose recoloured per outfit, denoise 0.68, seed 11, 34 steps, CFG 7; `bodyguard_b` denoise 0.6, seed 7. Cut out locally, with the floor framed by the arms turned into shadow. One drawing per look, mirrored in game. Site guards and bodyguard reviewed in a mission, the rest as sheets.

## 2026-12-25 — Stock room supplies

- `public/art/depot/{ammo-can,ammo-box,optic,magazine}.webp`: SDXL base 1.0 on a local ComfyUI, image to image over hand-drawn block sketches, 32 steps, CFG 6.5, seed 5 (`magazine` seed 19), denoise 0.55 to 0.6. Background removed locally. `suppressor.webp` is drawn by script. Reviewed in the stock room.

- Stock room lettering: Saira Stencil One (OFL 1.1) and Permanent Marker (Apache 2.0), Latin subsets, with their licences in `src/fonts/`.

- `public/art/enemies/held-weapons.webp`: weapons in rivals' hands, one sheet of 17 built from the existing rack cutouts by `scripts/build-held-weapons.py`. No new generation.

## Art and sounds served with the game

- Everything in `public/art` and `public/audio` is also published under `game/v1/` in the public bucket, with a content hash in each name. The live site takes it from there, because each file served by the site itself costs one identity check and those are limited per minute.
- After adding or changing a file, run `python3 scripts/publish-art.py` with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` set. It uploads only what is missing and rewrites `src/publishedArt.js`. Without credentials, delete the changed file's line there: it is then served with the game.

## 2026-12-28 — Spare magazines and crew figures

- Context: magazines as inventory items (`art/gear/mag-pistol|smg|rifle.webp`) and front figures for the loadout board (`art/crew/<key>_figure.webp`, eight operatives).
- Generator: local ComfyUI, `sd_xl_base_1.0.safetensors`; magazines image-to-image from flat shapes at denoise .6, figures text-to-image at 832×1216.
- Outcome: cut out, 400×700 figures and 220 px high magazines, published with `scripts/publish-art.py`.

## 2026-12-28 — Rivals and civilians in cover

- Context: `art/enemies/<key>_crouch_8.webp`, 1024×512, eight directions, for the 24 rival and civilian looks.
- Generator: local ComfyUI, `sd_xl_base_1.0.safetensors`, image-to-image at denoise .5 from each look's own torso over Echo's kneeling legs.

## 2026-12-28 — Ten more guns and the calibre guide's dummies

- Context: `art/weapons/generated/<id>.webp` and `art/weapons/rack/<id>-rack-v1.webp` for beretta-950, baby-25, ppk, sw-10, detective, cz82, aps, cz52, ppsh and ruger-57, their cells in `art/enemies/held-weapons.webp`, and `art/gear/target-none|vest|plates|hole.webp`.
- Generator: local ComfyUI, `sd_xl_base_1.0.safetensors`, image-to-image from flat silhouettes at denoise .58 (weapons) and .6 (canvas dummies). The bullet tear is drawn by script.
- Outcome: grey guns are rendered on a blue backdrop so the cut-out keeps their slides.

## 2026-12-28 — Seven long guns and a sidearm to match

- Context: `art/weapons/generated/<id>.webp` and `art/weapons/rack/<id>-rack-v1.webp` for ucp, cpw, m4a1, g36c, sks, vz58 and spas12, and their cells in `art/enemies/held-weapons.webp` (520×480).
- Generator: local ComfyUI, `sd_xl_base_1.0.safetensors`, image-to-image from flat silhouettes on a blue backdrop at denoise .55 or .64.

## 2026-12-28 — Vega and Echo in motion

- Context: `art/crew/vega|echo_run_8x8.webp`, `_sneak_8x8.webp` and `_stance_8x8.webp`, 2048×2048, eight headings by eight cells. Stances: idle, aim, fire, hit, crouch, crouched aim, crouched fire, halfway down.
- Generator: poses rendered by `scripts/crew-rig`, painted with local ComfyUI, `sd_xl_base_1.0.safetensors`, image-to-image at denoise .52 (.4 for the front stances). Colours are taken back from the render so they do not flicker.
- Outcome: replaces the founders' `_idle_8`, `_walk_8x4` and `_crouch_8` sheets.

## 2026-12-28 — The six mercenaries in motion

- Context: the same three sheets for brick, bruma, lince, lumen, marea and sable, replacing their `_idle_8`, `_walk_8x4` and `_crouch_8`.
- Generator: `scripts/crew-rig`, as for Vega and Echo.

## 2026-12-28 — Twenty-eight handguns and four cartridges

- Context: `art/weapons/generated/<id>.webp` and `art/weapons/rack/<id>-rack-v1.webp` for mustang-380, bersa-380, beretta-84, m1911, p220, glock21, python-357, gp100, sw-19, sw-29, redhawk, deagle-44, p38, luger, hipower, mark-2, c96, webley, saa, fn1910, astra-600, sw-36, glock19, p320, hk45, cz75, p22 and lcp-380, and their cells in `art/enemies/held-weapons.webp`.
- Generator: local ComfyUI, `sd_xl_base_1.0.safetensors`, image-to-image from flat silhouettes on a blue backdrop at denoise .58.
- Outcome: the weapon drawings live in `public-remote/` and are served only from the bucket; the package keeps its 299-file limit.
- Context: `art/calibers/380acp|45acp|357mag|44mag.webp`, drawn by script at the scale of the other cartridges.

## 2026-12-28 — The 19 armed rivals in motion

- Context: `art/enemies/<key>_motion.webp`, 3072×2304, sixteen by twelve cells of 192 px: eight headings each of walk, run and the eight stances. One sheet per armed rival.
- Generator: poses and depth rendered by `scripts/crew-rig`, painted with local ComfyUI, `sd_xl_base_1.0.safetensors` with `controlnet-union-sdxl-promax.safetensors` (depth, .7), image-to-image at denoise .74, seed 7.
- Outcome: replaces `_crouch_8` for those rivals. The five civilians keep theirs.

## 2026-12-29 — Crew figures with their own faces

- Context: `art/crew/<key>_figure.webp`, eight operatives, 400×700.
- Generator: local ComfyUI, `sd_xl_base_1.0.safetensors`, image-to-image over the 2026-12-28 figures at denoise .5 with IPAdapter Plus Face (SDXL ViT-H) and each operative's portrait as reference.
- Outcome: replaces the earlier figures, which did not look like the portraits.
## 2026-12-28 — The squad repainted

- Context: `art/crew/<key>_run_8x8.webp`, `_sneak_8x8.webp` and `_stance_8x8.webp` for all eight of the crew. Same size, cells and poses as before.
- Generator: the rivals' method (`scripts/crew-rig`, depth ControlNet .7, denoise .74, seed 7). The 18 sheets listed in `squad_batch.py` use seed 23 (31 for one) at denoise .62.
- Outcome: replaces the smoother sheets of the same day. Slow colours come from the posed body, so clothes match between sheets.

## 2026-12-29 — Fourteen obstacles

- Context: `art/environment/obstacles-v1.webp`, 1024×1024, four by four cells of 256 px: barrels, pallets, sandbags, tyres, sofa, pool table, bar counter, jukebox, planter, barrier, safe, generator, tool chest, motorbike.
- Generator: local ComfyUI, `sd_xl_base_1.0.safetensors`, text-to-image at 1024×1024, 30 steps, seeds 3, 19 and 51, best of three.
- Outcome: cut from the flat backdrop and placed in sixteen maps with `scripts/place-obstacles.py`.

## 2026-12-29 — Field kit

- Context: `art/gear/kit-v1.webp`, 768×512, three by two cells of 256 px: backpack, vest, belt, trouser pockets, crate. `art/gear/tarp-v1.webp`, 1280×768, the cloth behind the field inventory.
- Generator: local ComfyUI, `sd_xl_base_1.0.safetensors`, text-to-image, seeds 3, 19 and 51, best of three; the kit on a blue backdrop, cut by colour.
- Outcome: the packs replace the line icons in the field inventory; the tarp is cropped and darkened.

## 2026-12-29 — Rivals at full length

- Context: `art/enemies/<key>_figure.webp`, nineteen street, private and military looks, 400×700, for the body search.
- Generator: local ComfyUI, `sd_xl_base_1.0.safetensors`, text-to-image at 832×1216, 32 steps, seeds 11 and 23, best of two; the clothes follow each look on the field.
- Outcome: cut by filling the plain studio from the edges. Replaces one generic body per kind of rival.

## 2026-12-29 — The job map

- Context: `art/map/world-v2.webp`, 1560 wide, and `art/map/home-v1.webp`, 900×543, the two sheets of the contracts desk, and `art/map/europe-v1.webp`, 1560×868, shown alone while all the work is near.
- Geography: Natural Earth 1:50m land, lakes and land borders (public domain), Miller projection, drawn with Pillow. The bounds in `src/worldMap.js` must match the drawing.
- Paper: local ComfyUI, `sd_xl_base_1.0.safetensors`, text-to-image, seeds 5 and 8, multiplied over the drawing.

## 2026-12-29 — Eight regional handguns

- Context: `art/weapons/generated/<id>.webp` and `art/weapons/rack/<id>-rack-v1.webp` for star-s, astra-cub, mab-d, beretta-70, zastava-70, ballester, llama-38 and taurus-82, and their cells in `art/enemies/held-weapons.webp`.
- Generator: local ComfyUI, `sd_xl_base_1.0.safetensors`, image-to-image from flat silhouettes on a blue backdrop at denoise .58.
- Outcome: served only from the bucket, like the previous handguns.

## 2026-12-29 — Three checkpoints

- Context: `art/border/raid-v1.webp`, 1344×768, blue light through the blinds of the hideout when the police stop outside. Local ComfyUI, SDXL base, seed 42; prompt "dark industrial basement hideout at night, view through dusty window blinds…".
- Context: `art/border/scene-v1.webp`, 1344×768, a gun and casings on a wet corridor floor, for leaving a gun at the scene. Local ComfyUI, SDXL base, seed 11; prompt "low angle view of a wet concrete corridor floor at night after a shootout, one old pistol lying on the ground…". A stray object was inpainted and the lower edge faded.
- Context: `art/border/{road,hall,desert}-v1.webp`, 1344×768, behind the patrol that stops the crew abroad.
- Generator: local ComfyUI, `sd_xl_base_1.0.safetensors`, text-to-image, 32 steps, CFG 6.5, seeds 42, 11 and 42. Fictional people.
- `art/border/river-v1.webp`: same settings, seed 42; the last bridge on the way home.
- `public/art/motel/{motel,pension,levante,pampas,desert,gulf}-v1.webp`: SDXL base 1.0 text to image, 1344×768, seed 11, 32 steps, CFG 6.5, cropped to 1344×756.
- `public/art/cities/*-v1.webp` (eleven towns for the departures screen): SDXL base 1.0 text to image, 1344×768, seed 11 (barcelona, perpignan, basel, naples, istanbul) or 42 (the rest), 32 steps, CFG 6.5, cropped and scaled to 1088×612.
- `public/art/brokers/{colette,legrec,klaus,ciro,goran,yusuf,samir,tano,rosa}.webp`: SDXL base 1.0 text to image, seed 11 or 42, 32 steps, CFG 6.5, resized to 384 px. Fictional people.
- `public/art/gear/{navaja,cuchillo,machete}.webp`: SDXL base 1.0 text to image on a blue backdrop, seeds 42, 11 and 6, 32 steps, CFG 6.5, backdrop removed, 300 px.

## 2026-12-29 — Police officers

- Context: the police who answer a loud night in lawful places. Two looks, `police_officer` and `police_officer_b`.
- Assets: `public/art/enemies/police_officer{,_b}_{motion,idle_8,figure,down}.webp`.
- Tool: SDXL base 1.0 on a local ComfyUI, with the shared rig and a depth ControlNet (`scripts/crew-rig`), seed 7; `run` towards the left with seed 23 and denoise 0.6 because seed 7 lost the sleeves.
- Local edits: seen from behind, the painter put a face under the cap; the head of a correct rear frame of the same sheet replaces it and the back is laid flat. The standing sheet is cut from the same stances (`rival_idle.py`).
- Full figures: text to image, seed 31, one of the two people on the plate. Fallen drawings: image to image over the site guard's, denoise 0.6, seed 11, uniform darkened.
- Uniform and badge are invented and belong to no real force.

## 2026-12-29 — Police by town

- Context: each town answers with its own force (`src/policeForce.js`). Six looks: `police_mossos`, `police_urbana`, `police_gendarme`, `police_carabiniere`, `police_gulf`, `police_porteno`.
- Assets: `public/art/enemies/<look>_{motion,idle_8,figure,down}.webp`.
- Tool: SDXL base 1.0 on a local ComfyUI with the shared rig and a depth ControlNet (`scripts/crew-rig`). Standing sheet cut from the same stances.
- Full figures: text to image, seed 11 or 31. Fallen drawings: image to image over the site guard's, denoise 0.6, seed 7 or 11.
- The forces are real and named; colours follow theirs. Patches are painted freehand and copy no official emblem.

## 2026-12-29 — Things found in pockets

- Assets: `public/art/gear/{phone,watch,card}.webp`, 300 px, for the contacts who appraise them.
- Tool: SDXL base 1.0 on a local ComfyUI, text to image, seed 42, 32 steps, CFG 6.5; backdrop removed locally. Card plates with marks resembling real brands were discarded.

### `hideout/rent-table-v1.webp` (2026-12-29)

- SDXL base 1.0 (local ComfyUI), 1216 × 832, seed 3, 34 steps, cfg 6.5, dpmpp_2m karras.
- Top-down table with a blank sheet, keys, coins and coffee under a lamp; the sheet is brightened 40 % so the bill can be read on it. All text is drawn by the page.

## 2026-12-29 — Police of six more towns

- Looks: `police_civil` (Marbella), `police_swiss` (Basilea), `police_lux` (Luxemburgo), `police_turk` (Estambul), `police_met` (Londres), `police_thai` (Bangkok).
- Assets: `public/art/enemies/<look>_{motion,idle_8,figure,down}.webp`.
- Tool: SDXL base 1.0 on a local ComfyUI with the shared rig and depth ControlNet (`scripts/crew-rig`); figures text to image, seed 31; fallen drawings image to image, denoise 0.6, seed 7.
- Local edits: only the front person of plates with several is kept; backdrops removed locally. Emblems are invented and copy no real badge.
- `public/art/brokers/{maureen,lek}.webp`, `public/art/motel/{london,bangkok}-v1.webp`, `public/art/cities/{london,bangkok}-v1.webp`: SDXL base 1.0 text to image, seed 42 (brokers, London room) or 11 (the rest), 32 steps, CFG 6.5, same crops as the earlier towns. Fictional people.

## 2026-12-29 — The van

- Context: full-screen moments when the squad arrives and when it leaves.
- Assets: `public/art/van/{warehouse,city,docks,country,desert,lab,leave,leave-desert}-v1.webp`, 1344×756.
- Tool: local ComfyUI, SDXL base 1.0, text to image, seed 42, 32 steps, CFG 6.5. No people, no logos.

## 2026-12-29 — Things nobody ordered

- Context: what a job brings home besides the order, lying on the hideout table and on its decision sheet.
- Assets: `public/art/loose-ends/{envelope,passport,drive}-v1.webp`, 1080×720.
- Tool: local ComfyUI, SDXL base 1.0, text to image, seeds 42, 11 and 77, 32 steps, CFG 6.5. No people, no logos. One garbled word on the passport cover was removed locally.

## Newspaper composite sketches (2026-12-30)

- Assets: `public/art/press/{moustache,fringe,bald,curls}-v1.webp`, 300×360, greyscale.
- Source: local ComfyUI, SDXL base 1.0, 832×1024, 32 steps, dpmpp_2m karras, cfg 6.5, seeds 11, 42, 11 and 11.
- Prompt: "police composite sketch, amateur pencil drawing on plain white paper, fictional …, head and shoulders, front view, flat expression, rough graphite shading, slightly wrong proportions".
- Invented faces. They look like neither operative on purpose: witnesses remember badly.
- `public/art/cities/madrid-v1.webp`, `public/art/motel/madrid-v1.webp`: SDXL base 1.0 text to image, seeds 77 and 42, 32 steps, CFG 6.5, same crops as the earlier towns.
- `public/art/brokers/nexo.webp`, `public/art/brokers/nexo-taller.webp`: cropped and resized locally from the existing market background and Nexo workshop pictures above. Nothing newly generated.
- `public/art/gear/pasaporte.webp`: SDXL base 1.0 text to image, seed 42, 32 steps, CFG 6.5. The generated emblem was removed locally and replaced by an invented compass drawn by hand in code. It copies no real passport.
- `public/art/enemies/held-steel.webp`: knife, kitchen knife, machete, bat, pipe and chain in rivals’ hands, one sheet of six drawn by hand in code. Nothing generated and no maker’s mark.
- `public/art/clients/ferran-portrait.webp`: SDXL base 1.0 text to image, seed 11, 32 steps, CFG 6.5, cropped to the face. An invented person.
- `public/art/loose-ends/photo-v1.webp`: SDXL base 1.0 text to image, seed 42, 32 steps, CFG 6.5; faded, framed and laid on a table in code. Invented people.
- `public/art/depot/suppressor.webp`, `obsidian-9.webp`, `mask-22.webp`, `skorpion-can.webp`, `rotex-46.webp`, `pbs-1.webp`, `socom-556.webp`: side views drawn by `scripts/build-suppressor-art.py`. Nothing generated, no markings copied.
- `public/art/enemies/held-steel.webp` (update): two more cells, throwing knives and brass knuckles, drawn by hand in code. Nothing generated and no maker’s mark.

### Rail yard and underground garage

- Local ComfyUI, SDXL base 1.0, 32 steps, DPM++ 2M Karras, CFG 6.5. Site photographs seed 41, 1216×832, cropped/resized to 480×328 WebP.
- `parkedCar`: seed 71, overhead sedan, 1216×768; hand-traced alpha and packed into obstacle atlas v2. `railWagon`: seed 83, 1024×512 overhead guide, img2img denoise 0.65; hand-traced alpha and packed into the final free atlas cell.
- Existing obstacle atlas cells retain their frame positions. New mounted props span the same solid tiles used by collision and sight.

### Escort rescue civilian

- Local ComfyUI, SDXL base 1.0, seed 251, 32 steps, DPM++ 2M Karras, CFG 6.5, denoise 0.42. Eight 1536×768 image-to-image direction sheets use the existing articulated street civilian silhouette as a guide, a recoloured burgundy hoodie, empty hands and civilian clothing.
- `rescue-civilian-motion.webp` (960×1536) packs the resting stance and four walk poses per direction. Alpha is keyed against the guide and blue background. `rescue-civilian-down.webp` uses the corresponding 768×768 incapacitated guide, reduced to 256×256.

### Security dog

- Local ComfyUI, SDXL base 1.0, 768×768, 32 steps, DPM++ 2M Karras, CFG 6.5. German shepherd standing side and three-quarter views, seeds 82 and 69. Blue background keyed out while retaining dark fur, packed as two 256×256 frames in `security-dog.webp`. Mirrored headings reuse the same animal silhouettes.

## Walking crew and Rook's face, 2027-01-01

- `public/art/crew/*_walk_8x8.webp`: poses and depth rendered by `scripts/crew-rig`, painted with local ComfyUI, `sd_xl_base_1.0.safetensors` with `controlnet-union-sdxl-promax.safetensors` (depth, .7), image-to-image at denoise .74, seed 7.
- `public/art/clients/rook-portrait.webp`: local ComfyUI, SDXL base, text-to-image at 1024×1024, 34 steps, CFG 6, seeds 11, 29 and 47, best of three (29), cropped and graded down to match the other contacts. Replaces a portrait that looked like Joaquim's.

## 2027-01-01 — A painted plan for the villa, and a new face for Rook

- Context: `art/sets/villa.webp`, 1600×1200, 80 px a tile: floors, furniture over its own tiles, contact shadows and lamps; walls and doors transparent.
- Generator: local ComfyUI, `sd_xl_base_1.0.safetensors`. Floors text-to-image, seed 11. Furniture image-to-image at denoise .55–.68 over top-down shapes drawn by `scripts/sets/block.py`; the plan is put together by `scripts/sets/villa.py`.
- Context: `art/clients/rook-portrait.webp`, 384×384. SDXL base, text-to-image, seed 5; prompt "an intimidating 55 year old gangster, bald, short dark grey goatee, tattoo creeping above the collar…".

## 2027-01-01 — The staff walk and run

- Context: `art/enemies/<who>_gait.webp`, 1280×2560, eight by sixteen cells of 160 px, for dock_worker, hotel_staff, housekeeper, office_worker and secretary: eight headings of walk, then eight of run.
- Generator: local ComfyUI, `sd_xl_base_1.0.safetensors`, image-to-image over the crew rig (`scripts/crew-rig/staff_batch.py`, `staff_compose.py`), seed 7.

## Painted map sets

`public/art/sets/*.webp`, one picture per map at 80 px per tile, walls and doors
transparent. Furniture comes from top-down blockouts (`scripts/sets/block.py`)
repainted with SDXL img2img on the local ComfyUI; indoor floors are SDXL
textures (`floors*.py`); open ground, rails and rugs are drawn by the composers
(`villa.py`, `ware.py`, `biker.py`, `four_paint.py`, `five_paint.py`,
`seven_paint.py`). `refit.py` keeps the grid and the furniture list together.

## 2027-01-02 — Six modern pistols

- Context: `art/weapons/generated/<id>.webp` and `art/weapons/rack/<id>-rack-v1.webp` for p99, usp-compact, px4, fn509, cz-p10 and p365, and their cells in `art/enemies/held-weapons.webp` (520×1020).
- Generator: local ComfyUI, `sd_xl_base_1.0.safetensors`, image-to-image at denoise .42–.55, seed 5, from the game's own HK45, USP, CZ 75, Glock 19 and P320 with new proportions and colours on a blue backdrop.
- Outcome: false lettering on the slides painted out. They live in `public-remote/`, as the other handguns.

## 2027-01-02 — A car under the lamp

- Context: `public/art/border/hunter-v1.webp`, 1344×768, the street below the hideout when somebody follows the crew.
- Generator: local ComfyUI, `sd_xl_base_1.0.safetensors`, text-to-image seed 13, repainted image-to-image at denoise .74, seed 8, then cropped.
