# Prompts for ChatGPT: the Fresh Kitchen Bakes baker

Note: written before the measured face rebuild. The web model now has a `laugh` morph target (see README.md), so prompt 5 applies only to further polish.

## How to use these

* **Prompts 1 to 4 make pictures.** Attach the files named under each one to ChatGPT.
* **Prompts 5 and 6 are for code.** Use a ChatGPT coding tool that can read this repository and branch.
* ChatGPT's pictures are not a 3D model. The 3D shape comes from a 3D generator (this one was made in Tripo) or a 3D artist.
* Ask for one thing at a time and compare it with the reference before moving on.

Colours sampled from the reference: coat `#d4c7b5`, hat `#e9e0ce`, apron `#ae6149`, trousers `#51362a`, shoes `#533a2e`, hair `#372216`, cheek `#c7815d`, forehead `#d49a76`.

## The character sheet (paste this above every picture prompt)

```
CHARACTER LOCK. Keep every item identical in every image.
Who: an original stylised 3D animated baker, a young woman. Warm, friendly, polished family-film look. Soft, matte, slightly subsurface skin.
Proportions: about 4.5 head-heights tall. Large head, slim neck, narrow shoulders, slim arms, small hands with five fingers each.
Face shape: round upper face, full soft cheeks, small rounded chin. No sharp jaw, no pointed chin.
Skin: warm medium-brown, around #c7815d on the cheeks and #d49a76 on the forehead, soft rosy blush high on the cheeks.
Eyes: large, almond-round, set about one eye-width apart. Dark brown irises that fill about 60% of the eye height, black round pupils, one small white catchlight upper-right in each eye. Thin dark upper lash line with a few short outer lashes. Clean white sclera. Both eyes the same size and looking at the same point.
Brows: thick, dark, softly arched, well above the eyes.
Nose: small, rounded button nose with a soft tip.
Mouth: small, about 1.3 times the nose width at rest, soft coral-brown lips, a defined cupid's bow, slightly fuller lower lip. Resting expression is a gentle closed-lip smile.
Ears: small, visible, with tiny gold studs.
Hair: very dark brown, side-swept fringe, one thin wavy strand in front of each ear, low bun at the back.
Hat: soft cream chef's toque with a wide flat band and gathered puffy crown, sitting just above the brows' hairline.
Clothes: cream double-breasted chef jacket with stand collar, cloth buttons and rolled sleeves to mid-forearm; terracotta #ae6149 bib apron with neck strap, waist tie and one front pocket; dark brown #51362a straight trousers; dark brown #533a2e slip-on shoes.
Lighting: large soft key from front-left, gentle fill, no hard shadows. Background: plain light grey #d7d7d7.
Never: text, logos, extra fingers, a different face between panels, photo-realism, thick outlines.
```

## Prompt 1: front, side, three-quarter and back (input for a 3D model)

Attach: `references/1-new-look.png`

```
Using the character lock and the attached image as the identity reference, render the same character as four separate full-body images: exact front, exact left side, three-quarter left, exact back. Orthographic-style camera at chest height, long lens (about 85 mm), no perspective distortion. A-pose, arms 35 degrees from the body, palms facing the thighs, fingers slightly apart and clearly separated, feet shoulder-width. Neutral gentle closed-lip smile, eyes fully open looking straight ahead. Same scale and same foot line in all four. 2048x2048 each.
```

## Prompt 2: the laugh with open eyes (the expression that failed)

Attach: `references/2-faces.png`. Tell ChatGPT to use the top-left face as the identity and the bottom-middle face as the expression.

```
Draw a head-and-shoulders close-up of exactly the top-left character making the bottom-middle expression. This is the SAME face, only muscles move.

Must stay unchanged: head outline, cheek width at the ears, nose shape and position, eye spacing, eye size, iris size and colour, brow thickness, hair, hat, skin colour, lighting, camera.

Changes, and only these:
- Mouth opens into a wide upturned D shape: flat-to-gently-curved top edge, deep round bottom edge. Width about 1.6 times the resting mouth. Opening height about 45% of its width. Corners rise to just above the lower lip's resting line.
- One even row of upper teeth showing as a single smooth off-white band, no gaps drawn between teeth, no gums. No lower teeth.
- Inside: dark warm red-brown, with a soft pink tongue low in the opening.
- Upper lip thins and stretches a little; lower lip stays soft and coral.
- Jaw drops slightly, so the chin moves down about 5% of face height and stays rounded.
- Cheeks lift and round, which pushes the lower eyelids up very slightly. Eyes stay open and bright.
- Brows rise about 5% of face height.

It must read as happy and gentle, never shouting, surprised or scary. 2048x2048.
```

## Prompt 3: the same laugh from three angles (so it can be modelled)

Attach the image you approved from prompt 2.

```
Render this exact character and this exact laughing expression from: straight front, three-quarter left, and exact left side. Same head position, scale, camera height and lighting. Then render the same three angles with the resting closed-lip smile, aligned pixel for pixel so the two sets can be overlaid.
```

## Prompt 4: blink frames, hands and props

Attach: `references/2-faces.png`, `3-hands.png`, `4-pen-and-tablet.png`

```
A) Same face, same camera, four frames: eyes fully open, one third closed, two thirds closed, fully closed. Only the upper lid moves down (the lower lid rises very slightly). Closed eyes form a gentle downward curve with short lashes.
B) Close-ups of the character's hands, natural short rounded pale-pink nails, five fingers: open palm, back of hand, thumbs up, tripod pen grip, pinching a small pink eraser, cradling a spiral notepad from below, holding a plain silver tablet with no logo.
```

## Prompt 5: code, make the laugh without changing the face

```
Repository: DavidRajPaul/fresh-kitchen-bakes, branch claude/project-thread-c6441s, folder handoff/. Read handoff/README.md first.

Goal: after a confirmed successful enquiry the baker laughs with open eyes, matching handoff/references/2-faces.png (bottom row, middle), and then returns to her resting smile. Her identity must not change at all.

What already failed, do not repeat it:
1. A smile made by pushing existing vertices looked scary.
2. A picture of the mouth laid over the face as a patch, together with enlarged irises, looked like a different face (handoff/results/rejected-laugh-vs-reference.png).

Required approach:
- Real facial geometry: morph targets (blendshapes) named mouthSmile, jawOpen, cheekRaise, browUp on the head mesh, with a separate mouth interior, upper teeth and tongue. The current model (handoff/model/baker-new-rigged.glb) has a closed painted mouth and no face bones or morph targets, so you must either cut and rebuild the lip area in code (follow how src/bake/ already cuts the eyes), or propose a model that ships with blendshapes and tell me the tool and cost before anything is generated.
- Do not resize eyes or irises. Do not move nose, brows beyond the spec, head outline or hairline. Do not recolour skin.
- Weight 0 must render identically to today's face.
- Drive the weights from Director.pose.joy in src/baker/director.js, which is non-zero only after the API confirmed success. Ease in over 0.35 s, hold, ease out.

Before wiring it into the site, show me front and three-quarter stills at weights 0, 0.5 and 1 next to the reference, and wait for my approval.

Acceptance: at weight 0, pixel difference from the current render is zero. At weight 1 the head outline, nose and eyes overlay the resting face. Lips have no gaps or stray triangles from any angle up to 45 degrees. 60 fps on a mid-range phone, web model under 1 MB.
```

## Prompt 6: code, continue the kitchen and the animation

```
Repository: DavidRajPaul/fresh-kitchen-bakes, branch claude/project-thread-c6441s, folder handoff/. Read handoff/README.md, then run the prototype in handoff/site/.

Keep: one continuous three.js kitchen behind the whole homepage; left to right cake, cookie and Indian sweet ingredient corners, then the counter with the baker, who is always there; scroll parallax that holds still while each treat assembles; "Inquire" only moves the camera; the ruled-paper form; layered garden outside the windows; procedural PBR wood and marble; string lights.

Rules: no Blender. Never show success until the real API returns a saved response with the matching request ID. Never send a real test enquiry. No keys or generation services in the website. Lazy-load the 3D, pause it when hidden, keep the fallback. Do not merge or deploy. Work one step at a time and wait for my approval between steps. Ask before any paid generation and state the cost.

First task: list what you would change, with the files, and wait for my OK.
```
