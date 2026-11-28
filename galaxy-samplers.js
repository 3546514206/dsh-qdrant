// galaxy-samplers.js — 星系形状 3D 点采样器（零依赖，纯 JS，ESM）
// 集成方：把本文件顶层代码复制进无模块 IIFE 即可使用 GALAXY_KIND_SAMPLERS。
// 采样器签名：sampler(params, n, rand) -> Float32Array(n*3)，坐标尺度约 [-1,1]。

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

// 标准正态（Box-Muller），只依赖传入 rand
function gauss(rand) {
  let u = 0, v = 0;
  while (u <= 1e-12) u = rand();
  while (v <= 1e-12) v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// 指数分布：盘面径向密度 exp(-r/rl)，用逆变换法
function expRadius(rand, scale) {
  const u = clamp01(rand());
  return -Math.log(1 - u * 0.995) * scale;
}

// 高斯核球：核球/团块，中心密度最高
function gaussianBall(rand, rx, ry, rz) {
  return [gauss(rand) * rx, gauss(rand) * ry, gauss(rand) * rz];
}

function bulgePoint(rand, bulge, flat) {
  const r = gaussianBall(rand, 0.22 + bulge * 0.5, (0.2 + bulge * 0.42) * flat, 0.22 + bulge * 0.5);
  return r;
}

// 通用：盘 + 核球混合采样；bulgeFrac 是核球点占比
function diskPlusBulge(n, rand, opts) {
  const out = new Float32Array(n * 3);
  const bulgeFrac = clamp01(opts.bulge);
  for (let i = 0; i < n; i++) {
    let x, y, z;
    if (rand() < bulgeFrac) {
      [x, y, z] = bulgePoint(rand, bulgeFrac, opts.flat);
    } else {
      const r = expRadius(rand, 0.55 + (1 - opts.flat) * 0.35);
      const th = rand() * Math.PI * 2;
      x = Math.cos(th) * r;
      z = Math.sin(th) * r;
      y = gauss(rand) * 0.06 * (1 - opts.flat) + gauss(rand) * 0.04;
      // 边缘略厚
      y *= 1 + r * 1.2;
    }
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
  }
  return out;
}

function ellipseAxis(rand, axisRatio) {
  return axisRatio; // x 方向半径比例（axisRatio<1 时为扁长椭球）
}

const GALAXY_KIND_SAMPLERS = {
  elliptical(params, n, rand) {
    const p = params || {};
    const flatness = clamp01(p.flatness ?? 0.5);
    const bulge = clamp01(p.bulge ?? 0.4);
    const axisRatio = clamp(p.axisRatio ?? 1, 0.3, 1);
    const out = diskPlusBulge(n, rand, { bulge: 0.25 + bulge * 0.55, flat: clamp01(1 - flatness * 0.9) });
    // 椭球化：按半径方向收缩 x，整体压扁
    for (let i = 0; i < n; i++) {
      const o = i * 3;
      out[o] *= axisRatio;
      out[o + 1] *= 1 - flatness * 0.75;
      out[o + 2] *= 1 - flatness * 0.75;
    }
    for (let i = 0; i < n * 3; i++) out[i] *= 0.62; // 归一化：3σ 尾巴收进 [-1,1]
    return out;
  },

  lenticular(params, n, rand) {
    const p = params || {};
    const flatness = clamp01(p.flatness ?? 0.7);
    const bulge = clamp01(p.bulge ?? 0.7);
    const axisRatio = clamp(p.axisRatio ?? 1, 0.3, 1);
    // 大核球（占比高）+ 很薄的盘
    const bulgeFrac = 0.4 + bulge * 0.35;
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      let x, y, z;
      if (rand() < bulgeFrac) {
        [x, y, z] = bulgePoint(rand, bulgeFrac, 1);
        y *= 1 - flatness * 0.55; // 核球也被压扁
      } else {
        const r = expRadius(rand, 0.6);
        const th = rand() * Math.PI * 2;
        x = Math.cos(th) * r;
        z = Math.sin(th) * r;
        y = gauss(rand) * 0.03 * (1 - flatness * 0.7);
      }
      const o = i * 3;
      out[o] = x * axisRatio;
      out[o + 1] = y * (1 - flatness * 0.8);
      out[o + 2] = z * axisRatio;
    }
    return out;
  },

  spiral(params, n, rand) {
    const p = params || {};
    const arms = Math.round(clamp(p.arms ?? 2, 2, 4));
    const tightness = clamp01(p.tightness ?? 0.5);
    const bulge = clamp01(p.bulge ?? 0.35);
    const flatness = clamp01(p.flatness ?? 0.8);
    const armWidth = clamp01(p.armWidth ?? 0.35);
    const B = 3.2 + (1 - tightness) * 4.5; // 对数螺旋卷紧系数
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      let x, y, z;
      if (rand() < bulge) {
        [x, y, z] = bulgePoint(rand, bulge, clamp01(flatness * 0.5 + 0.3));
      } else {
        // 70% 落在旋臂上，30% 盘面背景
        if (rand() < 0.72) {
          const arm = Math.floor(rand() * arms);
          const t = Math.pow(rand(), 0.65); // 内密外疏
          const r = 0.18 + t * 0.85;
          const th = Math.log(r / 0.15 + 1) * B + (arm * Math.PI * 2) / arms;
          const w = gauss(rand) * (0.04 + armWidth * 0.16) * (0.6 + r);
          x = Math.cos(th) * r + Math.cos(th + Math.PI / 2) * w;
          z = Math.sin(th) * r + Math.sin(th + Math.PI / 2) * w;
        } else {
          const r = expRadius(rand, 0.5);
          const th = rand() * Math.PI * 2;
          x = Math.cos(th) * r;
          z = Math.sin(th) * r;
        }
        y = gauss(rand) * 0.05 * (1 - flatness * 0.8);
      }
      const o = i * 3;
      out[o] = x; out[o + 1] = y; out[o + 2] = z;
    }
    return out;
  },

  "barred-spiral"(params, n, rand) {
    const p = params || {};
    const arms = Math.round(clamp(p.arms ?? 2, 2, 4));
    const tightness = clamp01(p.tightness ?? 0.5);
    const bulge = clamp01(p.bulge ?? 0.3);
    const flatness = clamp01(p.flatness ?? 0.8);
    const armWidth = clamp01(p.armWidth ?? 0.35);
    const barLength = clamp01(p.barLength ?? 0.5);
    const barWidth = clamp01(p.barWidth ?? 0.3);
    const B = 3.2 + (1 - tightness) * 4.5;
    const halfBar = 0.25 + barLength * 0.5;
    const out = new Float32Array(n * 3);
    const bulgeFrac = bulge * 0.45;
    for (let i = 0; i < n; i++) {
      let x, y, z;
      if (rand() < bulgeFrac) {
        [x, y, z] = bulgePoint(rand, bulgeFrac, clamp01(flatness * 0.5 + 0.3));
        // 核球略压向棒方向
        x *= 1 + barLength * 0.5;
      } else {
        const pick = rand();
        if (pick < 0.28) {
          // 中央棒：两端最亮 —— 双峰均匀段
          const end = rand() < 0.5 ? 1 : -1;
          const along = end * (0.18 + rand() * (halfBar - 0.18)) * (Math.pow(rand(), 0.5) * 0.4 + 0.6);
          x = along;
          z = gauss(rand) * (0.03 + barWidth * 0.12);
          y = gauss(rand) * 0.04 * (1 - flatness * 0.8);
        } else {
          // 旋臂从棒端起旋
          const arm = Math.floor(rand() * arms);
          const t = rand();
          const r = halfBar + t * 0.8;
          const th = Math.log(r / halfBar + 0.2) * B + (arm * Math.PI * 2) / arms;
          const w = gauss(rand) * (0.03 + armWidth * 0.14) * (0.5 + t * 0.9);
          const sx = Math.cos(th + Math.PI / 2) * w, sz = Math.sin(th + Math.PI / 2) * w;
          x = Math.cos(th) * r + sx;
          z = Math.sin(th) * r + sz;
          y = gauss(rand) * 0.05 * (1 - flatness * 0.8);
        }
      }
      const o = i * 3;
      out[o] = x; out[o + 1] = y; out[o + 2] = z;
    }
    return out;
  },

  ring(params, n, rand) {
    const p = params || {};
    const ringRadius = clamp01(p.ringRadius ?? 0.7);
    const ringWidth = clamp01(p.ringWidth ?? 0.25);
    const bulge = clamp01(p.bulge ?? 0.1);
    const flatness = clamp01(p.flatness ?? 0.9);
    const R = 0.45 + ringRadius * 0.55;
    const out = new Float32Array(n * 3);
    const bulgeFrac = bulge * 0.25;
    for (let i = 0; i < n; i++) {
      let x, y, z;
      if (rand() < bulgeFrac) {
        [x, y, z] = bulgePoint(rand, bulgeFrac, 1);
      } else {
        const th = rand() * Math.PI * 2;
        // 环向密度高斯分布（内缘略陡）
        const dr = gauss(rand) * (0.03 + ringWidth * 0.22);
        const r = R + dr;
        x = Math.cos(th) * r;
        z = Math.sin(th) * r;
        y = gauss(rand) * 0.05 * (1 - flatness * 0.85);
        // 环上小团块感：局部聚集
        if (rand() < 0.15) {
          const c = Math.floor(rand() * 8) * (Math.PI * 2 / 8);
          x = Math.cos(c + gauss(rand) * 0.2) * r;
          z = Math.sin(c + gauss(rand) * 0.2) * r;
        }
      }
      const o = i * 3;
      out[o] = x; out[o + 1] = y; out[o + 2] = z;
    }
    return out;
  },

  irregular(params, n, rand) {
    const p = params || {};
    const lumps = Math.round(clamp(p.lumps ?? 4, 2, 8));
    const spread = clamp01(p.spread ?? 0.5);
    const flatness = clamp01(p.flatness ?? 0.6);
    // 固定一批团块中心，点按权重分配到各团块（大团块更多点）
    const centers = [];
    for (let k = 0; k < lumps; k++) {
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(rand() * 2 - 1);
      const r = (0.15 + rand() * 0.6) * (0.6 + spread * 0.8);
      centers.push({
        x: Math.sin(ph) * Math.cos(th) * r,
        y: Math.cos(ph) * r * (1 - flatness * 0.6),
        z: Math.sin(ph) * Math.sin(th) * r,
        s: 0.1 + rand() * 0.22,
        w: 0.4 + rand(),
      });
    }
    const totalW = centers.reduce((a, c) => a + c.w, 0);
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      let pick = rand() * totalW, c = centers[0];
      for (const cc of centers) { pick -= cc.w; if (pick <= 0) { c = cc; break; } }
      out[i * 3] = c.x + gauss(rand) * c.s;
      out[i * 3 + 1] = c.y + gauss(rand) * c.s * 0.8;
      out[i * 3 + 2] = c.z + gauss(rand) * c.s;
    }
    return out;
  },

  filament(params, n, rand) {
    const p = params || {};
    const bends = Math.round(clamp(p.bends ?? 2, 1, 4));
    const thickness = clamp01(p.thickness ?? 0.25);
    // 一条三次样条式的弯曲曲线（固定控制点），点沿线分布 + 高斯厚度
    const ctrl = [];
    const nSeg = bends + 1;
    for (let k = 0; k <= nSeg; k++) {
      const t = k / nSeg;
      ctrl.push({
        x: (t - 0.5) * 2.0,
        y: (t - 0.5) * 0.5 + gauss(rand) * 0.35,
        z: Math.sin(t * Math.PI * bends * 0.9 + rand() * 0.4) * (0.35 + 0.4 * (1 - Math.abs(t - 0.5) * 2)),
      });
    }
    const th = 0.015 + thickness * 0.12;
    const out = new Float32Array(n * 3);
    // Catmull-Rom 采样
    const pointAt = (u) => {
      const seg = Math.min(nSeg - 1, Math.floor(u * nSeg));
      const f = u * nSeg - seg;
      const p0 = ctrl[Math.max(0, seg - 1)], p1 = ctrl[seg], p2 = ctrl[Math.min(nSeg, seg + 1)], p3 = ctrl[Math.min(nSeg, seg + 2)];
      const f2 = f * f, f3 = f2 * f;
      const cr = (a, b, c, d) =>
        0.5 * ((2 * b) + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f2 + (-a + 3 * b - 3 * c + d) * f3);
      return [cr(p0.x, p1.x, p2.x, p3.x), cr(p0.y, p1.y, p2.y, p3.y), cr(p0.z, p1.z, p2.z, p3.z)];
    };
    for (let i = 0; i < n; i++) {
      const [cx, cy, cz] = pointAt(clamp01(rand()));
      out[i * 3] = cx + gauss(rand) * th;
      out[i * 3 + 1] = cy + gauss(rand) * th;
      out[i * 3 + 2] = cz + gauss(rand) * th;
    }
    return out;
  },

  clumpy(params, n, rand) {
    const p = params || {};
    const clumps = Math.round(clamp(p.clumps ?? 6, 3, 12));
    const spread = clamp01(p.spread ?? 0.5);
    const centers = [];
    for (let k = 0; k < clumps; k++) {
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(rand() * 2 - 1);
      const r = (0.15 + rand() * 0.75) * (0.6 + spread * 0.7);
      centers.push({
        x: Math.sin(ph) * Math.cos(th) * r,
        y: Math.cos(ph) * r * 0.7,
        z: Math.sin(ph) * Math.sin(th) * r,
        s: 0.045 + rand() * 0.09,
        w: 0.5 + rand(),
      });
    }
    const totalW = centers.reduce((a, c) => a + c.w, 0);
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      let pick = rand() * totalW, c = centers[0];
      for (const cc of centers) { pick -= cc.w; if (pick <= 0) { c = cc; break; } }
      out[i * 3] = c.x + gauss(rand) * c.s;
      out[i * 3 + 1] = c.y + gauss(rand) * c.s;
      out[i * 3 + 2] = c.z + gauss(rand) * c.s;
    }
    return out;
  },

  "double-core"(params, n, rand) {
    const p = params || {};
    const separation = clamp01(p.separation ?? 0.5);
    const bridge = clamp01(p.bridge ?? 0.5);
    const sep = 0.35 + separation * 0.75;
    const out = new Float32Array(n * 3);
    const bridgeFrac = bridge * 0.3;
    for (let i = 0; i < n; i++) {
      let x, y, z;
      if (rand() < bridgeFrac) {
        // 桥接：沿两核连线的细长分布，中段略细（沙漏形由高斯自然形成）
        const t = rand();
        const bx = (t - 0.5) * 2 * sep;
        const sag = Math.sin(t * Math.PI) * 0.1; // 中段略向一侧弯
        x = bx + gauss(rand) * (0.02 + bridge * 0.05);
        y = gauss(rand) * (0.03 + bridge * 0.04) + sag * 0.3;
        z = gauss(rand) * (0.02 + bridge * 0.05);
      } else {
        // 两核：各占一半，各自高斯核 + 小盘
        const side = rand() < 0.5 ? -1 : 1;
        if (rand() < 0.7) {
          [x, y, z] = gaussianBall(rand, 0.16, 0.13, 0.16);
        } else {
          const r = expRadius(rand, 0.28);
          const th = rand() * Math.PI * 2;
          x = Math.cos(th) * r;
          z = Math.sin(th) * r;
          y = gauss(rand) * 0.05;
        }
        x += side * sep;
      }
      const o = i * 3;
      out[o] = x; out[o + 1] = y; out[o + 2] = z;
    }
    return out;
  },
};

// Node 测试导出（复制进 <script> 环境时删掉这一行即可）
if (typeof module !== "undefined" && module.exports) {
  module.exports = { GALAXY_KIND_SAMPLERS };
}

export { GALAXY_KIND_SAMPLERS };
