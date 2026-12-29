import { config } from "./config.js";
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)],
  g = globalThis.gsap,
  ST = globalThis.ScrollTrigger,
  F = globalThis.Flip,
  reduce =
    typeof window !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;
if (g && ST) g.registerPlugin(ST);
if (g && F) g.registerPlugin(F);
const visible = (e) =>
  e.getClientRects().length > 0 &&
  getComputedStyle(e).display !== "none" &&
  getComputedStyle(e).visibility !== "hidden";
function toast(msg) {
  $("[data-local-toast]")?.remove();
  const t = document.createElement("div");
  t.dataset.localToast = "";
  t.role = "status";
  t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), 3000);
}
// Explicit cubic-bezier solver to retain the original four control points, not a generic CSS ease.
function bezier(v) {
  if (!Array.isArray(v)) return v || "power2.out";
  const [a, b, c, d] = v,
    poly = (t, p, q) =>
      3 * (1 - t) * (1 - t) * t * p + 3 * (1 - t) * t * t * q + t * t * t;
  return (x) => {
    let lo = 0,
      hi = 1,
      t = 0.5;
    for (let i = 0; i < 18; i++) {
      t = (lo + hi) / 2;
      if (poly(t, a, c) < x) lo = t;
      else hi = t;
    }
    return poly(t, b, d);
  };
}
export function spring(bounce = 0) {
  const k = bounce ? 8 : 10,
    w = bounce ? 9 : 0;
  return (p) => {
    if (p === 0 || p === 1) return p;
    return w
      ? 1 - Math.exp(-k * p) * (Math.cos(w * p) + (k / w) * Math.sin(w * p))
      : 1 - (1 + k * p) * Math.exp(-k * p);
  };
}
let flipAudioContext;
let flipNoiseBuffer;
export function playFlipSound() {
  if (typeof window === "undefined" || !window.AudioContext) return;
  const context = (flipAudioContext ||= new window.AudioContext());
  if (context.state === "suspended")
    context.resume().catch(() => toast("Unable to play the card flip sound."));

  if (!flipNoiseBuffer) {
    flipNoiseBuffer = context.createBuffer(
      1,
      Math.ceil(context.sampleRate * 0.15),
      context.sampleRate,
    );
    const samples = flipNoiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++)
      samples[i] = Math.random() * 2 - 1;
  }

  const now = context.currentTime;
  const noise = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const volume = context.createGain();
  noise.buffer = flipNoiseBuffer;
  filter.type = "bandpass";
  filter.Q.value = 0.8;
  filter.frequency.setValueAtTime(2400, now);
  filter.frequency.exponentialRampToValueAtTime(850, now + 0.13);
  volume.gain.setValueAtTime(0.0001, now);
  volume.gain.linearRampToValueAtTime(0.07, now + 0.008);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
  noise.connect(filter);
  filter.connect(volume);
  volume.connect(context.destination);
  noise.start(now);
  noise.stop(now + 0.15);
}
const eased = (t) =>
  t.type === "spring"
    ? spring(t.bounce || 0)
    : bezier(t.ease || [0.44, 0, 0.56, 1]);
function compose(prefix, a, b, p) {
  const t = [prefix || ""];
  for (const [k, fn, u, d] of [
    ["x", "translateX", "px", 0],
    ["y", "translateY", "px", 0],
    ["rotate", "rotate", "deg", 0],
    ["rotateX", "rotateX", "deg", 0],
    ["rotateY", "rotateY", "deg", 0],
    ["skewX", "skewX", "deg", 0],
    ["skewY", "skewY", "deg", 0],
    ["scale", "scale", "", 1],
  ]) {
    const x = typeof a[k] === "number" ? a[k] : d,
      y = typeof b[k] === "number" ? b[k] : d,
      v = x + (y - x) * p;
    if (Math.abs(v - d) > 0.00001) t.push(`${fn}(${v}${u})`);
  }
  return t.filter(Boolean).join(" ") || "none";
}
async function appearances() {
  if (!g || reduce) return;
  const id = document.body.dataset.pageId;
  let conf = {},
    breaks = {};
  try {
    [conf, breaks] = await Promise.all([
      fetch(`/motion/${id}.json`).then((r) => r.json()),
      fetch("/motion/breakpoints.json").then((r) => r.json()),
    ]);
  } catch {
    return;
  }
  const active = (breaks[id] || [])
    .filter((x) => matchMedia(x.mediaQuery).matches)
    .map((x) => x.hash);
  for (const e of $$("[data-appearance]")) {
    if (!visible(e)) continue;
    let data = conf[e.dataset.motionId];
    if (!data) continue;
    if (!data.initial) {
      let key = active.find((k) =>
        Object.prototype.hasOwnProperty.call(data, k),
      );
      data = key
        ? data[key]
        : data.default || Object.values(data).find((v) => v?.initial);
    }
    if (!data?.initial) continue;
    const a = data.initial,
      b = data.animate || {},
      t = b.transition || {},
      prefix =
        (data.transformTemplate || "")
          .replace("__Appear_Animation_Transform__", "")
          .trim() ||
        e.dataset.appearPrefix ||
        "",
      initialOpacity = a.opacity ?? 0.001,
      endOpacity = b.opacity ?? 1,
      proxy = { p: 0 };
    e.style.opacity = initialOpacity;
    e.style.transform = compose(prefix, a, b, 0);
    const opts = {
      p: 1,
      duration: t.duration ?? 0.6,
      delay: t.delay ?? 0,
      ease: eased(t),
      onUpdate: () => {
        e.style.opacity =
          initialOpacity + (endOpacity - initialOpacity) * proxy.p;
        e.style.transform = compose(prefix, a, b, proxy.p);
      },
      onComplete: () => {
        e.style.opacity = endOpacity;
        e.style.transform =
          e.dataset.appearFallbackTransform || compose(prefix, a, b, 1);
      },
    };
    g.to(proxy, opts);
  }
  const groups = new Map();
  for (const e of $$("[data-letter-appear]")) {
    if (!visible(e)) continue;
    let p = e.closest("h1,h2,h3,h4,p") || e.parentElement;
    if (!groups.has(p)) groups.set(p, []);
    groups.get(p).push(e);
  }
  for (const [p, els] of groups) {
    const footer = !!p.closest("footer"),
      cfg = footer ? config.footerText : config.heroText;
    const opts = {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: "blur(0px)",
      duration: cfg.duration,
      stagger: cfg.stagger,
      delay: cfg.delay,
      ease: bezier(cfg.ease),
      clearProps: "transform,filter",
    };
    if (ST && footer)
      opts.scrollTrigger = { trigger: p, start: "top 80%", once: true };
    g.fromTo(
      els,
      {
        opacity: 0.001,
        y: 1,
        scale: 1.1,
        filter: "blur(0px)",
      },
      opts,
    );
  }
  ST?.refresh();
}
let z = 100;
const dragState = new WeakMap();
export function drag(
  e,
  { snap = false, exclude = 'a,button,[role="button"]', onMove = null } = {},
) {
  const state = { x: 0, y: 0, moved: false };
  dragState.set(e, state);
  let p = null;
  let resetDrag;
  const controller = new AbortController();
  const listen = (name, fn) =>
    e.addEventListener(name, fn, { signal: controller.signal });
  // Native image dragging cancels the pointer stream before a custom drag finishes.
  listen("dragstart", (ev) => {
    if (ev.target.tagName === "IMG") ev.preventDefault();
  });
  listen("pointerdown", (ev) => {
    if (p || ev.button !== 0 || ev.target.closest(exclude)) return;
    // Capture on the hit element so a tap still reaches the original card control.
    if (
      ev.target.hasPointerCapture &&
      !ev.target.hasPointerCapture(ev.pointerId)
    ) {
      try {
        ev.target.setPointerCapture(ev.pointerId);
      } catch {
        /* Synthetic events have no active pointer. */
      }
    }
    p = {
      id: ev.pointerId,
      x: ev.clientX,
      y: ev.clientY,
      bx: state.x,
      by: state.y,
    };
    clearTimeout(resetDrag);
    state.moved = false;
    e.dataset.localDragging = "true";
    e.style.zIndex = String(++z);
    const slot = e.closest("li") || e.parentElement;
    if (slot) slot.style.zIndex = String(z);
  });
  listen("pointermove", (ev) => {
    if (!p || ev.pointerId !== p.id) return;
    const dx = ev.clientX - p.x,
      dy = ev.clientY - p.y;
    if (Math.hypot(dx, dy) > config.card.dragThreshold && !state.moved) {
      state.moved = true;
    }
    if (!state.moved) return;
    state.x = p.bx + dx;
    state.y = p.by + dy; // CSS translate longhand keeps original percent/rotation/scale untouched.
    e.style.translate = `${state.x}px ${state.y}px`;
    onMove?.(state);
  });
  const up = (ev) => {
    if (!p || ev.pointerId !== p.id) return;
    p = null;
    delete e.dataset.localDragging;
    if (snap) {
      if (g && !reduce) {
        const obj = { x: state.x, y: state.y };
        g.to(obj, {
          x: 0,
          y: 0,
          duration: config.detailDrag.returnDuration,
          ease: spring(0.2),
          onUpdate: () => (e.style.translate = `${obj.x}px ${obj.y}px`),
          onComplete: () => {
            state.x = state.y = 0;
            e.style.translate = "none";
          },
        });
      } else {
        state.x = state.y = 0;
        e.style.translate = "none";
      }
    }
    resetDrag = setTimeout(() => (state.moved = false), 50);
  };
  listen("pointerup", up);
  listen("pointercancel", up);
  listen("lostpointercapture", up);
  return () => controller.abort();
}
export function raise(card, includeCard = true) {
  const slot = card.closest("li") || card.parentElement;
  ++z;
  if (slot && slot.tagName !== "FOOTER") slot.style.zIndex = String(z);
  if (includeCard) card.style.zIndex = String(z);
}
export const wasDragged = (card) => dragState.get(card)?.moved;
function objects() {
  for (const e of $$('[draggable="false"][tabindex]')) {
    if (e.dataset.card || e.closest("[data-card]")) continue;
    drag(e, { snap: e.dataset.component === "Photo" });
  }
  for (const e of $$('[data-component="Photo"][data-highlight]'))
    if (!e.closest("[data-card]") && !dragState.has(e)) drag(e, { snap: true });
}
function player() {
  const records = $$('[data-component="Music Player"]');
  if (!records.length) return;
  const audio = new Audio();
  audio.preload = "none";
  audio.loop = true;
  const track = "I Think They Call This Love — Elliot James Reay";
  if (__SOUNDTRACK__) audio.src = __SOUNDTRACK__;
  let url = __SOUNDTRACK__,
    playing = false;
  const animations = [];
  const file = document.createElement("input");
  file.type = "file";
  file.accept = "audio/*";
  file.hidden = true;
  document.body.append(file);
  const draw = () => {
    for (const [i, record] of records.entries()) {
      const disc = $('[role="button"]', record);
      if (!disc) continue;
      if (__SOUNDTRACK__) disc.title = track;
      const needle = disc.nextElementSibling?.firstElementChild;
      disc.setAttribute("aria-pressed", String(playing));
      disc.setAttribute(
        "aria-label",
        __SOUNDTRACK__
          ? (playing ? "Pause " : "Play ") + track
          : playing
            ? "Pause your audio"
            : "Play or choose your audio",
      );
      if (playing && g && !reduce) {
        if (animations[i]) animations[i].resume();
        else
          animations[i] = g.to(disc, {
            rotation: "+=360",
            duration: config.player.discDuration,
            ease: "none",
            repeat: -1,
          });
        if (needle)
          g.to(needle, {
            rotation: config.player.needleOn,
            duration: config.player.needleDuration,
            ease: "power2.out",
          });
      } else {
        animations[i]?.pause();
        if (needle) {
          if (g && !reduce)
            g.to(needle, {
              rotation: config.player.needleOff,
              duration: config.player.needleDuration,
            });
          else needle.style.transform = `rotate(${config.player.needleOff}deg)`;
        }
      }
    }
  };
  const toggle = async () => {
    if (!url) {
      file.click();
      return;
    }
    try {
      if (audio.paused) await audio.play();
      else audio.pause();
    } catch {
      toast("Unable to play the selected audio file.");
    }
  };
  file.addEventListener("change", async () => {
    const f = file.files?.[0];
    if (!f) return;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(f);
    audio.src = url;
    try {
      await audio.play();
    } catch {
      toast("Press the record again to play your file.");
    }
  });
  audio.addEventListener("play", () => {
    playing = true;
    draw();
  });
  audio.addEventListener("pause", () => {
    playing = false;
    draw();
  });
  for (const r of records) {
    const disc = $('[role="button"]', r);
    if (!disc) continue;
    disc.addEventListener("click", (e) => {
      e.stopPropagation();
      toggle();
    });
    disc.addEventListener("keydown", (e) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        toggle();
      }
    });
  }
  draw();
}
// Each route has a separate document. Mount these document-wide behaviors once after hydration.
export function init() {
  objects();

  player();
  appearances();
}
