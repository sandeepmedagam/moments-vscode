# Verification — 29 December 2026

**Completed:** static published source parity. **Not verified:** pixel-perfect rendered screenshot parity or exact frame-by-frame motion parity.

- 39 sitemap routes + custom 404 (40 routes). All route HTML built successfully.
- 29,499/29,499 ordered tag / component-name / normalized class occurrences match the published main DOM across 40/40 routes. Ordered heading/body/button text matches 40/40.
- Image element counts match every route. All 122 downloaded image/font assets succeeded; 107 distinct referenced local asset paths checked with zero missing files or unmapped route links.
- 15,236 source CSS blocks; normalized CSS exactly equivalent on 40/40 routes after intended removal of badge rules, renaming, local assets, formatting and shared palette extraction.
- All 40 appearance metadata files exactly match their published JSON; 216 route-specific appearance IDs. Original responsive media rules retained.
- Source was inspected through 19 publicly delivered client modules, without fetching audio. Independent GSAP implementations have passed JavaScript syntax checks; the source's Motion spring trajectories are approximations in the replacement runtime.
- `npm run build` and `npm run check`: passed. See STATIC_PARITY.json for route-level evidence.

The available cloud execution/browser environment previously failed to start Chromium at its required process socket and failed to connect its separate browser to the local server. The live reference auto-plays an external soundtrack, so it was not opened unfiltered. Do not treat the static checks as proof of a pixel-perfect or frame-perfect rendering. The runnable `scripts/parity.mjs` compares same-browser reference/local viewports at 1440×900, 900×900 and 390×844, hides the intentionally removed source badge, blocks all media requests before source navigation, records screenshot diff and geometry, and samples flip/chapter/diary scroll states. It passes syntax check; browser execution needs the user's local Chrome environment. Run it on your Mac per the README. Actual visual/state parity remains pending until those results exist.
