import { useRef } from "react";
import { raise } from "../js/main.js";

export default function FooterProp({ name, image, kind, note }) {
  const active = useRef(null);
  const offset = useRef({ x: 0, y: 0 });

  function start(event) {
    if (active.current || event.button !== 0) return;
    const node = event.currentTarget;
    event.preventDefault();
    node.setPointerCapture(event.pointerId);
    active.current = {
      id: event.pointerId,
      x: event.pageX - offset.current.x,
      y: event.pageY - offset.current.y,
    };
    node.dataset.localDragging = "true";
    raise(node);
  }

  function move(event) {
    const origin = active.current;
    if (!origin) {
      if (
        event.pointerType === "mouse" &&
        !event.buttons &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        const node = event.currentTarget;
        const box = node.getBoundingClientRect();
        const dx = (event.clientX - box.left - box.width / 2) * 0.1;
        const dy = (event.clientY - box.top - box.height / 2) * 0.1;
        node.firstElementChild.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      }
      return;
    }
    if (origin.id !== event.pointerId) return;
    const x = event.pageX - origin.x;
    const y = event.pageY - origin.y;
    offset.current = { x, y };
    event.currentTarget.style.setProperty("--drag-x", x + "px");
    event.currentTarget.style.setProperty("--drag-y", y + "px");
  }

  function finish(event) {
    if (active.current?.id !== event.pointerId) return;
    if (event.type === "pointerup") move(event);
    active.current = null;
    delete event.currentTarget.dataset.localDragging;
  }

  return (
    <div
      className={`footer-prop footer-prop--${kind}`}
      data-component={name}
      tabIndex={note ? 0 : undefined}
      onPointerDown={start}
      onPointerMove={move}
      onPointerLeave={(event) => {
        event.currentTarget.firstElementChild.style.transform = "";
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
      onLostPointerCapture={finish}
      onDragStart={(event) => event.preventDefault()}
    >
      <img src={image} alt={name} draggable={false} decoding="async" />
      {note && (
        <span className="footer-note">
          {note}{" "}
          {kind === "magnet" ? (
            <svg className="sticker-arrow" viewBox="0 0 56 40" aria-hidden="true">
              <path d="M49 3C24 1 20 20 30 19C40 18 28 7 19 17Q12 22 9 35M6 24L9 35L20 30" />
            </svg>
          ) : <span aria-hidden="true">♡</span>}
        </span>
      )}
    </div>
  );
}
