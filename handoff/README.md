# Handoff: kitchen prototype and new baker

Work in progress, kept apart from the live site. Nothing in `handoff/` is published by `scripts/build.mjs`.

| Folder | What is in it |
| --- | --- |
| `CHATGPT_PROMPTS.md` | Ready-to-paste prompts |
| `references/` | 1 to 5: reference pictures. 6 to 9: screenshots of the generated 3D model, face, rig and hands |
| `results/` | Smooth movement video, kitchen video and still, and the laugh that was rejected |
| `model/` | `baker-new-rigged.glb` (from Tripo: Mixamo skeleton, finger bones, no face bones or morph targets) and `baker-web.glb` (rebuilt eyes, nails, compressed) |
| `site/` | The runnable prototype (test copy: nothing is sent to the bakery) |
| `src/kitchen/` | The kitchen scene: background, windows and garden, lights, scroll parallax, baker placement |
| `src/baker/` | Movements: `director.js` (form state to motion), `act.js`, `pose.js`, `eyes.js`, `props.js` |
| `src/bake/` | Turns the rigged GLB into the web model |

## Run
`cd handoff/site && python3 -m http.server 8000`, then open http://localhost:8000.

## Rebuild
`npm ci --prefix tools/baker` then `sh handoff/src/build.sh`. Add `model` to rebuild the baker model too (needs the extra packages listed in the script).

## Where it stands
* Kitchen layout, parallax, writing, erasing, tablet, thumbs up and blinking work in the prototype.
* The open laugh is **not** solved. The rejected attempt is not in this code.
* `site/` uses the new baker. It has not been approved to replace the earlier one, and it has not been tried on a real phone.
* The `references/` tablet picture shows an Apple logo. Leave logos out of any new art.
