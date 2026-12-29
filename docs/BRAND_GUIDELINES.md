# Love Moments — design and brand system

Observed public design: warm scrapbook / handcrafted photo-journal, with paper texture, playful handwritten type, floating Polaroid-style cards, cozy props, warm brown and orange accents. The table is intentionally asymmetrical, handwritten and tactile; the timeline organizes it into chronological chapters, and entries use a readable editorial column with previous/next links.

| Token | Observed value | Usage |
|---|---|---|
| Brown ink | #331B03 | Heading, title, icons |
| Orange | #F57E00 | Accent and active states |
| Warm muted | #A38F7B | Supporting detail |
| Yellow | #FFD324 | Illustrated accents |
| Body brown | #50473F | Text and clock |
| Peach | #FCE6D4 | Paper / accent |
| Cream | #FFF5F0 | Background |
| Paper | #FFFFFF | Card and record player |
| Clock neutral | #F5F1ED | Digital clock |
| Stone | #B5B1AE | Secondary neutral |
| Timeline canvas | #FFF3EB | Timeline background (observed literal) |

Typography: Playpen Sans (display and card headings, 400/500/600/700), Caveat (handwritten signatures and editorial accents), Inter for diary body / utility clock. Observed hero scale includes 68/52/38px; section and card presets 30, 24, 22, 20, 19, 18, 16 and 14px. Common line heights 1.15, 1.2, 1.4 and 1.5. Exact responsive preset declarations are in route CSS; do not impose one global type scale on the asymmetric table. Responsive breakpoints: ≥1680 wide, 1200–1679.98 desktop, 810–1199.98 tablet, ≤809.98 phone. Timeline content max-width 1000px; diary layout uses the published max-width 800px patterns.

Photography: warm authentic snapshots, personal art, gifts, decorative sticker illustrations. Use owned or cleared replacement photos. Preserve card framing, modest angles, natural crops and paper/wood textures with clear subject matter. Avoid generic AI gradients, hard corporate cards, dark neon fintech styling, large heavy shadows or overly dense text. Keep the 2-sided paper frame; front shows title/date and photo; back shows title/date, handwritten notes and diary CTA. Original imagery is local for reference; replace personal photos before public deployment.

Motion: gentle tactile spring, hover straightens the card to 0° and 1.05 scale, front angle ±8°, flip 180° with scale 1.3, width 260→290px, spring duration .6s and bounce .2. Source appears include exact tween curves/delays and scroll-related chapter transitions. Props drag without momentum, diary photo snaps to origin. Record spins in 3 seconds/rotation; needle 15° rest, −5° playing. No music is bundled. Keep reduced motion and keyboard access. Edit `src/js/config.js` or route-specific CSS and `src/motion/` JSON for detailed changes.
