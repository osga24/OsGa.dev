const RAMP = " .:-/+=*ox%#@";
const NOISE = RAMP.slice(3);
const CELL_RATIO = 1.58;
const MIN_CELL_WIDTH = 2.2;
const MAX_COLUMNS = 200;
const DECODE_DURATION = 1300;
const SETTLE_SPREAD = 0.3;
const FRAME_INTERVAL = 1000 / 24;

// Each artwork has a flat grey fill; lowering it keeps the linework legible.
const TONE = {
  light: { floor: 0.1, gain: 1.6 },
  dark: { floor: 0.42, gain: 2.2 },
} as const;

type Grid = {
  columns: number;
  rows: number;
  cellWidth: number;
  cellHeight: number;
  ink: Float32Array;
  settleAt: Float32Array;
};

const currentTheme = () =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

const sampleImage = (
  image: HTMLImageElement,
  width: number,
  height: number,
  tone: (typeof TONE)[keyof typeof TONE],
): Grid | null => {
  const cellWidth = Math.max(MIN_CELL_WIDTH, width / MAX_COLUMNS);
  const columns = Math.ceil(width / cellWidth);
  const rows = Math.ceil(height / (cellWidth * CELL_RATIO));
  const sampler = document.createElement("canvas");
  sampler.width = columns;
  sampler.height = rows;
  const context = sampler.getContext("2d", { willReadFrequently: true });
  if (!context) return null;

  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, columns, rows);
  const { data } = context.getImageData(0, 0, columns, rows);

  const ink = new Float32Array(columns * rows);
  const settleAt = new Float32Array(columns * rows);
  for (let index = 0; index < ink.length; index++) {
    const offset = index * 4;
    const luminance =
      (0.299 * data[offset] +
        0.587 * data[offset + 1] +
        0.114 * data[offset + 2]) /
      255;
    ink[index] = Math.min(
      1,
      Math.max(0, (1 - luminance - tone.floor) * tone.gain),
    );
    settleAt[index] =
      ((index % columns) / columns) * (1 - SETTLE_SPREAD) +
      Math.random() * SETTLE_SPREAD;
  }

  return {
    columns,
    rows,
    cellWidth: width / columns,
    cellHeight: height / rows,
    ink,
    settleAt,
  };
};

export const initAsciiBanner = (frame: HTMLElement | null) => {
  const canvas = frame?.querySelector("canvas");
  const context = canvas?.getContext("2d");
  if (!frame || !canvas || !context) return { play() {} };

  let grid: Grid | null = null;
  let progress = 1;
  let animationFrame = 0;
  let requestId = 0;

  const draw = () => {
    if (!grid) return;
    const { columns, rows, cellWidth, cellHeight, ink, settleAt } = grid;
    context.clearRect(0, 0, columns * cellWidth, rows * cellHeight);

    for (let index = 0; index < ink.length; index++) {
      const settled = progress >= 1 || progress >= settleAt[index];
      const level = ink[index];
      const glyph = settled
        ? RAMP[Math.round(Math.sqrt(level) * (RAMP.length - 1))]
        : NOISE[Math.floor(Math.random() * NOISE.length)];
      if (glyph === " ") continue;

      context.globalAlpha = settled ? 0.3 + 0.7 * level : 0.35;
      context.fillText(
        glyph,
        ((index % columns) + 0.5) * cellWidth,
        (Math.floor(index / columns) + 0.5) * cellHeight,
      );
    }
  };

  const render = async () => {
    const id = ++requestId;
    const theme = currentTheme();
    const image = frame.querySelector<HTMLImageElement>(
      `.banner-image-${theme}`,
    );
    if (!image) return;

    try {
      if (!image.complete) await image.decode();
    } catch {
      return;
    }

    const { clientWidth: width, clientHeight: height } = frame;
    if (id !== requestId || !image.naturalWidth || !width || !height) return;

    grid = sampleImage(image, width, height, TONE[theme]);
    if (!grid) return;

    const ratio = Math.min(3, Math.max(2, window.devicePixelRatio));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.scale(ratio, ratio);
    context.fillStyle = getComputedStyle(frame).getPropertyValue("--text");
    context.font = `700 ${grid.cellWidth * 1.6}px "JetBrains Mono", monospace`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    draw();
    frame.dataset.ascii = "";
  };

  const play = () => {
    cancelAnimationFrame(animationFrame);
    const startedAt = performance.now();
    let drawnAt = 0;
    progress = 0;

    const tick = (now: number) => {
      progress = Math.min(1, Math.max(0, (now - startedAt) / DECODE_DURATION));
      if (progress === 1 || now - drawnAt >= FRAME_INTERVAL) {
        drawnAt = now;
        draw();
      }
      if (progress < 1) animationFrame = requestAnimationFrame(tick);
    };
    draw();
    animationFrame = requestAnimationFrame(tick);
  };

  const moveLens = (event: PointerEvent) => {
    const bounds = frame.getBoundingClientRect();
    frame.style.setProperty("--lens-x", `${event.clientX - bounds.left}px`);
    frame.style.setProperty("--lens-y", `${event.clientY - bounds.top}px`);
    frame.dataset.lens = "";
  };

  frame.addEventListener("pointerenter", moveLens);
  frame.addEventListener("pointermove", moveLens);
  frame.addEventListener("pointerleave", () => delete frame.dataset.lens);
  frame.addEventListener("click", () => frame.toggleAttribute("data-open"));

  new ResizeObserver(render).observe(frame);
  new MutationObserver(render).observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
  document.fonts.load('700 1em "JetBrains Mono"').then(render, () => {});

  return { play };
};
