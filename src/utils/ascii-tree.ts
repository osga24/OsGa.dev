const COLUMNS = 46;
const ROWS = 18;
const LEAF_RAMP = " .,:*+oO%&@";
const TRUNK_COLUMN = 15;
const TRUNK_ROW = 10;
const TRUNK = [
  String.raw`\_      | |      _/`,
  String.raw`  \__   | |   __/  `,
  String.raw`     \__| |__/     `,
  String.raw`        | |        `,
  String.raw`        | |        `,
  String.raw`        | ;        `,
  String.raw`       /  |        `,
  String.raw`    __/ /\ \__     `,
];
const CANOPY = [
  { x: 24, y: 4.6, width: 14, height: 4.9 },
  { x: 12, y: 7.4, width: 11, height: 3.4 },
  { x: 35, y: 7.2, width: 10, height: 3.5 },
];
const GROWTH_DURATION = 2800;
const FRAME_INTERVAL = 1000 / 10;
const MAX_FALLING = 3;

type FallingLeaf = { x: number; y: number; phase: number };

const noise = (x: number, y: number) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

const toText = (cell: (x: number, y: number) => string) =>
  Array.from({ length: ROWS }, (_, y) =>
    Array.from({ length: COLUMNS }, (_, x) => cell(x, y)).join(""),
  ).join("\n");

export const renderTree = (
  growth = 1,
  seconds = 0,
  falling: readonly FallingLeaf[] = [],
) => {
  const leaves = toText((x, y) => {
    if (falling.some((leaf) => Math.round(leaf.x) === x && Math.floor(leaf.y) === y))
      return "*";

    const reach = Math.max(
      ...CANOPY.map(
        (blob) =>
          1 - Math.hypot((x - blob.x) / blob.width, (y - blob.y) / blob.height),
      ),
    );
    const bornAt =
      0.35 + 0.42 * Math.hypot((x - 24) / 24, (y - 10) / 10) + 0.12 * noise(y, x);
    if (reach <= 0 || growth < bornAt) return " ";

    const wind = 0.13 * Math.sin(x * 0.3 + y * 0.45 - seconds * 1.5);
    const level = reach * 0.9 + noise(x, y) * 0.45 + wind;
    return LEAF_RAMP[
      Math.round(Math.min(1, Math.max(0, level)) * (LEAF_RAMP.length - 1))
    ];
  });

  const trunk = toText((x, y) => {
    const isCovered = leaves[y * (COLUMNS + 1) + x] !== " ";
    const bornAt = ((ROWS - 1 - y) / TRUNK.length) * 0.4;
    if (isCovered || growth <= bornAt) return " ";
    return TRUNK[y - TRUNK_ROW]?.[x - TRUNK_COLUMN] ?? " ";
  });

  return { leaves, trunk };
};

export const initAsciiTree = (scene: HTMLElement | null) => {
  const leaves = scene?.querySelector("[data-tree-leaves]");
  const trunk = scene?.querySelector("[data-tree-trunk]");
  if (!scene || !leaves || !trunk) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Rows are listed newest first, but the tree grows from the oldest.
  const stages = [
    ...scene.querySelectorAll<HTMLElement>("[data-tree-stage]"),
  ].reverse();
  let falling: FallingLeaf[] = [];
  let elapsed = 0;
  let drawnAt = 0;
  let animationFrame = 0;

  const draw = () => {
    const growth = Math.min(1, elapsed / GROWTH_DURATION);
    const frame = renderTree(growth, elapsed / 1000, falling);
    leaves.textContent = frame.leaves;
    trunk.textContent = frame.trunk;
    stages.forEach((stage, index) => {
      stage.toggleAttribute("data-pending", growth <= index / stages.length);
    });
  };

  const dropLeaves = () => {
    falling = falling
      .map((leaf) => ({
        ...leaf,
        x: leaf.x + 0.45 * Math.sin(elapsed / 450 + leaf.phase),
        y: leaf.y + 0.28,
      }))
      .filter((leaf) => leaf.y < ROWS);
    if (
      elapsed > GROWTH_DURATION &&
      falling.length < MAX_FALLING &&
      Math.random() < 0.05
    ) {
      falling.push({
        x: 4 + Math.random() * (COLUMNS - 8),
        y: 9,
        phase: Math.random() * Math.PI * 2,
      });
    }
  };

  const tick = (now: number) => {
    const delta = now - drawnAt;
    if (delta >= FRAME_INTERVAL) {
      elapsed += Math.min(delta, FRAME_INTERVAL * 2);
      drawnAt = now;
      dropLeaves();
      draw();
    }
    animationFrame = requestAnimationFrame(tick);
  };

  draw();
  new IntersectionObserver(
    ([entry]) => {
      cancelAnimationFrame(animationFrame);
      if (!entry.isIntersecting) return;
      drawnAt = performance.now();
      animationFrame = requestAnimationFrame(tick);
    },
    { threshold: 0.35 },
  ).observe(scene);
};
