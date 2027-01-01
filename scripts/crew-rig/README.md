# Crew animation sheets

One articulated body draws every pose of the crew; ComfyUI adds cloth and faces on top.

1. `COMFY_URL=http://host:8188 python3 squad_batch.py` renders the poses and their depth to `src/` and paints them to `out/`. Add names to do only some of the crew. It skips what is already in `out/`.
2. `python3 squad_compose.py` cuts them out, keeps the body's colours and writes `public/art/crew/<key>_<run|sneak|stance>_8x8.webp`.
3. `python3 hands.py ../../src/crewHands.js` writes where the right hand is in each cell.

## Firing cycle

`COMFY_URL=http://host:8188 python3 fire_batch.py vega echo` paints recoil recovery from the current stance art. The final frame of each recovery reuses the original aim drawing. It writes the two optional eight-direction firing atlases and `src/fireHands.js`. Use `FIRE_DIRECTION=0` to preview just the right-facing row.

## Rivals

The 21 armed rivals use the same body with a depth ControlNet, so the painter can change more without losing the pose. ComfyUI needs `controlnet-union-sdxl-promax.safetensors`.

1. `COMFY_URL=http://host:8188 python3 rival_batch.py` paints walk, run and stances. It skips what is already in `out/`.
2. `python3 rival_compose.py <key>...` writes `public/art/enemies/<key>_motion.webp`, 16 × 12 cells of 192 px.
3. `python3 rival_idle.py <key>` writes the standing sheet of a rival who has no older one, `<key>_idle_8.webp`.
4. `python3 rival_hands.py ../../src/rivalHands.js` writes where the right hand is in each cell.

`COMFY_URL=http://host:8188 python3 rival_fire_batch.py street_thug street_thug_b street_thug_c street_soldier street_soldier_b street_lieutenant` uses the existing stance drawings as ComfyUI references for four recoil and recovery phases, in 160 px cells. `FIRE_DIRECTION=0` previews one row.

Run them from this folder. Needs Pillow, numpy and opencv. `src/` and `out/` are not kept.

## Security dog

`COMFY_URL=http://host:8188 python3 dog_batch.py` uses a quadruped depth rig and the existing dog sprite as a reference. It writes the eight-direction 192 px-cell dog atlas with alert, gait, sniff, bite and resting frames. Use `DOG_DIRECTION=0` to preview a single row.
