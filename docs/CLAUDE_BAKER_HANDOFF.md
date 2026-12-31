# Claude handoff — The Baker's Counter
Use this as the development brief together with the owner-approved original baker reference sheet (to be attached after approval).

## Repository and starting point
Repository: DavidRajPaul/fresh-kitchen-bakes. Feature branch: feature/baker-counter-experience. Start from this PR's head, review its diff against main and read README, any AGENTS.md, docs/OPERATIONS.md, docs/SYNC_GUIDE.md and the current workflow. Do not merge or deploy, push to the sister's repository, or change the one-way mirror. Work on a separate branch based on this feature branch or update it only with David's explicit approval. Production is Cloudflare Pages Free + Pages Function + Turnstile + Apps Script/Sheets/MailApp.

## Why we are doing this
Customers should feel welcomed by an original animated baker who listens while they write their enquiry on a real ruled notebook page. Maintain precisely the same form and workflow on mobile and desktop; desktop gets a wide model view, mobile gets a scaled-down closer view above the paper. The enquiry is never delayed by animation, loading the 3D model, or a failed renderer.

## What's implemented in this PR
- index.html: existing native inquiry dialog transformed into a full-viewport scene (not a floating popup or a new document); retained native modal focus semantics, escape/back and the existing form fields, privacy copy, challenge, status and success/reference. Every existing ask(item) entry point shares it.
- baker-counter.css: cinematic entrance, warm bakery counter scene, responsive character above paper on phones, viewport-aware keyboard compaction, ruled cream paper with blue-grey lines/red margin, local Caveat handwriting for entered text, readable sans-serif labels, reduced-motion styles.
- baker-counter.js: isolated presentation controller plus hand-drawn CanvasBaker stand-in with pseudo-depth shading, greeting, eye contact, notebook, writing, erasing, tablet and thumbs-up gestures. NOT a rigged 3D model; replace renderer only, not form controller or backend. Renderer contract: render(state, elapsedSeconds, progress0to1, reducedMotion). The controller manages opening, field activity, submission and close; no enquiry value is passed to the renderer or stored elsewhere. It stops rendering when closed/hidden. Current art and gesture are provisional.
- app.js: minimal hooks in real ask, send and completion paths. Success only follows existing verified response with matching request ID. Failure retains fields; retry, validation, Turnstile and idempotency remain.
- scripts/build.mjs: explicit public asset allowlist expanded for new frontend assets and font license. No backend/config or design docs copied to dist. Font source is Caveat (SIL OFL; license included).
- tests/baker-counter.test.mjs: source-contract checks. Local syntax and static build passed; full browser QA is still required. No real enquiries sent and no production deploy performed.

## Character design specification
Use the approved original design sheet (not a copy of an existing character). Cute high-end 3D animated feature-film look, not photorealistic: oversized head and expressive big brown eyes, soft round cheeks, friendly smile, medium brown South Asian complexion, dark hair tucked into bun, ivory puffy baker hat, cream rolled-sleeve baking coat, terracotta apron with an eraser pocket, dark trousers and simple shoes. Warm and approachable; not a real person's likeness. Keep all proportions and fabric colours consistent. A matching wooden counter, notebook, pen, eraser and tablet should have physically grounded dimensions. Show reference turnaround renders and expression sheet before final animation.

## Rig and choreography
Model in Blender with deformable body, realistic weight shifts, independent gaze and blinking, facial expression shape keys, hand/finger bones, and attachable props. No lip sync/voice needed. Bake animation clips to GLB; choose Three.js or an equivalently lightweight renderer with locally vendored, licensed dependencies and a CanvasBaker fallback.
- welcome: walk from side onto stage, settle. Natural walk, no sliding feet.
- wave: look toward camera, quick friendly wave.
- notebook: reach pocket/counter, pick up notebook and pen, settle into listening pose. Reveal paper and allow immediate keyboard interaction.
- idle: breathe, blink, natural gaze, subtle head movement. Avoid repetitive overacting.
- write: when input pauses or selected field changes, glance down and move pen on notebook. Return to listening without delaying interaction.
- erase: on meaningful deletion after input debounce, place pen safely, reach pocket, remove eraser, rub note, put eraser away. Never punish a customer's correction. No animation per keystroke.
- ready: warmer smile and brighter expression correlated to valid required fields, not personal data. Stay kind even when empty or corrected.
- sending: only when the existing real request begins, set notebook down, pick up tablet, check it with a natural looping hold if response takes longer. Do not presume successful delivery or invent timer-based completion.
- success: only when backend returns response.ok && result.ok===true && result.id===id; gently put tablet down and thumbs-up. Confirmation means inquiry saved, not guaranteed email inbox receipt.
- error: calm, reassuring expression and ready-to-retry stance, no thumbs-up. Keep user's details and reference/error status.
Blend clips, IK for hand props, consistent grip and prop visibility; prevent snapping or jumping on rapid edits. Keep camera framed so eyes and meaningful gestures visible on mobile. Preserve semantic form controls, Tab/Escape/focus restore, keyboard access, mobile keyboard scrolling and reduced motion. If model is not loaded or WebGL fails, the existing form stays fully usable with canvas/static fallback. No form PII in the renderer, telemetry, logs or browser storage. Never add externally hosted character services or paid runtime APIs.

## Visual design
Match existing chocolate/cream/peach brand. Maintain paper texture, ruled lines and red margin, handwriting on typed values, normal accessible labels and helper text. Native date, phone and dropdown remain accessible; never use canvas text entry. Desktop two-column scene, mobile same exact DOM/workflow with compact upper scene; compact again when virtual keyboard is open. Do not introduce separate workflow or require animations to finish. Gallery/home motion/SEO/canonical links and every product remain unchanged.

## Performance and testing
Keep no new network requests until enquiry is opened (except small CSS and local script/font as currently configured); lazy-load model, textures and runtime, compress GLB/textures and use device-appropriate resolution. Aim for model+textures under 2 MB initially, low draw calls, no expensive real-time shadows on phones; stop animation and dispose/pause resources when closed, hidden or reduced motion. Test browser WebGL failure and fallback. Use no remote font or paid service.
Run node scripts/build.mjs and node --test tests/*.test.mjs. Test desktop 1280x800, iPhone 390x844, narrow 320x640, actual iOS Safari and Android, reduced motion, keyboard open, orientation change, rapid close/reopen, gallery preselected item, all entry points, correction and retry. Test real submission only in isolated preview/test bindings, mock /api/inquiry and Turnstile locally; assert request payload is unchanged, duplicate retry IDs retained, success only after matching valid response, error never shows thumbs-up, no actual Gmail sent during local QA. Test fallback if no 3D support. No claims of browser performance or live email success without evidence.
Deliver a small reviewable PR with model/animation file inventory, licensing, test output, before/after screenshots and actual performance evidence (or explicitly mark unverified), plus a short screen recording of desktop and mobile. Do not merge or deploy until David and bakery owner approve it.
