// test-galaxy-samplers.js — ASCII 投影自测（ESM，node 直接运行）
import { GALAXY_KIND_SAMPLERS } from "./galaxy-samplers.js";

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// x,z 平面投影（俯视），48x24 网格，密度字符
function asciiProject(points, w = 56, h = 26) {
  const grid = new Array(w * h).fill(0);
  for (let i = 0; i < points.length; i += 3) {
    const x = points[i], z = points[i + 2];
    const cx = Math.round((x * 0.5 + 0.5) * (w - 1));
    const cy = Math.round((z * 0.5 + 0.5) * (h - 1));
    if (cx >= 0 && cx < w && cy >= 0 && cy < h) grid[cy * w + cx]++;
  }
  const max = Math.max(...grid, 1);
  const ramp = " .:-=+*#%@";
  const lines = [];
  for (let y = 0; y < h; y++) {
    lines.push([...Array(w)].map((_, x) => {
      const v = grid[y * w + x] / max;
      return v === 0 ? " " : ramp[Math.min(9, Math.floor(v * 10))];
    }).join(""));
  }
  return lines.join("\n");
}

const PARAMS = {
  "elliptical": { flatness: 0.7, bulge: 0.5, axisRatio: 0.8 },
  "lenticular": { flatness: 0.85, bulge: 0.8, axisRatio: 0.9 },
  "spiral": { arms: 3, tightness: 0.5, bulge: 0.3, flatness: 0.85, armWidth: 0.3 },
  "barred-spiral": { arms: 2, tightness: 0.45, bulge: 0.25, flatness: 0.85, armWidth: 0.3, barLength: 0.55, barWidth: 0.3 },
  "ring": { ringRadius: 0.7, ringWidth: 0.2, bulge: 0.15, flatness: 0.9 },
  "irregular": { lumps: 5, spread: 0.6, flatness: 0.5 },
  "filament": { bends: 3, thickness: 0.2 },
  "clumpy": { clumps: 8, spread: 0.6 },
  "double-core": { separation: 0.6, bridge: 0.6 },
};

const out = [];
let fail = 0;
for (const [kind, params] of Object.entries(PARAMS)) {
  const sampler = GALAXY_KIND_SAMPLERS[kind];
  if (!sampler) { console.log(`MISSING kind: ${kind}`); fail++; continue; }
  out.push(`\n=== ${kind}  (n=4000, seed=42) ===`);
  const pts = sampler(params, 4000, mulberry32(42));
  // 基本校验
  if (!(pts instanceof Float32Array) || pts.length !== 4000 * 3) { out.push("FAIL: bad output shape"); fail++; continue; }
  let mn = Infinity, mx = -Infinity;
  for (const v of pts) { if (v < mn) mn = v; if (v > mx) mx = v; }
  out.push(`range=[${mn.toFixed(2)}, ${mx.toFixed(2)}]`);
  // 小 n 冒烟
  sampler(params, 8, mulberry32(1));
  sampler(params, 20000, mulberry32(7));
  out.push(asciiProject(pts));
}
const report = out.join("\n");
console.log(report);
console.log(fail === 0 ? "\nALL 9 KINDS OK" : `\n${fail} FAILURES`);
