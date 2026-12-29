/** Inspected source timing and editable independent runtime settings. */
export const config = {
  card: {
    defaultLeft: -8,
    defaultRight: 8,
    hoverRotation: 0,
    hoverScale: 1.05,
    flipY: -180,
    flippedScale: 1.3,
    flippedWidth: 290,
    normalWidth: 260,
    duration: 0.6,
    bounce: 0.2,
    hoverDuration: 0.4,
    dragThreshold: 5,
  },
  heroText: {
    delay: 1,
    stagger: 0.05,
    duration: 0.1,
    ease: [0.44, 0, 0.56, 1],
  },
  footerText: {
    delay: 1,
    stagger: 0.04,
    duration: 0.05,
    ease: [0.12, 0.23, 0.5, 1],
  },
  player: { discDuration: 3, needleDuration: 0.5, needleOn: -5, needleOff: 15 },
  clock: { interval: 1000, weatherInterval: 900000 },
  detailDrag: {
    snapToOrigin: true,
    returnDuration: 0.45,
    bounceStiffness: 400,
    bounceDamping: 30,
  },
};
