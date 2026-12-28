# Crew animation sheets

One articulated body draws every pose of the crew; ComfyUI adds cloth and faces on top.

1. `COMFY_URL=http://host:8188 python3 batch.py` renders the poses to `src/` and paints them to `out/`. Add names to do only some of the crew.
2. `python3 compose.py` cuts them out, keeps the body's colours and writes `public/art/crew/<key>_<run|sneak|stance>_8x8.webp`.
3. `python3 hands.py ../../src/crewHands.js` writes where the right hand is in each cell.

Run them from this folder. Needs Pillow, numpy and opencv. `src/` and `out/` are not kept.
