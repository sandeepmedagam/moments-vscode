# Motion and states — inspected vs recreated

Original public runtime: React, Motion, generated CSS, custom clock and record-player components. The project uses local GSAP 3.13, ScrollTrigger, Flip and editable JS instead of the source-hosted runtime. Original exported appearance parameter objects are preserved verbatim per route in `src/motion`; explicit cubic-bezier controls are applied in the tween implementation. Spring physics are approximated, not frame-identical.

- Table entrance: published table card initial X/Y offsets (up to hundreds of pixels), opacity .001→1, durations .4–.75s, delay 1s, cubic-bezier [.12,.23,.5,1]. Other hero fades use source delay .6–1s and .7s duration. Percentage centering translations and final diary rotation retained.
- Intro letters: mounted character animation, 1s delay, .05s stagger, .1s duration, source [.44,0,.56,1]; footer in-view character animation .04s stagger, .05s duration, original 1s/4.4s delays.
- Card variants: source initial rotation −8°/+8°, hover 0° + 1.05x scale, flip −180° + 1.3x scale, width 260→290px. Original CSS classes for left/right and flipped states toggle locally. Source .6s spring, .2 bounce; independent GSAP spring-ease approximation. Photo and FLIP controls, back View Full Story actual local route; all 37 unique diary routes mapped.
- Drag: no momentum for table cards, controllers, ornaments, clock and music player; diary image returns to origin (source damped elasticity, 400 stiffness / 30 damping; local approximation).
- Chapter: sticky 5-state chapter with original labels, headings, descriptions and icon variant positions; scroll threshold 240px; GSAP Flip animates icon layout transitions.
- Diary copy: 3px blur / y10 / opacity entrance, original 1s delay, .2s staggers, .6s spring. Page header, navigation and photo appear metadata preserved.
- Player: visual disc rotates 360° each 3s, needle −5° playing/15° resting with .5s transition. User-selected local audio only; no external music downloaded or autoplayed.
- Clock: current date/time, time colon pulse, default temperature/humidity; no external weather request.

The original live runtime's complete state transitions/private editable authoring project cannot be recovered from a URL alone. Rebuilt variants and motion are customizable in the named JS config, not represented as frame-perfect verified parity.
