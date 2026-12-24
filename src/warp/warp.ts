// See README.md. One canvas, one path per depth layer, and a clock that runs out.
export type WarpOptions = {
  /** Shown while this selector matches anything. */
  when: string;
  /** Stars per million CSS pixels of screen, between 60 and 220 in all. */
  density?: number;
  /** True for a sky that does not move. Asked again on every frame. Default: the visitor's system setting. */
  still?: () => boolean;
};

/** The whole jump, in milliseconds: speed up, cruise, slow down to a stop. */
const UP = 450;
const CRUISE = 950;
const END = 2600;
const LAYERS = 3;
const NEAR = 0.06;

/** Speed from 0 to 1 at a moment of the jump. Exactly 0 from END on. */
export function warpSpeed(ms: number): number {
  if (ms <= 0 || ms >= END) return 0;
  if (ms < UP) return (ms / UP) ** 2;
  if (ms < CRUISE) return 1;
  return (1 - (ms - CRUISE) / (END - CRUISE)) ** 3;
}

type Star = { x: number; y: number; z: number };

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function attachWarp({ when, density = 150, still = reducedMotion }: WarpOptions): () => void {
  const root = document.documentElement;
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d");
  if (!pen) return () => {};
  canvas.className = "warp";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  root.dataset.warp = "";

  let stars: Star[] = [];
  let frame = 0;
  let start = 0;
  let last = 0;
  let shown = false;

  // Even over the screen at any depth, and never in the middle, where a dialog is.
  const place = (star: Star, z: number) => {
    const angle = Math.random() * Math.PI * 2;
    const reach = 0.08 + Math.random() * 0.92;
    star.x = Math.cos(angle) * reach;
    star.y = Math.sin(angle) * reach;
    star.z = z;
  };

  const size = () => {
    // More pixels than this cost time and cannot be seen in a moving streak.
    const scale = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(innerWidth * scale);
    canvas.height = Math.round(innerHeight * scale);
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    pen.lineCap = "round";
    const count = Math.round(Math.min(220, Math.max(60, (innerWidth * innerHeight * density) / 1e6)));
    stars = Array.from({ length: count }, () => {
      const star = { x: 0, y: 0, z: 0 };
      place(star, NEAR + Math.random() * (1 - NEAR));
      return star;
    });
  };

  const colour = (name: string, fallback: string) => getComputedStyle(root).getPropertyValue(name).trim() || fallback;
  let head = "";
  let tail = "";

  const draw = (speed: number) => {
    const cx = innerWidth / 2;
    const cy = innerHeight / 2;
    const reach = Math.hypot(cx, cy) * 0.5;
    pen.clearRect(0, 0, innerWidth, innerHeight);
    // Far to near, each layer brighter and thicker: a tail stroke, then its bright head.
    for (let layer = 0; layer < LAYERS; layer++) {
      const from = 1 - layer / LAYERS;
      const to = from - 1 / LAYERS;
      const tails = new Path2D();
      const heads = new Path2D();
      for (const s of stars) {
        if (s.z > from || s.z <= to) continue;
        const near = reach / s.z;
        const far = reach / (s.z + speed * 0.22 * s.z + speed * 0.03);
        const mid = near * 0.75 + far * 0.25;
        tails.moveTo(cx + s.x * far, cy + s.y * far);
        tails.lineTo(cx + s.x * near, cy + s.y * near);
        heads.moveTo(cx + s.x * mid, cy + s.y * mid);
        heads.lineTo(cx + s.x * near + 0.01, cy + s.y * near);
      }
      // A star at rest is a dot, so it needs more width than a streak.
      pen.lineWidth = 1 + layer * 0.7 + (1 - speed) * 0.9;
      pen.globalAlpha = 0.45 + layer * 0.2;
      pen.strokeStyle = tail;
      pen.stroke(tails);
      pen.strokeStyle = head;
      pen.stroke(heads);
    }
  };

  const tick = (now: number) => {
    // Real time decides when it ends, however slow the device. A pause must not become a leap, though.
    const step = Math.min(now - last, 50);
    last = now;
    const speed = still() ? 0 : warpSpeed(Math.max(1, now - start));
    for (const s of stars) {
      s.z -= speed * step * 0.00075;
      if (s.z <= NEAR) place(s, 1);
    }
    draw(speed);
    frame = speed > 0 ? requestAnimationFrame(tick) : 0;
  };

  const check = () => {
    const wanted = document.querySelector(when) !== null;
    if (wanted === shown) return;
    shown = wanted;
    canvas.classList.toggle("warp-on", shown);
    cancelAnimationFrame(frame);
    frame = 0;
    if (!shown) return;
    head = colour("--warp-star", "white");
    tail = colour("--warp-glow", "lightskyblue");
    size();
    draw(0);
    if (still()) return;
    start = last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const resize = () => {
    if (!shown) return;
    size();
    if (!frame) draw(0);
  };

  const opened = new MutationObserver(check);
  opened.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
  const added = new MutationObserver(check);
  added.observe(document.body, { childList: true });
  addEventListener("resize", resize);
  check();

  return () => {
    opened.disconnect();
    added.disconnect();
    removeEventListener("resize", resize);
    cancelAnimationFrame(frame);
    canvas.remove();
    delete root.dataset.warp;
  };
}
