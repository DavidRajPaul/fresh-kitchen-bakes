# The bakery kitchen and its baker

Source of `kitchen3d.js` (the 3D kitchen behind the whole website, with the baker in it) and `assets/baker/baker-3d.js` (a small bridge from the enquiry form to her). The website itself needs no install or build step: both built files are committed.

To change them: `npm install`, edit `src/`, `npm run build`, then run `node --test tests/*.test.mjs` from the repository root.

- `src/kitchen/kitchen.js`: the room, camera and drawing. `decor.js` holds the crockery, flowers, curtains and bread.
- `src/kitchen/baker.js`: the baker inside the kitchen. It never receives form values.
- `src/director.js`: turns the form's state into movements. Only `success` raises the thumb.
- `src/act.js`, `src/pose.js`: the movements, solved on the rig each frame.
- `src/eyes.js`, `src/props.js`: eyes and blinking, notepad, pen, eraser and tablet.
- `../../kitchen-ui.js`, `../../kitchen.css`: how the page and the kitchen fit together.

When the model or a built file changes, raise its `?v=` number.
