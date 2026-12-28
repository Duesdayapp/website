// Chip, the Duesday AI guy, drawn and animated live (from the app's DuesdayAIMark.swift and ChipMoves.swift,
// by way of draft F's Chip.dc.html). Plain JavaScript, no libraries.
(() => {
"use strict";

// MARK: keyframes (ChipMoves.swift)
const k = (t, v, e = "smooth") => ({ t, v, e });
function eased(u, e) {
  if (e === "linear") return u;
  if (e === "out") return 1 - (1 - u) ** 3;
  if (e === "in") return u ** 3;
  if (e === "back") { const s = 1.70158, v = u - 1; return 1 + (s + 1) * v * v * v + s * v * v; }
  return u * u * (3 - 2 * u);
}
function c(t, ...keys) {
  if (t <= keys[0].t) return keys[0].v;
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1], b = keys[i];
    if (t <= b.t) { const u = b.t > a.t ? (t - a.t) / (b.t - a.t) : 1; return a.v + (b.v - a.v) * eased(u, b.e); }
  }
  return keys[keys.length - 1].v;
}
function wave(t, from, to, period, size, bias) {
  if (!(t > from && t < to)) return 0;
  const fade = Math.min(Math.min((t - from) / 0.08, (to - t) / 0.08), 1);
  return fade * (bias + size * Math.sin(2 * Math.PI * (t - from) / period));
}
const PI = Math.PI, abs = Math.abs, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min;
const DUR = { flip: 1.45, spin: 1.1, shadowbox: 2.4, splits: 1.8, wink: 1.9, hello: 1.45, hi: 1.2, bothHands: 1.6, salute: 1.3, hopWave: 1.5, windmill: 1.5, walk: 2.4, sitDown: 0.8, legSwing: 2.7, thumbsUp: 1.5, twoThumbs: 1.7, thumbWink: 2.0, smile: 1.4, peek: 1.45 };
const WAVES = ["hello", "hi", "bothHands", "salute", "hopWave", "windmill"];
const FIDGETS = ["peek", "wink", "thumbWink"];
// The website only (Andre, Dec 16): pose "sit" has him sit on a ledge at his feet, legs over the edge. The app's Chip has no such pose.
const SEAT = 23.6, SEATED = ["hello", "legSwing", "legSwing", "peek", "legSwing", "hi"];
const OLD = { wave: "wave", stand: null, flex: "thumbWink", hop: "spin" };

function walkPose(t, direction, amount) {
  const P = {}, phase = 2 * PI * t / 0.5;
  P.stride = amount * direction * sin(phase);
  P.stepL = amount * max(0, direction * cos(phase));
  P.stepR = amount * max(0, -direction * cos(phase));
  P.hop = amount * 1.4 * abs(cos(phase));
  P.armSwing = -P.stride; P.lean = 0.05 * amount * direction; P.facing = amount * direction;
  return P;
}

function movePose(m, t) {
  let P = {};
  if (!m || !(t > 0 && t < DUR[m])) return P;
  switch (m) {
    case "flip":
      P.squash = c(t, k(0, 0), k(0.16, 0.16), k(0.26, -0.12, "out"), k(0.36, 0), k(0.84, 0), k(0.92, 0.16, "out"), k(1.08, -0.04), k(1.22, 0));
      P.hop = c(t, k(0.2, 0), k(0.55, 34, "out"), k(0.88, 0, "in"));
      P.tilt = c(t, k(0.26, 0), k(0.84, -2 * PI));
      P.cheer = c(t, k(0.14, 0), k(0.3, 1, "out"), k(0.42, 0.2), k(0.7, 0.2), k(0.86, 1, "back"), k(1.2, 1), k(1.45, 0));
      P.tuck = c(t, k(0.3, 0), k(0.44, 1), k(0.66, 1), k(0.8, 0)); break;
    case "spin":
      P.squash = c(t, k(0, 0), k(0.1, 0.1), k(0.2, -0.06), k(0.3, 0), k(0.74, 0), k(0.82, 0.1, "out"), k(0.96, -0.03), k(1.1, 0));
      P.hop = c(t, k(0.12, 0), k(0.4, 9, "out"), k(0.78, 0, "in"));
      P.turn = c(t, k(0.14, 0), k(0.8, 2 * PI));
      P.cheer = c(t, k(0.1, 0), k(0.3, 0.5), k(0.8, 0.5), k(1.05, 0)); break;
    case "shadowbox": {
      P.guardUp = c(t, k(0, 0), k(0.22, 1, "back"), k(2.1, 1), k(2.4, 0));
      const bouncing = c(t, k(0.15, 0), k(0.3, 1), k(2.0, 1), k(2.15, 0));
      P.hop = bouncing * 1.8 * abs(sin(PI * (t - 0.15) / 0.28));
      P.stride = bouncing * 0.12 * sin(2 * PI * (t - 0.15) / 0.56);
      P.jabL = 0; P.jabR = 0;
      for (const [start, left] of [[0.42, true], [0.7, false], [0.98, true], [1.12, true], [1.42, false], [1.78, false]]) {
        const reach = c(t, k(start, 0), k(start + 0.07, 1, "out"), k(start + 0.2, 0));
        if (left) P.jabL = max(P.jabL, reach); else P.jabR = max(P.jabR, reach);
      }
      P.lean = 0.09 * (P.jabR - P.jabL); break;
    }
    case "splits":
      P.squash = c(t, k(0, 0), k(0.08, 0.1), k(0.18, -0.06), k(0.28, 0), k(0.52, 0), k(0.6, 0.08), k(0.76, 0), k(1.5, 0), k(1.62, -0.04), k(1.8, 0));
      P.hop = c(t, k(0.08, 0), k(0.24, 7, "out"), k(0.38, 0, "in"));
      P.split = c(t, k(0.34, 0), k(0.56, 1, "back"), k(1.2, 1), k(1.55, 0));
      P.drop = 20 * P.split;
      P.cheer = c(t, k(0.1, 0), k(0.3, 1, "out"), k(1.25, 1), k(1.6, 0)); break;
    case "wink":
      P.slide = c(t, k(0.06, 0), k(0.36, 1, "back"), k(1.2, 1), k(1.48, 0));
      P.browUp = c(t, k(0.3, 0), k(0.45, 1, "back"), k(1.2, 1), k(1.4, 0));
      P.lid = c(t, k(0.55, 0), k(0.64, 1, "out"), k(0.98, 1), k(1.07, 0));
      P.push = c(t, k(1.0, 0), k(1.18, 1, "out"), k(1.5, 1), k(1.75, 0));
      P.lean = c(t, k(0.06, 0), k(0.36, -0.04), k(1.2, -0.04), k(1.5, 0)); break;
    case "hello":
      P.lift = c(t, k(0, 0), k(0.22, 1, "back"), k(1.08, 1), k(1.38, 0));
      P.swing = wave(t, 0.18, 1.1, 0.26, 0.42, 0.08);
      P.lean = 0.05 * P.lift;
      P.squash = 0.03 * sin(2 * PI * t / 0.26) * P.lift * c(t, k(0.2, 0), k(0.3, 1), k(1.0, 1), k(1.1, 0)); break;
    case "hi":
      P.low = c(t, k(0, 0), k(0.18, 1, "back"), k(0.92, 1), k(1.15, 0));
      P.swing = wave(t, 0.16, 0.94, 0.15, 0.28, 0);
      P.lean = -0.035 * P.low; break;
    case "bothHands":
      P.lift = c(t, k(0, 0), k(0.24, 1, "back"), k(1.25, 1), k(1.55, 0)); P.leftLift = P.lift;
      P.swing = wave(t, 0.2, 1.3, 0.3, 0.45, 0.05); P.leftSwing = P.swing;
      P.hop = 1.6 * abs(sin(PI * t / 0.3)) * c(t, k(0.2, 0), k(0.3, 1), k(1.2, 1), k(1.3, 0)); break;
    case "salute":
      P.salute = c(t, k(0, 0), k(0.22, 1, "back"), k(0.6, 1), k(0.72, 0, "out"));
      P.lift = c(t, k(0.6, 0), k(0.72, 0.55, "out"), k(1.05, 0));
      P.swing = c(t, k(0.6, 0), k(0.75, 0.5), k(1.05, 0));
      P.squash = c(t, k(0.15, 0), k(0.25, -0.05), k(0.6, -0.05), k(0.75, 0.03), k(0.9, 0)); break;
    case "hopWave":
      P.squash = c(t, k(0, 0), k(0.1, 0.12), k(0.2, -0.08), k(0.3, 0), k(0.56, 0), k(0.64, 0.1), k(0.8, 0));
      P.hop = c(t, k(0.12, 0), k(0.36, 12, "out"), k(0.6, 0, "in"));
      P.lift = c(t, k(0.1, 0), k(0.3, 1, "back"), k(1.15, 1), k(1.45, 0));
      P.leftLift = c(t, k(0.12, 0), k(0.3, 0.5), k(0.6, 0.5), k(0.8, 0));
      P.swing = wave(t, 0.28, 1.17, 0.22, 0.5, 0.05); break;
    case "windmill":
      P.windmill = c(t, k(0, 0), k(0.15, 1), k(1.2, 1), k(1.45, 0));
      P.mill = c(t, k(0, 0), k(0.1, 0.25), k(0.42, -1.4), k(0.68, 0.15), k(0.98, -1.4), k(1.3, 0.25), k(1.45, 0));
      P.lean = 0.06 * P.windmill; break;
    case "thumbsUp":
      P.thumbR = c(t, k(0, 0), k(0.25, 1, "back"), k(1.15, 1), k(1.45, 0));
      P.hop = c(t, k(0.22, 0), k(0.34, 3, "out"), k(0.5, 0, "in"));
      P.lean = 0.04 * P.thumbR;
      P.grin = c(t, k(0.2, 0), k(0.4, 0.5), k(1.1, 0.5), k(1.4, 0)); break;
    case "twoThumbs":
      P.thumbR = c(t, k(0, 0), k(0.25, 1, "back"), k(1.35, 1), k(1.65, 0)); P.thumbL = P.thumbR;
      P.hop = c(t, k(0.3, 0), k(0.4, 3.5, "out"), k(0.52, 0, "in"), k(0.64, 3.5, "out"), k(0.76, 0, "in"));
      P.squash = c(t, k(0.5, 0), k(0.55, 0.06), k(0.62, 0), k(0.74, 0), k(0.8, 0.06), k(0.9, 0));
      P.grin = c(t, k(0.15, 0), k(0.4, 1, "back"), k(1.3, 1), k(1.6, 0)); break;
    case "thumbWink":
      P.slide = c(t, k(0.06, 0), k(0.36, 1, "back"), k(1.4, 1), k(1.75, 0));
      P.browUp = c(t, k(0.3, 0), k(0.45, 1, "back"), k(1.4, 1), k(1.6, 0));
      P.lid = c(t, k(0.7, 0), k(0.79, 1, "out"), k(1.15, 1), k(1.24, 0));
      P.thumbR = c(t, k(0.3, 0), k(0.55, 1, "back"), k(1.5, 1), k(1.85, 0));
      P.lean = c(t, k(0.06, 0), k(0.36, -0.04), k(1.4, -0.04), k(1.75, 0)); break;
    case "smile":
      P.grin = c(t, k(0, 0), k(0.3, 1, "back"), k(1.0, 1), k(1.3, 0));
      P.squash = c(t, k(0, 0), k(0.12, 0.06), k(0.28, -0.04), k(0.42, 0));
      P.hop = c(t, k(0.1, 0), k(0.24, 2.5, "out"), k(0.4, 0, "in")); break;
    case "peek":
      P.shades = c(t, k(0.1, 0), k(0.38, 1, "back"), k(1.08, 1), k(1.4, 0)); break;
    case "sitDown":
      P.sit = c(t, k(0, 0), k(0.42, 1, "out"));
      P.drop = SEAT * c(t, k(0, 0), k(0.4, 1, "in"), k(0.52, 0.95, "out"), k(0.66, 1));
      P.squash = c(t, k(0.36, 0), k(0.46, 0.07, "out"), k(0.6, -0.03), k(0.78, 0)); break;
    case "legSwing": {
      const amp = c(t, k(0, 0), k(0.3, 1), k(2.3, 1), k(2.7, 0));
      P.kickL = amp * sin(2 * PI * t / 0.9); P.kickR = amp * sin(2 * PI * t / 0.9 + PI); break;
    }
    case "walk":
      P = walkPose(t, 1, c(t, k(0, 0), k(0.2, 1), k(2.2, 1), k(2.4, 0))); break;
  }
  return P;
}

// MARK: the drawing (DuesdayAIFigure)
const f = (n) => Math.round(n * 100) / 100;
function smoothed(pts) {
  if (pts.length <= 2) return pts;
  const out = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[min(i + 2, pts.length - 1)];
    for (let s = 1; s <= 6; s++) {
      const t = s / 6, t2 = t * t, t3 = t2 * t;
      const cc = (a, b, q, d) => 0.5 * (2 * b + (-a + q) * t + (2 * a - 5 * b + 4 * q - d) * t2 + (-a + 3 * b - 3 * q + d) * t3);
      out.push([cc(p0[0], p1[0], p2[0], p3[0]), cc(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  return out;
}
const line = (pts) => pts.map((q, i) => (i ? "L" : "M") + f(q[0]) + " " + f(q[1])).join("");
const quad = (c1, b) => "Q" + f(c1[0]) + " " + f(c1[1]) + " " + f(b[0]) + " " + f(b[1]);
const ellipse = (cx, cy, rx, ry) => "M" + f(cx - rx) + " " + f(cy) + "a" + f(rx) + " " + f(ry) + " 0 1 0 " + f(2 * rx) + " 0a" + f(rx) + " " + f(ry) + " 0 1 0 " + f(-2 * rx) + " 0Z";
const mix = (a, b, t) => (t ? [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] : a);
const turnAbout = (q, o, a) => (a ? [o[0] + (q[0] - o[0]) * cos(a) - (q[1] - o[1]) * sin(a), o[1] + (q[0] - o[0]) * sin(a) + (q[1] - o[1]) * cos(a)] : q);

function legPoints(P, left, drop) {
  const hip = left ? [300, 612 + drop] : [438, 600 + drop];
  let knee = left ? [298, 705] : [433, 700], ankle = left ? [304, 800] : [422, 808];
  let foot = left ? [[-32, 22], [-52, 42]] : [[46, -10]];
  const side = left ? -1 : 1;
  if (P.tuck) { knee = mix(knee, [hip[0] + side * 70, hip[1] + 34], P.tuck); ankle = mix(ankle, [hip[0] + side * 18, hip[1] + 96], P.tuck); }
  if (P.sit) {
    // Sitting, seen from the front: short thighs coming towards us, shins hanging, each swinging from its knee.
    knee = mix(knee, [hip[0] + side * 12, hip[1] + 44], P.sit);
    let hang = [hip[0] + side * 18, hip[1] + 190];
    const kick = (left ? P.kickL : P.kickR) || 0;
    hang = turnAbout([hang[0], hang[1] - max(kick, 0) * 30], knee, kick * 0.26);
    ankle = mix(ankle, hang, P.sit);
  }
  if (P.split) {
    const reach = [415 + side * 330, 826];
    knee = mix(knee, mix(hip, reach, 0.5), P.split); ankle = mix(ankle, reach, P.split);
    const up = left ? [[-18, -18], [-28, -44]] : [[28, -44]];
    foot = foot.map((q, i) => mix(q, up[i], P.split));
  }
  if (P.stride || P.stepL || P.stepR) {
    const a = (left ? -1 : 1) * (P.stride || 0) * 0.28;
    knee = turnAbout(knee, hip, a); ankle = turnAbout(ankle, hip, a);
    const step = (left ? P.stepL : P.stepR) || 0, ahead = !P.facing ? 1 : (P.facing > 0 ? 1 : -1);
    ankle = [ankle[0], ankle[1] - step * 48]; knee = [knee[0] + ahead * step * 30, knee[1] - step * 24];
  }
  if (P.facing) { const fl = left ? max(P.facing, 0) : max(-P.facing, 0); foot = foot.map((q) => [q[0] * (1 - 2 * fl), q[1]]); }
  return [hip, knee, ankle, ...foot.map((q) => [ankle[0] + q[0], ankle[1] + q[1]])];
}

function armPoints(P, left) {
  const g = (n) => P[n] || 0;
  let sh, el, ha;
  if (left) {
    sh = [205, 378]; el = [172, 446]; ha = [94, 438];
    el = mix(el, [104, 352], g("flex")); ha = mix(ha, [118, 236], g("flex"));
    el = mix(el, [86, 336], g("leftLift")); ha = mix(ha, [72, 190], g("leftLift"));
    el = mix(el, [130, 250], g("cheer")); ha = mix(ha, [70, 112], g("cheer"));
    el = mix(el, [112, 478], g("guardUp")); ha = mix(ha, [176, 352], g("guardUp"));
    el = mix(el, [100, 392], g("jabL")); ha = mix(ha, [-24, 384], g("jabL"));
    el = mix(el, [120, 480], g("thumbL")); ha = mix(ha, [96, 352], g("thumbL"));
    el = turnAbout(el, sh, g("armSwing") * 0.45); ha = turnAbout(ha, sh, g("armSwing") * 0.45);
    ha = turnAbout(ha, el, -g("leftSwing"));
  } else {
    sh = [634, 374]; el = [676, 444]; ha = [796, 408];
    el = mix(el, [744, 336], g("lift")); ha = mix(ha, [758, 190], g("lift"));
    el = mix(el, [742, 350], g("flex")); ha = mix(ha, [726, 232], g("flex"));
    el = mix(el, [706, 452], g("low")); ha = mix(ha, [716, 296], g("low"));
    el = mix(el, [724, 300], g("salute")); ha = mix(ha, [566, 262], g("salute"));
    el = mix(el, [700, 250], g("cheer")); ha = mix(ha, [760, 112], g("cheer"));
    el = mix(el, [728, 470], g("guardUp")); ha = mix(ha, [660, 344], g("guardUp"));
    el = mix(el, [730, 392], g("jabR")); ha = mix(ha, [862, 384], g("jabR"));
    el = mix(el, [716, 476], g("thumbR")); ha = mix(ha, [742, 346], g("thumbR"));
    el = mix(el, [660, 540], g("push")); ha = mix(ha, [548, 400 + g("slide") * 96], g("push"));
    if (g("windmill")) {
      const a = g("mill");
      el = mix(el, [sh[0] + 120 * cos(a), sh[1] + 120 * sin(a)], g("windmill"));
      ha = mix(ha, [sh[0] + 250 * cos(a), sh[1] + 250 * sin(a)], g("windmill"));
    }
    el = turnAbout(el, sh, g("armSwing") * 0.45); ha = turnAbout(ha, sh, g("armSwing") * 0.45);
    ha = turnAbout(ha, el, g("swing"));
  }
  return { sh, el, ha };
}

function draw(P, hat) {
  const g = (n) => P[n] || 0;
  const squash = g("squash"), lift = g("hop"), drop = g("drop") * 10;
  const at = (x, y) => {
    const ux = (x - 445) / 10 + 50, uy = 96 - (842 - y) / 10;
    return [50 + (ux - 50) * (1 + squash * 0.6), 96 - (96 - uy) * (1 - squash) - lift];
  };
  const p = (x, y) => at(x, y + drop);
  const d = {};
  // The shadow on the ground while a move plays, fainter the higher he goes.
  const height = max(lift, 0), w = 30 - min(height, 30) * 0.4;
  d.shadow = ellipse(50 + g("x"), 96, w / 2, 1.6);
  d.shadowOp = 0.14 * max(0.25, 1 - height / 40) * (1 - min(g("sit") + g("drop") / SEAT, 1));

  const tf = [];
  if (g("x")) tf.push("translate(" + f(g("x")) + " 0)");
  if (g("lean")) { const o = at(360, 842); tf.push("rotate(" + f(g("lean") * 180 / PI) + " " + f(o[0]) + " " + f(o[1]) + ")"); }
  if (g("tilt")) { const o = p(415, 380); tf.push("rotate(" + f(g("tilt") * 180 / PI) + " " + f(o[0]) + " " + f(o[1]) + ")"); }
  const facingUs = cos(g("turn")) >= 0;
  if (g("turn")) {
    const m = p(415, 380)[0], across = cos(g("turn"));
    const sx = abs(across) < 0.002 ? (across < 0 ? -0.002 : 0.002) : across;
    tf.push("translate(" + f(m) + " 0) scale(" + sx.toFixed(4) + " 1) translate(" + f(-m) + " 0)");
  }
  d.whole = tf.join(" ");

  const armPath = (left) => {
    const { sh, el, ha } = armPoints(P, left);
    const ctrl = [(sh[0] + el[0]) / 2 + (left ? -6 : 6), (sh[1] + el[1]) / 2 + 8];
    const s = p(...sh);
    let out = "M" + f(s[0]) + " " + f(s[1]) + quad(p(...ctrl), p(...el)) + "L" + f(p(...ha)[0]) + " " + f(p(...ha)[1]);
    if (g("flex") > 0.4) {
      const m = mix(sh, el, 0.55), a = p(m[0] - 26, m[1] - 4);
      out += "M" + f(a[0]) + " " + f(a[1]) + quad(p(m[0], m[1] - 44 * g("flex")), p(m[0] + 26, m[1] - 6));
    }
    return out;
  };
  const armsInFront = g("guardUp") + g("salute") + g("push") + g("jabL") + g("jabR") + g("windmill") > 0.01;
  const arms = armPath(true) + armPath(false);
  d.limbs = line(smoothed(legPoints(P, true, drop).map((q) => at(...q)))) + line(smoothed(legPoints(P, false, drop).map((q) => at(...q)))) + (armsInFront ? "" : arms);
  d.armsFront = armsInFront ? arms : "";

  const outline = [[300, 92], [392, 96], [470, 120], [540, 168], [598, 236], [628, 292], [636, 370], [604, 468], [532, 540], [422, 580], [302, 600], [218, 606], [196, 532], [203, 380], [205, 182]].map((q) => p(...q));
  d.page = line(smoothed([p(300, 92), ...outline])) + "L" + f(p(300, 92)[0]) + " " + f(p(300, 92)[1]) + "Z";
  const fl0 = p(300, 92);
  d.flap = "M" + f(fl0[0]) + " " + f(fl0[1]) + quad(p(322, 140), p(338, 196)) + quad(p(272, 186), p(206, 188));

  // The face (drawFace), only while he faces us.
  ["eyes", "shut", "glints", "brows", "peekDots", "peekShut", "shadeLine", "lenses", "grin", "smile"].forEach((n) => { d[n] = ""; });
  d.eyesOp = 0; d.peekOp = 0; d.shadesTurn = "";
  if (facingUs) {
    const slide = g("slide"), shadesDown = g("shades") * 46, grin = g("grin"), lid = g("lid");
    const slid = slide * 96 - grin * 12;
    if (slide > 0.15) {
      d.eyesOp = min((slide - 0.15) / 0.35, 1);
      const rx = 3.1, ry = 4.1, L = p(330, 314), R = p(488, 304);
      d.eyes = ellipse(L[0], L[1], rx, ry);
      if (lid > 0.82) {
        d.shut = "M" + f(R[0] - rx * 1.25) + " " + f(R[1] + ry * 0.15) + quad([R[0], R[1] - ry * 0.9], [R[0] + rx * 1.25, R[1] + ry * 0.15]);
      } else {
        const h = ry * (1 - lid);
        d.eyes += ellipse(R[0], R[1] + ry * lid * 0.35, rx, h);
      }
      const gl = 0.55;
      d.glints = ellipse(L[0] + rx * 0.25 + gl, L[1] - ry * 0.55 + gl, gl, gl) + (lid < 0.4 ? ellipse(R[0] + rx * 0.25 + gl, R[1] - ry * 0.55 + gl, gl, gl) : "");
      const up = g("browUp"), b1 = p(294, 252 - up * 22), b2 = p(452, 242 + lid * 12);
      d.brows = "M" + f(b1[0]) + " " + f(b1[1]) + quad(p(330, 232 - up * 36), p(366, 248 - up * 30)) + "M" + f(b2[0]) + " " + f(b2[1]) + quad(p(488, 226 + lid * 14), p(524, 238 + lid * 16));
    }
    if (slide) { const o = p(415, 330 + slid); d.shadesTurn = "rotate(" + f(-0.07 * slide * 180 / PI) + " " + f(o[0]) + " " + f(o[1]) + ")"; }
    d.shadeLine = line(smoothed([p(206, 286 + shadesDown * 0.2 + slid), p(300, 290 + shadesDown * 0.6 + slid), p(452, 282 + shadesDown * 0.6 + slid), p(602, 248 + shadesDown * 0.2 + slid)]));
    if (g("shades") > 0.25 && slide < 0.15) {
      d.peekOp = min((g("shades") - 0.25) / 0.4, 1);
      const dot = 2.4, L = p(330, 300), R = p(488, 292);
      d.peekDots = ellipse(L[0], L[1], dot / 2, dot / 2) + ellipse(R[0], R[1], dot / 2, dot / 2);
    }
    const lens = (pts) => {
      const shown = pts.map(([x, y]) => p(x, 282 + (y - 282) * (1 - 0.42 * slide) + shadesDown + slid));
      return line(smoothed([shown[0], ...shown.slice(1), shown[0]])) + "Z";
    };
    d.lenses = lens([[272, 292], [388, 292], [386, 360], [360, 402], [318, 404], [282, 384], [270, 340]]) + lens([[422, 282], [546, 270], [556, 330], [532, 386], [480, 394], [440, 376], [424, 330]]);
    const smirk = lid * slide, low = slide * 22;
    const lips = [[306 - grin * 26, 472 + low - grin * 16], [352 - grin * 16, 512 + low + grin * 30], [398, 522 + low + grin * 38], [440 + grin * 20, 498 + low - smirk * 8 + grin * 34], [464 + grin * 24, 456 + low - smirk * 18 - grin * 12]];
    const mouth = lips.map((q) => p(...q));
    if (grin > 0.01) {
      const first = lips[0], last = lips[lips.length - 1], open = min(grin * 1.6, 1);
      const top = lips.map(([x, y]) => { const ln = first[1] + (last[1] - first[1]) * (x - first[0]) / (last[0] - first[0]) + 8; return p(x, y + (ln - y) * open); });
      d.grin = line([...smoothed(mouth), ...smoothed(top).reverse()]) + "Z";
    }
    d.smile = line(smoothed(mouth));
  }

  // The Santa hat (in the app, December 1 to January 1).
  if (hat) {
    const a = p(318, 104);
    d.hat = "M" + f(a[0]) + " " + f(a[1]) + quad(p(400, -60), p(560, 64)) + quad(p(650, 70), p(672, 132)) + quad(p(600, 120), p(560, 176)) + "Z";
    d.brim = line(smoothed([p(298, 94), p(392, 92), p(478, 116), p(552, 160), p(590, 210)]));
    const pom = p(684, 140); d.pom = ellipse(pom[0], pom[1], 4.6, 4.6);
  } else { d.hat = ""; d.brim = ""; d.pom = ""; }

  // Fists while he boxes, and thumbs up.
  d.dots = ""; d.thumbs = "";
  const fists = max(g("guardUp"), g("jabL"), g("jabR"));
  if (fists > 0.05) {
    const r = 5.4 * min(fists * 1.5, 1);
    for (const left of [true, false]) { const h = p(...armPoints(P, left).ha); d.dots += ellipse(h[0], h[1], r, r); }
  }
  for (const [left, amount] of [[true, g("thumbL")], [false, g("thumbR")]]) {
    if (amount <= 0.05) continue;
    const grow = min(amount * 1.4, 1), h = p(...armPoints(P, left).ha), r = 4.4 * grow;
    d.dots += ellipse(h[0], h[1], r, r);
    d.thumbs += "M" + f(h[0] + (left ? -0.6 : 0.6) * r) + " " + f(h[1] - r * 0.4) + "L" + f(h[0] + (left ? -0.8 : 0.8) * r) + " " + f(h[1] - r * 0.4 - 8.5 * grow);
  }
  return d;
}


// MARK: the page element (the website's stand-in for the canvas's Chip component)
// <d-chip pose="wave" size="96" ink="var(--graphite)" face="var(--panel)" halo="var(--page)"></d-chip>
// The same behaviour as the draft's Component: plays its own move first and then every third time, waves and
// fidgets in between, waves on a click, plays a new pose straight away, sits with pose "sit". Still with
// Reduce Motion. Rests while he's off screen or the tab is hidden.
const SVG = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" style="display:block;overflow:visible;cursor:pointer">' +
  '<path data-k="shadow" stroke="none"></path>' +
  '<g data-k="whole" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
  '<path data-k="limbsHalo"></path><path data-k="limbs"></path><path data-k="page"></path><path data-k="flap"></path>' +
  '<g data-k="eyesG"><path data-k="eyes" stroke="none"></path><path data-k="shut"></path><path data-k="glints" stroke="none"></path><path data-k="brows"></path></g>' +
  '<g data-k="peekG"><path data-k="peekDots" stroke="none"></path><path data-k="peekShut"></path></g>' +
  '<g data-k="shadesG"><path data-k="shadeLine"></path><path data-k="lenses" stroke="none"></path></g>' +
  '<path data-k="grin"></path><path data-k="smile"></path>' +
  '<path data-k="hat" fill="var(--rose)"></path><path data-k="brim" stroke-width="9.2"></path><path data-k="brim2" stroke="var(--page)" stroke-width="6"></path><path data-k="pom" fill="var(--page)" stroke-width="1.6"></path>' +
  '<path data-k="armsFront"></path><path data-k="dots" stroke="none"></path><path data-k="thumbs"></path>' +
  '</g></svg>';
const reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

class DChip extends HTMLElement {
  static get observedAttributes() { return ["pose", "size"]; }
  constructor() { super(); this.move = null; this.t = 0; this.visible = true; this.count = 0; }
  get pose() { return this.getAttribute("pose") || "stand"; }
  get noMoves() { return this.getAttribute("moves") === "false" || !!(reduce && reduce.matches); }
  connectedCallback() {
    if (!this.svg) {
      this.innerHTML = SVG;
      this.svg = this.firstChild;
      this.k = {};
      this.svg.querySelectorAll("[data-k]").forEach((el) => { this.k[el.dataset.k] = el; });
      const ink = this.getAttribute("ink") || "var(--graphite)", face = this.getAttribute("face") || "var(--panel)";
      const weight = Number(this.getAttribute("weight") || 4.4), halo = this.getAttribute("halo") || "none";
      const k = this.k;
      k.shadow.setAttribute("fill", ink);
      k.whole.setAttribute("stroke", ink); k.whole.setAttribute("stroke-width", weight);
      k.limbsHalo.setAttribute("stroke", halo); k.limbsHalo.setAttribute("stroke-width", weight * 2.5);
      k.page.setAttribute("fill", face); k.flap.setAttribute("fill", "var(--sage)");
      k.eyes.setAttribute("fill", ink); k.glints.setAttribute("fill", face); k.brows.setAttribute("stroke-width", weight * 0.75);
      k.peekDots.setAttribute("fill", ink); k.lenses.setAttribute("fill", ink); k.grin.setAttribute("fill", ink);
      k.dots.setAttribute("fill", ink); k.thumbs.setAttribute("stroke-width", weight * 1.25);
      this.svg.addEventListener("click", () => this.tap());
    }
    this.size();
    this.landed = this.pose === "sit";
    this.seenPose = this.pose;
    this.render();
    if (this.noMoves) return;
    this.alive = true;
    if ("IntersectionObserver" in window) {
      this.io = new IntersectionObserver((entries) => {
        const was = this.visible;
        this.visible = entries[entries.length - 1].isIntersecting;
        if (this.visible && !was && this.parked) { this.parked = false; this.later(400 + Math.random() * 900); }
      }, { rootMargin: "120px" });
      this.io.observe(this);
    }
    this.later(700 + Math.random() * 900);
  }
  disconnectedCallback() { this.alive = false; clearTimeout(this.timer); cancelAnimationFrame(this.frame); if (this.io) this.io.disconnect(); }
  attributeChangedCallback(name, before, after) {
    if (!this.svg || before === after) return;
    if (name === "size") { this.size(); return; }
    // A new pose from the page (the steps, the headline) plays straight away.
    this.seenPose = this.pose;
    this.landed = false; this.seatN = 0;
    if (!this.alive) { this.landed = true; this.render(); return; }
    const m = this.pose === "sit" ? "sitDown" : this.pick(this.pose);
    if (m) this.play(m); else this.render();
  }
  size() {
    const s = Number(this.getAttribute("size") || 300);
    this.svg.setAttribute("width", s); this.svg.setAttribute("height", s);
    this.style.width = s + "px"; this.style.height = s + "px";
  }
  later(ms) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (!this.alive) return;
      if (!this.visible || document.hidden) { this.parked = true; if (document.hidden) this.later(1500); return; }
      this.next();
    }, ms);
  }
  pick(name) {
    const m = OLD[name] !== undefined ? OLD[name] : name;
    if (m === "wave") { const choices = WAVES.filter((x) => x !== this.lastWave); return choices[Math.floor(Math.random() * choices.length)]; }
    return DUR[m] ? m : null;
  }
  next() {
    if (this.pose === "sit") { this.seatN = this.seatN || 0; this.play(SEATED[this.seatN++ % SEATED.length]); return; }
    const own = this.pick(this.pose);
    const n = this.count++;
    let m;
    if (own && n % 3 === 0) m = own;
    else if (n % 2 === 0) m = this.pick("wave");
    else m = FIDGETS[Math.floor(Math.random() * FIDGETS.length)];
    this.play(m);
  }
  play(m) {
    if (!this.alive || !m) return;
    if (WAVES.includes(m)) this.lastWave = m;
    cancelAnimationFrame(this.frame);
    clearTimeout(this.timer);
    const start = performance.now();
    const tick = (now) => {
      if (!this.alive) return;
      const t = (now - start) / 1000;
      if (t >= DUR[m]) {
        if (m === "sitDown") this.landed = true;
        this.move = null; this.t = 0; this.render();
        this.later(m === "sitDown" ? 320 : this.pose === "sit" ? 1500 + Math.random() * 1700 : 2800 + Math.random() * 2400);
        return;
      }
      this.move = m; this.t = t; this.render();
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }
  // A click waves (seated, he swings his legs).
  tap() { if (this.alive) this.play(this.pose === "sit" ? (this.landed ? "legSwing" : null) : this.pick("wave")); }
  render() {
    const P = movePose(this.move, this.t);
    // Seated: every move plays from the seat. Still (Reduce Motion), he is simply sitting.
    if (this.pose === "sit" && this.move !== "sitDown" && (this.noMoves || this.landed || this.landed === undefined)) { P.sit = 1; P.drop = SEAT; delete P.hop; }
    const hat = this.getAttribute("hat") === "true";
    const d = draw(P, hat), k = this.k;
    const set = (el, name, v) => { const s = String(v); if (el.getAttribute(name) !== s) el.setAttribute(name, s); };
    set(k.shadow, "d", d.shadow); set(k.shadow, "opacity", this.move ? d.shadowOp : 0);
    if (d.whole) set(k.whole, "transform", d.whole); else k.whole.removeAttribute("transform");
    set(k.limbsHalo, "d", d.limbs); set(k.limbs, "d", d.limbs);
    ["page", "flap", "eyes", "shut", "glints", "brows", "peekDots", "peekShut", "shadeLine", "lenses", "grin", "smile", "hat", "pom", "armsFront", "dots", "thumbs"].forEach((n) => set(k[n], "d", d[n]));
    set(k.brim, "d", d.brim); set(k.brim2, "d", d.brim);
    set(k.eyesG, "opacity", d.eyesOp); set(k.peekG, "opacity", d.peekOp);
    if (d.shadesTurn) set(k.shadesG, "transform", d.shadesTurn); else k.shadesG.removeAttribute("transform");
  }
}
if (!customElements.get("d-chip")) customElements.define("d-chip", DChip);
})();
