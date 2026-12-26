import { useEffect, useRef } from "react";
import { buzz, sound, type Song } from "./fx";
import { randomSource, shuffled } from "./random";
import { SUBJECT } from "./identity";

export const song: Song = {
  bpm: 100, root: 55, scale: [0, 2, 3, 5, 7, 8, 10],
  bass: [0, null, null, null, 0, null, 3, null, 2, null, null, null, 2, null, 4, null],
  lead: [null, null, null, 4, null, 5, null, null, 4, null, 2, null, null, null, null, null, null, 4, null, 7, null, 5, null, null, 4, null, 2, null, 0, null, null, null],
  drums: "k-------k---h---", bassWave: "triangle", leadWave: "sine", volume: 0.75,
};

const directions = [[0, -1], [-1, 0], [0, 1], [1, 0]];
const keys = ["ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"];
const arrows = ["↑", "←", "↓", "→"];
const names = ["Up", "Left", "Down", "Right"];

export function generateMaze(n: number, random = randomSource()) {
  const walls = Array<boolean>(n * n).fill(true);
  const stack = [[1, 1]];
  walls[n + 1] = false;
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const option = shuffled(directions, random).find(([dx, dy]) => {
      const nx = x + dx * 2, ny = y + dy * 2;
      return nx > 0 && ny > 0 && nx < n - 1 && ny < n - 1 && walls[ny * n + nx];
    });
    if (!option) { stack.pop(); continue; }
    const [dx, dy] = option;
    const nx = x + dx * 2, ny = y + dy * 2;
    walls[(y + dy) * n + x + dx] = walls[ny * n + nx] = false;
    stack.push([nx, ny]);
  }
  return walls;
}

export function fresh(level = 0, score = 0) {
  const n = [7, 9, 11][level];
  return { level, n, score, walls: generateMaze(n), x: 1, y: 1, visited: [n + 1],
    steps: n * n - 4, cleared: false, detail: "Start at the porter’s lodge.", over: "" };
}
export type State = ReturnType<typeof fresh>;
type Update = (next: State, input?: boolean) => void;

function walk(g: State, direction: number): State {
  if (g.cleared || g.over) return g;
  const [dx, dy] = directions[direction];
  const x = g.x + dx, y = g.y + dy;
  const index = y * g.n + x;
  const wall = g.walls[index];
  const steps = g.steps - 1;
  const found = !wall && !g.visited.includes(index);
  const cleared = !wall && x === g.n - 2 && y === g.n - 2;
  const score = g.score + (found ? 2 : 0) + (cleared ? 25 + steps : 0);
  const detail = cleared ? SUBJECT + " reached!" : wall ? "Wall ahead. Find another turn." : found ? "New path +2" : "Back on a marked path.";
  return { ...g, x: wall ? g.x : x, y: wall ? g.y : y, steps, score, cleared, detail,
    visited: found ? [...g.visited, index] : g.visited,
    over: cleared && g.level === 2 ? "All three gates reached." : !cleared && steps === 0 ? "The gate closed." : "" };
}

export function Board({ state, update }: { state: State; update: Update; level?: number }) {
  const start = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const next = keys.indexOf(event.key);
      if (next < 0 || event.repeat) return;
      event.preventDefault();
      update(walk(state, next));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [state, update]);

  useEffect(() => {
    if (state.detail.startsWith("Wall")) { sound.thud(); buzz(25); }
  }, [state.steps]);
  useEffect(() => {
    if (state.cleared) { sound.win(); buzz([20, 40, 20, 40, 60]); }
  }, [state.cleared]);

  const { n } = state;
  const seen = new Set(state.visited);
  const open = names.filter((_, i) => !state.walls[(state.y + directions[i][1]) * n + state.x + directions[i][0]]);
  function remembered(cx: number, cy: number) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = cx + dx, y = cy + dy;
      if (x >= 0 && y >= 0 && x < n && y < n && seen.has(y * n + x)) return true;
    }
    return false;
  }
  const total = state.n * state.n - 4;
  return <div className="campus board-shell" data-game-area>
    <div className="campus-head">
      <h2>{SUBJECT} · Route {state.level + 1}</h2>
      <b className="oil" data-low={state.steps < total * 0.25}>{state.steps} steps</b>
    </div>
    <div className="oil-bar" aria-hidden><i style={{ width: Math.max(0, state.steps / total * 100) + "%" }} /></div>
    <p className="board-info" aria-live="polite">{state.detail} · {state.steps} steps</p>
    <div className="maze-map" role="img" style={{ gridTemplateColumns: "repeat(" + n + ",1fr)" }}
      aria-label={"Campus maze, row " + (state.y + 1) + ", column " + (state.x + 1) + ". Open paths " + open.join(", ")}
      onPointerDown={(event) => { start.current = { x: event.clientX, y: event.clientY }; }}
      onPointerUp={(event) => {
        const from = start.current;
        start.current = null;
        if (!from) return;
        const dx = event.clientX - from.x, dy = event.clientY - from.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        update(walk(state, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 1) : (dy > 0 ? 2 : 0)));
      }}>
      {state.walls.map((wall, i) => {
        const cx = i % n, cy = Math.floor(i / n);
        const exit = cx === n - 2 && cy === n - 2;
        const distance = Math.hypot(cx - state.x, cy - state.y);
        const light = Math.min(1, Math.max(0, 1 - (distance - 1.5) / 1.6));
        const floor = remembered(cx, cy) ? 0.5 : 0.06;
        return <span key={i} data-wall={wall} data-hedge={wall && (cx + cy) % 3 === 0} data-trail={seen.has(i)} data-exit={exit}
          style={{ opacity: exit ? 1 : Math.max(light, floor) }} aria-hidden>{exit ? "G" : ""}</span>;
      })}
      <div className="hero" aria-hidden style={{ left: state.x / n * 100 + "%", top: state.y / n * 100 + "%", width: 100 / n + "%", height: 100 / n + "%" }}>
        <i key={state.steps} data-wall={state.detail.startsWith("Wall")} />
      </div>
    </div>
    {state.cleared ? <button type="button" className="board-action" onClick={() => update(fresh(state.level + 1, state.score))}>Next route</button>
      : <div className="maze-keys">{arrows.map((arrow, i) => <button key={arrow} type="button" className="board-action" data-dir={names[i]}
        aria-label={names[i]} onClick={() => update(walk(state, i))}>{arrow}</button>)}</div>}
  </div>;
}
