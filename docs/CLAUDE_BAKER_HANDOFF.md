# Claude handoff — The Baker's Counter (Tripo AI workflow)

**Approved character:** [Stylized 3D Baker Character Sheet](design/baker-character-approved.png). David approved the original design on 2026-12-31.

**No Blender. No production deployment.** Use the connected Tripo Studio MCP in Claude to generate, auto-rig and create/retarget suitable motions. Use Three.js/JavaScript for web integration, blending and prop attachment. Do not replace Tripo with another generator or require Blender source files. If any feature is unavailable in Tripo, report the exact limitation and ask David before proposing another approach. Auto-rigging does not guarantee facial expressions, finger articulation or custom prop-contact animation.

## 1. Repository and existing work

- Primary: DavidRajPaul/fresh-kitchen-bakes.
- Draft PR: https://github.com/DavidRajPaul/fresh-kitchen-bakes/pull/2.
- Existing feature branch: feature/baker-counter-experience. Check out its latest head; create a separate branch from it (e.g. feature/tripo-baker-model).
- Read README, any AGENTS.md, docs/OPERATIONS.md, docs/SYNC_GUIDE.md and this brief. Do not merge, deploy, modify the sister repository, or change mirroring.
- Production: Cloudflare Pages Free + Pages Function + Turnstile + Google Apps Script, Sheets and MailApp. No new paid runtime service and no backend change.

| File | What already exists |
| --- | --- |
| index.html | Existing native inquiry dialog is a full-viewport transition, not a floating popup. Same form, challenge, status, success/reference and privacy notice. |
| baker-counter.css | Warm bakery scene, cream paper with blue-grey rules and red margin, layered paper edges, local Caveat handwriting for entered values, readable labels, responsive model/paper layout and keyboard compaction. |
| baker-counter.js | Presentation controller and shaded 2D CanvasBaker stand-in. Renderer contract: render(state, elapsedSeconds, progress0to1, reducedMotion). State controller owns intro, debounced input, progress, actual request start/completion and close. No customer field values reach renderer. |
| app.js | Small hooks into real ask, submit, error and confirmed success. Success requires a successful backend response with matching request ID. |
| scripts/build.mjs | Explicit public allowlist; docs/backend/secrets excluded from dist. Add only specifically required 3D/runtime assets. |
| tests/baker-counter.test.mjs | Source-contract checks; syntax, static build and three new tests passed. Browser/device visual verification pending. |

Keep every ask(item) entry point, existing single form DOM, preselected product, phone normalization, email/date/quantity/details, Turnstile, validation, request fingerprint/idempotency, API, error fallback, success/reference and privacy. No canvas text entry. Preserve existing gallery, homepage scroll motion, SEO and branding.

## 2. Mandatory staged approval process

Complete ONE stage at a time. Show actual artifacts and findings, then STOP at each gate. Do not start the next paid Tripo operation or automatically reroll without David's explicit approval. For each credit-consuming action give exact input, actual available model/parameters, estimated cost (or say unavailable), output format and purpose. Use one stable idempotency key per approved intent where supported. If outcome is unknown, recover the existing task instead of creating a duplicate. Wait for delivered output, not merely submitted status. No credential disclosure. Design approval is not credit-spend approval.

### Stage 0 — Prepare model inputs (no generation yet)

Use the attached sheet as design authority. **It is a collage: front/profile/back, expression heads and separate props. Never upload the whole sheet as a single image-to-model input.** It risks unwanted geometry and merged props.

Prepare isolated consistent full-body views in relaxed symmetrical neutral A-pose (arms slightly away from torso, fingers relaxed/separate, feet apart), no held accessories, table, other characters, text or busy background. Front is essential; matching profile/back helps multiview. Preserve oversized expressive brown eyes, round cheeks, warm medium brown South Asian skin, dark hair/low bun, cream baker cap, ivory rolled-sleeve coat, terracotta apron with empty pocket, dark trousers and shoes. Keep exact face/proportions/colors across views. The approved hands-on-hips sheet is reference for design, not a neutral rig-ready pose. If Claude cannot prepare consistent A-pose views from available tools, ask David for them. Do not silently distort the character or use an unapproved alternate generator.

**STOP — show reference and isolated views side by side; get input approval plus initial generation plan approval.**

### Stage 1 — Generate one unrigged character in Tripo AI

1. Discover actual connected Tripo Studio tools; prefer multiview-to-model using approved front plus matching side/back if supported. Otherwise use image-to-model with approved front only. Upload individual approved images through supported Tripo flow; never use collage, expired result URLs or speculative IDs.
2. Select an available high-fidelity textured generation option appropriate for the design, PBR where supported. Aim initially for roughly 15–35k triangles if face quality allows, but explain if higher fidelity requires more. Verify tool options, cost and rig constraints. Do not automatically choose low-poly if it harms design; don't invent models/version/parameters.
3. Submit just one approved candidate. No chained rigging, retargeting, conversions or rerolls. Record task/model IDs, generation options, input hashes, actual cost if known, delivered status and preview.
4. Review actual front, sides, back, three-quarter views, facial close-up, hat/hair bun, hands, pocket, shoes. Record triangle count, materials and texture resolution. Inspect neutral pose, surface artifacts and extraneous geometry. Propose targeted correction if mismatch; no automatic rerun.
5. Export/download the textured GLB if necessary and specifically approved. Do not pay for FBX/USDZ conversion when GLB suffices. Retain original Tripo output and preview; no Blender source.

**STOP — show the actual unrigged model and get visual approval before rigging/optimization.**

### Stage 2 — Rig approved Tripo model

1. Check topology, limb separation, geometry budget and rig compatibility using actual supported Tripo rig-check operation if available. If too dense or poor topology, propose Tripo optimization/remesh as a descendant, retaining approved original and reviewing the new result.
2. Run Tripo native biped/humanoid auto-rig on exact approved model ID after cost approval. Select supported skeleton convention suitable for GLB/Three.js and explain it.
3. Export rigged GLB and inspect actual node hierarchy, bones, skin weights, bind pose, materials and morph targets. Record actual names in manifest. Verify arms/legs, hand bend, hat/apron deformation and ground contact in a small local web viewer.
4. Explicitly report if eye bones, finger bones, jaw and facial morph targets exist. Do not assume a biped rig includes them. If missing, propose available Tripo route or a subtle runtime fallback (e.g. gaze via head/neck bones); report the limitation and get approval. Do not arbitrarily warp face vertices or reintroduce Blender.

**STOP — show rig inspection, simple pose proof, and exact limitations for approval.**

### Stage 3 — Props

Use Tripo for props if appropriate, with explicit approval for planned batch. Notebook, pen, eraser and tablet are separate lightweight objects. Simple procedural Three.js props acceptable only after David agrees to avoid unnecessary generation spend. The counter belongs to the scene, not rigged mesh. Define consistent scale, grip points, hand attachment and tabletop transforms; verify held prop contact.

**STOP — show props and hold pose before animating.**

### Stage 4 — Animations: one group at a time

Query actual Tripo motion preset catalogue (exact motion IDs and topology), then use suitable available presets, or Tripo text-to-motion where supported for missing custom motions. Retarget on the exact approved rigged model; do not generate new bakers. Export compatible GLB animation clips; record names, duration, loopability and bone mapping. If clips export separately, verify skeleton compatibility and normalize in code rather than shipping duplicate full character meshes. If a bespoke gesture is not supported, propose code-authored skeletal keyframes or IK using approved rig, with David's consent. No Blender and no fake capability.

| Group and states | Choreography / acceptance |
| --- | --- |
| 4A: welcome, wave, notebook, idle | Walk towards counter, settle without foot sliding, make eye contact, quick wave, take notebook/pen, natural breathing and gaze. Reveal paper during welcome; no forced delay to using form. |
| 4B: write, erase, ready | After debounced input, glance down, write with pen tip on paper. Meaningful deletion: safely place pen aside, reach pocket, take eraser, rub note, replace eraser, return to listening. Gradual warmer smile as valid required fields fill, always friendly during correction. |
| 4C: sending, success, error | On real request start, place notebook down, retrieve tablet, check it in a natural hold while processing. ONLY matching saved response triggers thumbs-up. Failure stays calm, offers retry and keeps details. |

Blend via AnimationMixer crossfades, controlled time, root motion, prop handoffs, reach targets. Prevent robotic motion, snapping, teleporting props, hand clipping, sliding feet. Cancel cosmetic actions after newer input/close. Keep notebook generic scribbles/progress; never show actual customer data there. No repetitive animation per keystroke. If facial/finger precision is not possible on actual Tripo rig, report it and propose smallest improvement at the gate.

**STOP after EACH group — show actual short video or interactive playback, list verified clips and limitations, obtain approval before next group.**

### Stage 5 — Web integration only after asset and motion approvals

- Use locally hosted Three.js, GLTFLoader, AnimationMixer or equivalent approved lightweight runtime, with licenses. No remote model-generation traffic, secrets or paid runtime services.
- Keep CanvasBaker as fallback when loading, WebGL failure or reduced motion. Load heavier models/runtime only when opening enquiry; form stays operable from first moment. Use an async adapter behind existing renderer contract; no duplicate submit handlers and no backend change.
- Fullscreen same-document cinematic transition. Desktop wide model framing to left of paper, mobile compact waist-up above same paper form. No separate workflows. Keep keyboard compaction, scrolling, native accessibility, focus order, Back/Escape, responsive sizing and no cut-off animations. Preserve notebook-style form and clear labels, date/select usability, brand palette.
- Render only when active; cap pixel ratio, restrained PBR lighting/shadows, reuse materials/textures, pause on hidden/close and release resources appropriately. Aim initially for combined optimized model/textures around 2 MB when quality permits. Report actual payload/draw calls/frame time/memory; larger acceptable if evidence and owner approval. Never claim device performance without testing.
- Use real verified rig control surfaces or honest fallback. Customer-facing copy remains appropriate, no AI-labelled placeholder copy. No model control of enquiry submission or backend state.

## 3. Suggested deliverables and paths

- docs/design/baker-character-approved.png — approved concept sheet, review only (excluded from dist).
- docs/design/baker-inputs/ — approved neutral view images, review only.
- docs/design/baker-asset-manifest.json — model/input/version hashes, actual Tripo task/model/clip/export IDs, triangle and texture counts, skeleton/bone and morph names, clip durations/mapping, prop attachment/transforms, licensing, asset size and approval record. No API keys, secret configuration, short-lived URLs or personal account details.
- assets/baker/baker.glb — optimized textured rig, with compatible animations.
- assets/baker/props/ — optional lightweight props.
- Explicit build allowlist for runtime asset paths and licensed Three.js modules. Preserve original Tripo output in approved source/archive location, not deployed website. No Blender file required.

## 4. Testing and delivery

Run node scripts/build.mjs and node --test tests/*.test.mjs; add executable state/loader failure/timeout/retry/disposal tests. Test desktop 1280x800, phone 390x844 and narrow 320x640, actual iOS Safari and Android, keyboard/orientation, gallery prefilled category and every entry point, rapid opening/closing, reduced motion and no-WebGL/slow model load. Mock API and Turnstile or use isolated preview bindings; never send real production test email or write to bakery owner's live Sheets. Verify existing response.ok && result.ok===true && result.id===id success gate, preserved request IDs/retry, field data not lost and no early celebration.

Deliver actual Tripo GLBs, previews, rig/animation clip records, props, manifest, licenses, before/after screenshots and short desktop/mobile recordings, test output, performance measurements or clear unverified limitations. Open a small reviewable PR against existing feature branch after approval. Do not merge either PR or deploy without David and bakery owner's approval.

## 5. Expected first response from Claude

Do NOT run a paid task immediately. Confirm you read PR #2, summarize integration points and any branch drift; inspect approved reference, identify available Tripo Studio tools/limitations, propose stage 0 input preparation and one stage 1 generation plan (format, candidate count, cost if known). Then wait for David. No Blender.
