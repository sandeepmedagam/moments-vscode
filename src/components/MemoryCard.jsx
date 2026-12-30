import { createContext, useContext, useId, useLayoutEffect, useRef, useState } from "react";
import { config } from "../js/config.js";
import { drag, playFlipSound, raise, spring, wasDragged } from "../js/main.js";

const ActiveCard = createContext(null);

export function CardTable({ children }) {
  const selection = useState(null);
  return <ActiveCard.Provider value={selection}>{children}</ActiveCard.Provider>;
}

export default function MemoryCard({ children, className, ...props }) {
  const ref = useRef(null);
  const hover = useRef(false);
  const id = useId();
  const [activeId, setActiveId] = useContext(ActiveCard);
  const flipped = activeId === id;
  const previousFlip = useRef(flipped);
  const right = props["data-component"].includes("Right");
  const settings = config.card;
  const initial = right ? settings.defaultRight : settings.defaultLeft;
  const variant = right ? "love-v-1pd33eo" : "love-v-1flikva";
  useLayoutEffect(() => {
    const card = ref.current;
    card.setAttribute(
      "aria-label",
      "Memory card: " +
        card.querySelector('[data-component="Photo Name"]')?.textContent.trim(),
    );
    return drag(card);
  }, []);
  function animate(next, duration) {
    const inner = ref.current.querySelector(
      ':scope > [data-component="Container"]',
    );
    const rotation = next || hover.current ? 0 : initial;
    const rotationY = next ? settings.flipY : 0;
    const scale = next
      ? settings.flippedScale
      : hover.current
        ? settings.hoverScale
        : 1;
    if (window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      window.gsap.to(inner, {
        rotation,
        rotationY,
        scale,
        duration,
        ease: spring(settings.bounce),
        overwrite: "auto",
      });
    else
      inner.style.transform =
        "rotate(" +
        rotation +
        "deg) rotateY(" +
        rotationY +
        "deg) scale(" +
        scale +
        ")";
  }
  useLayoutEffect(() => {
    if (previousFlip.current === flipped) return;
    previousFlip.current = flipped;
    animate(flipped, settings.duration);
  }, [flipped]);
  function flip(event) {
    event.preventDefault();
    event.stopPropagation();
    if (wasDragged(ref.current)) return;
    raise(ref.current);
    playFlipSound();
    setActiveId((current) => current === id ? null : id);
  }
  function onHover(active) {
    hover.current = active;
    if (flipped) return;
    if (active) raise(ref.current, false);
    animate(false, settings.hoverDuration);
  }
  return (
    <div
      {...props}
      ref={ref}
      className={flipped ? className.replace(/love-v-\S+/, variant) : className}
      data-flipped={String(flipped)}
      aria-expanded={flipped}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      onClickCapture={(event) => {
        if (wasDragged(ref.current)) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      onClick={(event) => {
        if (event.target.closest('[data-flip],[data-component="Img"]'))
          flip(event);
      }}
      onKeyDown={(event) => {
        if (
          ["Enter", " "].includes(event.key) &&
          (event.target === ref.current || event.target.closest("[data-flip]"))
        )
          flip(event);
      }}
    >
      {children(flipped)}
    </div>
  );
}
