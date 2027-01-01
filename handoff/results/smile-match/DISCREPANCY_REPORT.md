# Smile discrepancy report (step 1, first pass)

Source: `references/2-faces.png`, laugh panel (bottom middle). Current render: `results/fix-laugh.png` (same crop and scale, 760 px wide crops). Measurements are approximate, taken by eye from the aligned overlay, not from landmarks.

| Area | Reference | Current model | Status |
| --- | --- | --- | --- |
| Smile width (corner to corner) | about 0.46 of the face width | about the same | close |
| Upper teeth | one curved arc, about 6 visible teeth, scalloped edge | flat strip with 8 vertical grooves | **wrong shape** |
| Teeth colour | warm ivory | lighter ivory with grey shading at gum edge | close, needs enamel material |
| Mouth cavity | dark burgundy, soft | dark grey-brown gradient, too flat | **wrong colour** |
| Tongue | rose, low and behind lower teeth | large pink semicircle under the teeth | **too visible** |
| Lower lip | full, rounded | full, but with a flat underside | partly close |
| Chin | soft V-ish silhouette | drops with the mouth, now closer | improved, still rounder |
| Smile-corner creases | soft dimples at both corners | thin single line on one side only | **wrong** |
| Cheek lift | visible cheek rise | little cheek rise | **missing** |

Main gaps, in order: teeth geometry, cavity colour and tongue, cheek lift, smile creases.
