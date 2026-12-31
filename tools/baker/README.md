# 3D baker

Source of `assets/baker/baker-3d.js`, the 3D baker shown on the enquiry page. The website itself needs no install or build step for this: the built file is committed.

To change it: `npm install`, edit `src/`, `npm run build`, then run `node --test tests/*.test.mjs` from the repository root.

- `src/stage.js`: loads the model, light, camera and drawing. It never receives form values.
- `src/director.js`: turns the form's state into movements. Only `success` raises the thumb.
- `src/act.js`, `src/pose.js`: the movements, solved on the rig each frame.
- `src/eyes.js`, `src/props.js`: eyes and blinking, notepad, pen, eraser, tablet and counter.

When the model or the built file changes, raise the `?v=` numbers in `baker-counter.js`.
