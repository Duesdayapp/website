// duesdayapp.com: everything that moves on the page, and the waitlist. Plain JavaScript, no libraries.
(() => {
"use strict";
window.duesdaySite = true; // tells the page's first script that this file arrived

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
// Reduce Motion (or site.js arriving after the page gave up waiting): everything shows where it ends up.
let still = !!(motionQuery && motionQuery.matches) || !document.documentElement.classList.contains("js");
const timers = new Set();
const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };

// ---------- The opening: two small lines type out, then the big words land one at a time ----------

const OPEN = ["your notes app doesn't know when your midterm is.", "your calendar has never seen your notes.", "we figured one app would do."];
const GAP = 5; // a short breath between sentences, in letters
const LETTER = 17, FIRST_WORD = 200, WORD = 130; // milliseconds
const STARTS = OPEN.map((x, i) => OPEN.slice(0, i).reduce((n, y) => n + y.length + GAP, 0));
const TYPED = STARTS[1] + OPEN[1].length;

const hdr = $("#hdr"), top = $("#top"), heroCta = $(".herocta");
const typedLines = $$("#top .typed").map((el) => ({ done: $(".tdone", el), caret: $(".tcaret", el), rest: $(".trest", el) }));
const words = $$("#l3 [data-w]");
let typed = 0, landed = 0;

function drawLines() {
  typedLines.forEach((line, i) => {
    const x = OPEN[i], n = Math.max(0, Math.min(x.length, typed - STARTS[i]));
    if (line.done.textContent.length !== n) { line.done.textContent = x.slice(0, n); line.rest.textContent = x.slice(n); }
    const on = !still && typed < TYPED && typed >= STARTS[i] && (i === 1 || typed < STARTS[1]);
    line.caret.style.display = on ? "inline" : "none";
  });
}
function drawWords() {
  words.forEach((w, i) => { w.classList.toggle("in", i < landed); w.classList.toggle("bam", i < landed && !still); });
  heroCta.classList.toggle("on", landed >= words.length);
}

// Typed by the clock, not by counting ticks, so a tab opened in the background catches up when it's looked at.
function playOpening() {
  const start = performance.now();
  const typeEnd = (TYPED + 1) * LETTER; // the draft's last tick sees the lines done, then waits for the first word
  const tick = (now) => {
    if (still) return;
    const t = now - start;
    const nextTyped = Math.min(TYPED, Math.floor(t / LETTER));
    if (nextTyped !== typed) { typed = nextTyped; drawLines(); }
    const nextLanded = t < typeEnd + FIRST_WORD ? 0 : Math.min(words.length, 1 + Math.floor((t - typeEnd - FIRST_WORD) / WORD));
    if (nextLanded !== landed) {
      landed = nextLanded; drawWords();
      if (landed >= words.length) { showHeader(); perch(); return; }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ---------- The top bar: fades in once the last big word lands ----------
// Scrolling past the opening, pointing at the top or pressing Tab shows it sooner, so nobody is left without it.

let hdrOn = false;
function showHeader(now) {
  if (hdrOn) return;
  hdrOn = true;
  if (now) hdr.classList.add("now");
  hdr.classList.add("on");
}
document.addEventListener("mousemove", (e) => { if (!hdrOn && e.clientY < 72) showHeader(); }, { passive: true });
document.addEventListener("keydown", (e) => { if (e.key === "Tab") showHeader(true); });
hdr.addEventListener("focusin", () => showHeader(true));

// ---------- Chip on the headline ----------
// Once the last word lands he pops up from behind the first line, walks along the top of its letters, and
// sits on its last letter with his legs over the edge. Small, about a letter tall.

const l3 = $("#l3"), base = $("#l3base"), perchEl = $("#perch"), perchChip = $("#perchChip");
let act = 0, geo = { x0: 0, x1: 0, top: 0, s: 140 }, capH = 0;

function measure() {
  if (!l3.getBoundingClientRect().width) return;
  const r = l3.getBoundingClientRect(), fs = parseFloat(getComputedStyle(l3).fontSize) || 100;
  const boxes = words.map((w) => w.getBoundingClientRect());
  const first = boxes.filter((w) => Math.abs(w.top - boxes[0].top) < fs * 0.3), last = first[first.length - 1];
  if (!capH) { const cx = document.createElement("canvas").getContext("2d"), cs = getComputedStyle(l3); cx.font = cs.fontWeight + " 200px " + cs.fontFamily; capH = (cx.measureText("E").actualBoundingBoxAscent || 146) / 200; }
  const cap = capH || 0.7, s = Math.round(Math.max(44, Math.min(fs * 0.9, 180)));
  const x1 = last.right - fs * 0.3 - 0.471 * s - r.left;
  geo = {
    top: Math.round(base.getBoundingClientRect().bottom - cap * fs - 0.96 * s - r.top),
    x1: Math.round(x1), x0: Math.round(Math.max(first[0].left - r.left - 0.25 * s, x1 - 5.3 * s)), s,
  };
  drawPerch();
}
function drawPerch() {
  perchEl.style.top = geo.top + "px";
  perchEl.style.left = (act >= 2 ? geo.x1 : geo.x0) + "px";
  perchEl.style.width = perchEl.style.height = geo.s + "px";
  if (perchChip.getAttribute("size") !== String(geo.s)) perchChip.setAttribute("size", geo.s);
  perchEl.classList.toggle("walking", act === 2 && !still);
  perchEl.classList.toggle("low", act < 2);
  perchEl.classList.toggle("awake", act > 0);
  perchEl.classList.toggle("sat", act >= 3);
  perchEl.style.fontSize = Math.max(15, Math.round(geo.s * 0.2)) + "px";
  const pose = act === 2 ? "walk" : act >= 3 ? "sit" : "stand";
  if (perchChip.getAttribute("pose") !== pose) perchChip.setAttribute("pose", pose);
}
function perch() {
  measure();
  const step = (next, ms) => later(() => { act = next; measure(); if (next === 1) step(2, 420); else if (next === 2) step(3, 2450); }, ms);
  step(1, 350);
}
window.addEventListener("resize", measure);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

// ---------- Two parts of the page play by themselves: the iPad tour, and Day to day ----------
// One clock each. It only runs while its picture is on screen, the browser tab is showing and nobody pressed
// pause, so it carries on exactly where it stopped. A click jumps to a step and leaves it up for LOOK, then
// it carries on from there. Everything a step plays (its cues) runs off the same clock, so nothing doubles up.

const LOOK = 8000;
function player({ watch, button, name, length, ready, draw, next, fill }) {
  let t = 0, hold = 0, paused = false, seen = false, frame = 0, last = 0, stale = false, cues = [];
  const running = () => !still && !paused && seen && !document.hidden;
  const long = () => Math.max(hold, length());
  // The step comes in fresh: playing, or already where it ends up (Reduce Motion, or paused).
  function show() {
    t = 0; cues = []; stale = paused;
    draw(!still && !paused);
    cues.sort((a, b) => a.ms - b.ms);
    fill(still ? 1 : 0); wake();
  }
  function tick(now) {
    frame = 0;
    if (!running()) return;
    if (ready()) t += Math.min(500, now - last); // a picture still loading doesn't use up its step
    last = now;
    while (cues.length && cues[0].ms <= t) cues.shift().fn();
    if (t >= long()) { hold = 0; next(); show(); return; }
    fill(t / long()); wake();
  }
  function wake() {
    if (frame || !running()) return;
    if (!t) last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function rest() { cancelAnimationFrame(frame); frame = 0; last = performance.now(); }
  function look() { rest(); wake(); }
  function drawButton() {
    button.hidden = still;
    button.classList.toggle("paused", paused);
    button.setAttribute("aria-label", (paused ? "Play " : "Pause ") + name);
  }
  button.addEventListener("click", () => {
    paused = !paused; drawButton(); rest();
    if (!paused && stale) show(); else wake();
  });
  document.addEventListener("visibilitychange", look);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => { seen = es[es.length - 1].intersectionRatio >= 0.4; look(); }, { threshold: [0, 0.4, 0.8] }).observe(watch);
  } else seen = true;
  drawButton();
  return {
    cue: (ms, fn) => cues.push({ ms, fn }),
    jump() { rest(); hold = LOOK; show(); }, // somebody clicked
    still() { rest(); drawButton(); show(); },
    start: show,
  };
}

// ---------- The iPad tour: six views, one after the other, round and round ----------

// Real screens from the app (img/<name>.webp, with a smaller one for phones). w and h are the sizes the spots
// below are measured in: the iPad's screens in 1269 x 952, the week with Ask Chip in 1200 x 900.
const small = !!(window.matchMedia && window.matchMedia("(max-width:860px)").matches);
const src = (name) => "img/" + name + (small ? "-m" : "") + ".webp";
const ipad = (name, alt) => ({ src: src(name), w: 1269, h: 952, alt });
const PIC = {
  home: ipad("home", "Duesday's Home on an iPad: Marketing is on now and its note is ready, with what's due this week, today and the next exams"),
  practice: ipad("practice", "Tests and flashcards: the next step is a review of 20 Marketing cards, because they're due today and the ones you miss come back sooner"),
  week: ipad("week", "A week in Duesday: class times, the hours before 8 AM blocked off, and study sessions in each class's colour"),
  notebook: ipad("notebook", "The Notes page showing every Marketing note as a small page"),
  note: ipad("note", "A typed Marketing note on grid paper, with the Apple Pencil's pens along the bottom"),
  split: ipad("split", "Two sides at once: a Marketing note on the left, the class's slides on the right"),
  card: ipad("card", "A Marketing flashcard: Geographic segmentation"),
  cardBack: ipad("card-back", "The same card turned over: Segmenting customers by where they live"),
  question: ipad("question", "A practice question from the Distribution note: Two stores at the same level argue over territory. This is:"),
  chipMenu: ipad("chip-menu", "Chip's menu over the note: Make a test, Make a quiz, Make flashcards or Organize my notes"),
  makeQuiz: ipad("make-quiz", "A quick quiz, from your notes: 5 multiple choice questions, with Make my quiz"),
  howSure: ipad("how-sure", "The question answered with Horizontal conflict, then How sure were you? Low, Medium or High"),
  results: ipad("results", "A practice test's results: each question marked right or missed"),
  stats: ipad("stats", "Analytics for a Marketing midterm: a 90% practice score, progress over time, each unit, the strongest and weakest, and what Chip suggests"),
  quizMe: ipad("quiz-me", "5 questions on Weeks 11 to 12: Distribution, about 2 minutes, with Start"),
  grades: ipad("grades", "My grades: five classes, each with its mark so far against its goal"),
  need: ipad("need", "What do I need? To finish Psychology at an A, about 76% on everything else, then each test with its own slider"),
  transcript: ipad("transcript", "Add transcript: choose a PDF or pictures and Duesday fills in the classes you've already taken"),
  gpa: ipad("gpa", "GPA: 3.46 this term and 3.46 overall, with each class's letter and points"),
  askBefore: { src: src("ask-before"), w: 1200, h: 900, alt: "The week, with a message for Chip: move Study Marketing to 7 PM on December 30" },
  askAfter: { src: src("ask-after"), w: 1200, h: 900, alt: "Chip's answer: Done. Study Marketing is now Wednesday, 7:00 to 8:00 PM, with Undo" },
};
// The six views. A step is one picture, where to look on it (x, y, zoom; as fractions of the picture), its
// caption, and how long it stays when it needs more than STEP (the ones that move). extra: pictures only its
// scene shows, and where to look on them.
const STEP = 4000;
const PAGE = [0.6, 0.4, 1.167]; // a page without the sidebar, from the top
const SHOW = [
  { key: "home", beats: [
    { p: "home", cap: "Monday morning: your next class, and its note is ready." },
    { p: "practice", f: PAGE, cap: "A quiet afternoon: a quick review of the cards you missed." },
    { p: "home", f: [0.6, 0.8, 1.167], cap: "How your week is going sits right under it." } ] },
  { key: "week", beats: [
    { p: "week", cap: "Classes and the times you can't study go on first." },
    { p: "week", f: [0.478, 0.6, 1.787], cap: "Study sessions fit around them, in each class's colour." },
    { p: "week", f: [0.702, 0.6, 1.787], cap: "More before a test, and more to reach your grade goals." } ] },
  { key: "notes", scene: notesScene, extra: { cardBack: [0.5, 0.54, 1.6] }, beats: [
    { p: "notebook", cap: "Every class keeps its own notebook." },
    { p: "note", cap: "Type it, or write it with Apple Pencil." },
    { p: "split", cap: "Your slides on one side, your notes on the other." },
    { p: "card", f: [0.5, 0.54, 1.6], ms: 5200, cap: "Duesday turns the same note into flashcards." },
    { p: "question", f: [0.5, 0.519, 1.6], cap: "And into practice questions." } ] },
  { key: "tutor", scene: tutorScene, extra: { chipMenu: [0.27, 0.25, 1.6], makeQuiz: PAGE, question: [0.5, 0.565, 1.6], howSure: [0.5, 0.519, 1.6] }, beats: [
    { p: "note", f: [0.27, 0.25, 1.6], ms: 9600, cap: "A quick quiz from your course. Say how sure you were." },
    { p: "results", f: [0.715, 0.489, 1.78], cap: "What you got right, and what you missed." },
    { p: "stats", f: [0.692, 0.43, 1.62], cap: "Your progress over time, unit by unit." },
    { p: "stats", f: PAGE, ms: 5200, cap: "Strongest and weakest topics, and what to do next." },
    { p: "quizMe", f: [0.5, 0.539, 1.7], cap: "Then a round on just the weak spot." } ] },
  { key: "grades", beats: [
    { p: "grades", f: PAGE, cap: "Every class against the grade you're aiming for." },
    { p: "need", f: PAGE, cap: "Pick a goal for a class." },
    { p: "need", f: [0.365, 0.337, 2.35], cap: "About what you need on what's left." },
    { p: "need", f: [0.784, 0.341, 2.36], cap: "Test by test. Drag one and the rest move." },
    { p: "transcript", f: [0.5, 0.5, 1.45], cap: "Add your transcript, and your past classes come in too." },
    { p: "gpa", f: [0.5, 0.5, 1.45], cap: "Your GPA this term, and across your whole degree." } ] },
  { key: "ask", scene: askScene, extra: { askAfter: null }, beats: [
    { p: "askBefore", ms: 4400, cap: "Ask the way you'd text a friend." },
    { p: "askBefore", ms: 4000, cap: "Chip moves the session straight away." },
    { p: "askBefore", ms: 5000, cap: "He says where it went, and leaves an Undo." } ] },
];
function zoom(f) {
  if (!f) return "none";
  const s = f[2], at = (v) => Math.max(0, Math.min(1 - 1 / s, v - 0.5 / s));
  return "scale(" + s + ") translate(" + (-100 * at(f[0])).toFixed(2) + "%," + (-100 * at(f[1])).toFixed(2) + "%)";
}
const pct = (v) => (100 * v).toFixed(3) + "%";

// ---------- Scenes: tour steps that play like a short screen recording ----------
// Real screens, one after the other, with a finger's tap where it lands. Spots are in the picture's own
// w and h. A scene is told which step is showing and whether to play it; told not to (Reduce Motion, or
// paused), it shows where the step ends up.

function make(tag, css, html) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; return e; }
const spot = (pic, x, y, w, h) => "position:absolute;left:" + pct(x / pic.w) + ";top:" + pct(y / pic.h) + ";width:" + pct(w / pic.w) + ";height:" + pct(h / pic.h);
// A length on the picture, as a length on the iPad's screen.
const cq = (pic, n) => (n / pic.w * 100).toFixed(3) + "cqw";
// A piece cut out of a picture, so it can move by itself.
const cutout = (pic, x, y, w, h) => ";background:url(" + pic.src + ") " + pct(x / (pic.w - w)) + " " + pct(y / (pic.h - h)) + " / " + pct(pic.w / w) + " " + pct(pic.h / h) + " no-repeat";
const piece = (pic, x, y, w, h) => make("div", spot(pic, x, y, w, h) + cutout(pic, x, y, w, h));
// A finger's tap: a soft ring that grows and fades where it lands.
function tapAt(layer, x, y, r) {
  const t = make("i", spot(layer.pic, x - r, y - r, 2 * r, 2 * r) + ";border-radius:50%;background:rgb(var(--fern-rgb) / .34);pointer-events:none;z-index:9");
  t.className = "tap"; t.addEventListener("animationend", () => t.remove()); layer.frame.append(t);
}
// Puts something where it ends up with no animation (a jump between steps).
function snap(els, fn) { els.forEach((e) => { e.style.transition = "none"; }); fn(); els.forEach((e) => { void e.offsetWidth; e.style.transition = ""; }); }
// Chip himself over the one in the picture, exactly his size, so he can wave.
function liveChip(layer, x, y, size, ground) {
  const pad = size * 0.08;
  const cover = make("div", spot(layer.pic, x - pad, y - pad, size + 2 * pad, size + 2 * pad) + ";display:flex;align-items:center;justify-content:center;background:" + ground);
  cover.hidden = true; layer.frame.append(cover);
  return (on, pose) => {
    cover.replaceChildren(); cover.hidden = !on;
    if (!on) return;
    const chip = document.createElement("d-chip");
    chip.setAttribute("pose", pose); chip.setAttribute("ink", "var(--fern)"); chip.setAttribute("size", Math.max(12, Math.round(screen.clientWidth * size / layer.pic.w)));
    cover.append(chip);
  };
}

// Notes: the flashcard turns over.
function notesScene(L) {
  return (step, play) => {
    if (step !== 3 || !play) return;
    tour.cue(2100, () => tapAt(L.card, 634, 701, 24));
    tour.cue(2400, () => bring("cardBack"));
  };
}

// Personal tutor: from a note, Chip's menu makes a quiz, a question is answered and rated, and later Chip
// suggests what to do next on the exam's page.
function tutorScene(L) {
  const glow = make("div", spot(PIC.stats, 203, 298, 276, 251) + ";border-radius:" + cq(PIC.stats, 14) + ";box-shadow:0 0 0 " + cq(PIC.stats, 3) + " var(--sage);opacity:0;transition:opacity .4s ease;pointer-events:none");
  L.stats.frame.append(glow);
  const wave = liveChip(L.stats, 222, 316.5, 30, "var(--app-panel)");
  return (step, play) => {
    glow.style.opacity = 0; wave(false);
    if (step === 0) {
      if (!play) { bring("howSure"); return; }
      tour.cue(900, () => tapAt(L.note, 343, 98, 18));
      tour.cue(1250, () => bring("chipMenu"));
      tour.cue(2500, () => tapAt(L.chipMenu, 343, 270, 20));
      tour.cue(2850, () => bring("makeQuiz"));
      tour.cue(4200, () => tapAt(L.makeQuiz, 1180, 120, 26));
      tour.cue(4550, () => bring("question"));
      tour.cue(6200, () => tapAt(L.question, 634, 641, 22));
      tour.cue(6450, () => bring("howSure"));
      tour.cue(8000, () => tapAt(L.howSure, 922, 679, 20));
    } else if (step === 3) {
      if (!play) { glow.style.opacity = 1; return; }
      tour.cue(700, () => { glow.style.opacity = 1; wave(true, "hello"); });
      tour.cue(4100, () => tapAt(L.stats, 277, 470, 24));
    }
  };
}

// Ask Duesday: the message is typed, Chip lifts Wednesday's Marketing session and carries it down to 7 PM,
// then the week makes room for his answer with Undo.
function askScene(L) {
  const before = PIC.askBefore, after = PIC.askAfter, frame = L.askBefore.frame;
  const ASK = "Move Study Marketing to 7 PM on December 30";
  // The hours, cut out so they can make room for the answer (the app shrinks the week the same way), over a plain page.
  const HOURS = [16, 140, 1169, 676], FROM = [387, 571.2, 154, 39], TO = 684, SIX = 150.3, SHRINK = 0.8424;
  const ground = make("div", spot(before, 0, 140, 1200, 690) + ";background:var(--app-page)");
  const hours = piece(before, ...HOURS);
  hours.style.transformOrigin = "50% " + pct((SIX - HOURS[1]) / HOURS[3]);
  const inHours = "position:absolute;left:" + pct((FROM[0] - HOURS[0]) / HOURS[2]) + ";top:" + pct((FROM[1] - HOURS[1]) / HOURS[3]) + ";width:" + pct(FROM[2] / HOURS[2]) + ";height:" + pct(FROM[3] / HOURS[3]);
  const old = make("div", inHours + ";box-sizing:border-box;border:" + cq(before, 1.5) + " dashed var(--quiet);border-radius:" + cq(before, 5) + ";background:var(--app-panel);opacity:0;display:flex;align-items:flex-start;padding:" + cq(before, 4) + " " + cq(before, 7) + ";font:600 " + cq(before, 11) + "/1.2 var(--font);color:var(--quiet);white-space:nowrap", "<s>Study Marketing</s>");
  const mover = make("div", inHours + ";border-radius:" + cq(before, 5) + cutout(before, ...FROM) + ";z-index:2");
  // Its new time, cut from the after picture, shows once it lands.
  const newTime = make("div", "position:absolute;left:" + pct(5 / FROM[2]) + ";top:" + pct(15.5 / FROM[3]) + ";width:" + pct(113 / FROM[2]) + ";height:" + pct(12.5 / FROM[3]) + ";opacity:0" + cutout(after, 392, 616, 113, 12.5));
  mover.append(newTime); hours.append(old, mover);
  // The message, typed into the bar over its placeholder, with a caret.
  const bar = make("div", spot(before, 214, 839, 776, 34) + ";display:flex;align-items:center;padding-left:" + cq(before, 5) + ";box-sizing:border-box;background:var(--app-panel);font:400 " + cq(before, 15.6) + "/1 var(--font);color:var(--text);white-space:nowrap;overflow:hidden");
  const typedText = make("span"), caret = make("i", "display:inline-block;width:" + cq(before, 1.5) + ";height:1.15em;background:var(--text);margin-left:" + cq(before, 1));
  caret.className = "caret"; bar.append(typedText, caret);
  // His answer rises from the bar, cut from the after picture; then the after picture takes over.
  const card = piece(after, 150, 722, 900, 109);
  frame.append(ground, hours, card, bar);
  [hours, old, mover, newTime, card].forEach((e, i) => e.classList.add("ask" + i));
  const wave = liveChip(L.askAfter, 177, 746.5, 28.5, "var(--app-panel)");
  const all = [hours, old, mover, newTime, card];
  const DOWN = "translateY(" + pct((TO - FROM[1]) / FROM[3]) + ")", LIFT = " translateY(-6%) scale(1.05)";
  const RING = "0 0 0 " + cq(before, 1.6) + " var(--app-panel),0 0 0 " + cq(before, 3.4) + " var(--fern-deep)";
  const FLOAT = "0 " + cq(before, 7) + " " + cq(before, 16) + " rgb(var(--shade) / .3)";
  const typed = (n) => { typedText.textContent = ASK.slice(0, n); bar.style.opacity = n < 0 ? 0 : 1; };
  const moved = (on) => { mover.style.transform = on ? DOWN : "none"; mover.style.boxShadow = on ? RING : "none"; old.style.opacity = newTime.style.opacity = on ? 1 : 0; };
  const answered = (on) => { hours.style.transform = on ? "scaleY(" + SHRINK + ")" : "none"; card.style.opacity = on ? 1 : 0; card.style.transform = on ? "none" : "translateY(40%)"; };
  return (step, play) => {
    wave(false);
    snap(all, () => { moved(step === 2 || (step === 1 && !play)); answered(false); });
    if (step === 0) {
      if (!play) { typed(ASK.length); return; }
      typed(0);
      for (let i = 1; i <= ASK.length; i++) tour.cue(500 + i * 50, () => typed(i));
    } else if (step === 1) {
      if (!play) { typed(-1); return; }
      typed(ASK.length);
      tour.cue(200, () => tapAt(L.askBefore, 1016, 856, 20));
      tour.cue(500, () => typed(-1));
      tour.cue(800, () => { mover.style.transform = LIFT; mover.style.boxShadow = FLOAT; old.style.opacity = 1; });
      tour.cue(1200, () => { mover.style.transform = DOWN + LIFT; });
      tour.cue(2250, () => moved(true));
    } else {
      typed(-1);
      if (!play) { bring("askAfter"); return; }
      tour.cue(350, () => answered(true));
      tour.cue(1000, () => bring("askAfter"));
      tour.cue(1500, () => wave(true, "hello"));
    }
  };
}

const tabButtons = $$("#tabs .tab"), viewTexts = $$("[data-view]"), barsBox = $("#bars");
const screen = $("#screen"), countEl = $("#count"), beatCap = $("#beatCap");
let tab = 0, beat = 0, layers = [], scene = null, shown = "";

// Every view's words, steps and captions sit in the same spot, with only the current ones showing. The spot is
// as tall as the longest of them, so the page never moves when the words change.
const showOnly = (els, on) => els.forEach((el, i) => el.classList.toggle("on", i === on));
const beatLists = SHOW.map((view, v) => {
  const list = make("div"); list.className = "beatlist";
  list.append(...view.beats.map((b, i) => {
    const btn = make("button"); btn.type = "button"; btn.className = "btn beat";
    btn.append(make("i"), Object.assign(make("span"), { textContent: b.cap }));
    btn.addEventListener("click", () => { tab = v; beat = i; tour.jump(); });
    return btn;
  }));
  return list;
});
const captions = SHOW.map((view) => view.beats.map((b) => Object.assign(make("span"), { textContent: b.cap })));
$$(".beatlist").forEach((el) => el.remove()); viewTexts.forEach((el, i) => el.append(beatLists[i])); beatCap.replaceChildren(...captions.flat());

// One of the view's pictures comes to the front, looking where it's told.
function bring(name, f) {
  layers.forEach((l) => {
    const on = l.name === name;
    l.stage.setAttribute("aria-hidden", String(!on)); l.stage.style.opacity = on ? 1 : 0;
    if (on) l.stage.style.transform = f === undefined ? l.stage.style.transform : zoom(f);
  });
}
// A new view: its pictures come in fresh (they slide in).
function drawView() {
  const view = SHOW[tab];
  shown = view.key;
  showOnly(viewTexts, tab);
  tabButtons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === tab)));
  countEl.textContent = (tab + 1) + " of " + SHOW.length;
  barsBox.replaceChildren(...view.beats.map(() => { const bar = make("i"); bar.className = "bar"; bar.append(make("b")); return bar; }));
  const turn = make("div", "position:absolute;inset:0"); turn.className = "turn";
  layers = [...new Set([...view.beats.map((b) => b.p), ...Object.keys(view.extra || {})])].map((name) => {
    const pic = PIC[name], stage = make("div", "position:absolute;inset:0;transform-origin:0 0"), frame = make("div", "position:absolute;inset:0");
    stage.className = "lay";
    const img = make("img", "width:100%;height:100%;display:block"); img.src = pic.src; img.alt = pic.alt;
    const first = view.beats.find((b) => b.p === name);
    stage.style.transform = zoom(first ? first.f : view.extra[name]); stage.style.opacity = 0;
    frame.append(img); stage.append(frame); turn.append(stage);
    return { name, pic, stage, frame, img };
  });
  screen.replaceChildren(turn);
  scene = view.scene ? view.scene(Object.fromEntries(layers.map((l) => [l.name, l]))) : null;
}
// A new step: the picture fades or zooms to where to look, and its little scene starts.
function drawBeat(play) {
  const view = SHOW[tab], now = view.beats[beat];
  if (shown !== view.key) drawView();
  bring(now.p, now.f || null);
  if (scene) scene(beat, play);
  $$(".beat", beatLists[tab]).forEach((b, i) => b.setAttribute("aria-pressed", String(i === beat)));
  $$(".bar", barsBox).forEach((b, i) => { b.classList.toggle("on", i === beat); b.classList.toggle("past", i < beat); });
  showOnly(captions.flat(), captions.slice(0, tab).flat().length + beat);
}
const tour = player({
  watch: screen, button: $("#tourPause"), name: "the tour", draw: drawBeat,
  length: () => SHOW[tab].beats[beat].ms || STEP,
  ready: () => layers.every((l) => l.img.complete),
  next() {
    const kept = viewTexts[tab].contains(document.activeElement);
    if (beat + 1 < SHOW[tab].beats.length) beat++;
    else { beat = 0; tab = (tab + 1) % SHOW.length; if (kept) tabButtons[tab].focus({ preventScroll: true }); } // its step is about to go
  },
  fill: (part) => { const b = $(".bar.on b", barsBox); if (b) b.style.transform = "scaleX(" + part + ")"; },
});
tabButtons.forEach((b, i) => b.addEventListener("click", () => { tab = i; beat = 0; tour.jump(); }));

// ---------- Day to day: three moments of Home, one after the other ----------

const HOMES = [
  { img: "img/day-class.webp", alt: "Home during a class: Marketing is on now, with Continue my Marketing note", note: "because Macroeconomics just ended" },
  { img: "img/day-session.webp", alt: "Home at study time: Study Macroeconomics, with Start prep session", note: "right when your plan said it would be" },
  { img: "img/day-cards.webp", alt: "Tests and flashcards: 20 Marketing cards are due for a quick review", note: "because cards you missed are due" },
];
const homeRows = $$("#homes .homerow"), homeImg = $("#homeImg"), homeNote = $("#homeNote");
const homeNotes = HOMES.map((h) => Object.assign(make("span"), { textContent: h.note }));
homeNote.replaceChildren(...homeNotes);
let home = 0;
const day = player({
  watch: homeImg, button: $("#dayPause"), name: "Day to day",
  length: () => STEP, ready: () => homeImg.complete, next() { home = (home + 1) % HOMES.length; },
  draw() {
    const h = HOMES[home];
    homeRows.forEach((b, i) => b.setAttribute("aria-pressed", String(i === home)));
    if (!homeImg.src.endsWith(h.img)) {
      homeImg.src = h.img; homeImg.alt = h.alt;
      homeImg.classList.remove("rise"); void homeImg.offsetWidth; homeImg.classList.add("rise");
    }
    showOnly(homeNotes, home);
  },
  fill() {},
});
homeRows.forEach((b, i) => b.addEventListener("click", () => { home = i; day.jump(); }));

// The other steps' pictures load quietly once the page has, so a new step never opens blank.
window.addEventListener("load", () => later(() => [...Object.values(PIC).map((p) => p.src), ...HOMES.map((h) => h.img)].forEach((x) => { new Image().src = x; }), 1500));

// ---------- Things that start once their part of the page is on screen ----------

const BLOCKS = { nudge: ["Your academic conscience, ", "with notifications."], sync: ["It all syncs. ", "And works offline."] };
// As in the draft, each line's typed part is the line's own text, with the rest kept (unseen) so nothing moves.
const blockLine = (el) => ({ done: el.insertBefore(document.createTextNode(""), el.firstChild), caret: $(".tcaret", el), rest: $(".trest", el) });
const blockLines = { nudge: $$("#nudgeH .typed").map(blockLine), sync: $$("#syncH .typed").map(blockLine) };
const blockAt = { nudge: 0, sync: 0 };
function drawBlock(key) {
  const [a, b] = BLOCKS[key], n = blockAt[key], m = Math.max(0, n - a.length), [la, lb] = blockLines[key];
  const on = n > 0 && n < a.length + b.length && !still;
  la.done.data = a.slice(0, n); la.rest.textContent = a.slice(n);
  lb.done.data = b.slice(0, m); lb.rest.textContent = b.slice(m);
  la.caret.style.display = on && n <= a.length ? "" : "none";
  lb.caret.style.display = on && n > a.length ? "" : "none";
}
// The two block-capital headings type themselves out, 42 ms a letter.
function typeBlock(key) {
  const total = BLOCKS[key][0].length + BLOCKS[key][1].length;
  if (still) { blockAt[key] = total; drawBlock(key); return; }
  const start = performance.now();
  const tick = (now) => {
    const n = Math.min(total, 1 + Math.floor((now - start) / 42));
    if (n !== blockAt[key]) { blockAt[key] = n; drawBlock(key); }
    if (n < total && !still) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const started = new Set();
const once = (key, fn) => { if (!started.has(key)) { started.add(key); fn(); } };
const steps = $("#steps"), hoppers = $$(".hopper"), hop3Chip = $("#hop3Chip");
let hop = 0;
function drawHop() {
  hoppers.forEach((h, i) => {
    const on = i < 2 ? hop === i + 1 : hop >= 3;
    if (on && !h.classList.contains("on") && !still) { const c = $("d-chip", h); if (c && c.play && i < 2) c.play("hopWave"); }
    h.classList.toggle("on", on);
  });
  const pose = hop >= 4 ? "twoThumbs" : "hopWave";
  if (hop3Chip.getAttribute("pose") !== pose) hop3Chip.setAttribute("pose", pose);
  else if (hop === 3 && !still && hop3Chip.play) hop3Chip.play("hopWave");
}
const notes = $$("#phone .note");
let notesIn = 0;
const drawNotes = () => notes.forEach((n, i) => n.classList.toggle("in", i < notesIn));
const officeWords = $$("#officeH [data-o]");
let officeIn = 0;
const drawOffice = () => officeWords.forEach((w, i) => { const on = i < officeIn; w.classList.toggle("hid", !on); w.classList.toggle("bam", on && !still); });
const devs = $$("[data-dev]");
const showDevices = () => devs.forEach((d, i) => { d.classList.add("shown"); if (!still) d.classList.add("drop" + (i + 1)); });

function check() {
  const H = window.innerHeight || 800;
  const seen = (el, part) => { const r = el.getBoundingClientRect(); return r.top < H * part && r.bottom > 0; };
  if (!hdrOn && top.getBoundingClientRect().bottom < 90) showHeader();
  if (seen($("#nudgeH"), 0.82)) once("nudge", () => typeBlock("nudge"));
  if (seen($("#syncH"), 0.82)) once("sync", () => typeBlock("sync"));
  if (seen($("#impH"), 0.8)) once("imp", () => $$("#impH .reveal").forEach((el) => el.classList.add("in")));
  if (seen($("#imhH"), 0.8)) once("imh", () => $$("#imhH .reveal").forEach((el) => el.classList.add("in")));
  if (seen(steps, 0.55)) once("hop", () => {
    if (still) { hop = 4; drawHop(); return; }
    [400, 1700, 3000, 3900].forEach((ms, i) => later(() => { hop = i + 1; drawHop(); }, ms));
  });
  if (seen($("#phone"), 0.7)) once("notes", () => {
    if (still) { notesIn = 3; drawNotes(); return; }
    const step = () => { notesIn++; drawNotes(); if (notesIn < notes.length) later(step, 1500); };
    later(step, 500);
  });
  if (seen($("#officeH"), 0.6)) once("office", () => {
    if (still) { officeIn = 3; drawOffice(); return; }
    const step = () => { officeIn++; drawOffice(); if (officeIn < officeWords.length) later(step, 300); };
    later(step, 300);
  });
  if (seen($("#devs"), 0.85)) once("devs", showDevices);
}
let checkQueued = false;
const queueCheck = () => { if (checkQueued) return; checkQueued = true; requestAnimationFrame(() => { checkQueued = false; check(); }); };
window.addEventListener("scroll", queueCheck, { passive: true });
window.addEventListener("resize", queueCheck);

// ---------- Reduce Motion: everything where it ends up, nothing cycling by itself ----------

function goStill() {
  still = true;
  timers.forEach(clearTimeout); timers.clear();
  tour.still(); day.still();
  typed = TYPED; landed = words.length; drawLines(); drawWords();
  showHeader(true);
  act = 3; measure();
  ["nudge", "sync"].forEach((k) => { started.add(k); blockAt[k] = BLOCKS[k][0].length + BLOCKS[k][1].length; drawBlock(k); });
  ["imp", "imh", "hop", "notes", "office", "devs"].forEach((k) => started.add(k));
  $$("#impH .reveal, #imhH .reveal").forEach((el) => el.classList.add("in"));
  hop = 4; drawHop();
  notesIn = notes.length; drawNotes();
  officeIn = officeWords.length; drawOffice();
  devs.forEach((d) => { d.classList.add("shown"); d.classList.remove("drop1", "drop2", "drop3"); });
}
if (motionQuery && motionQuery.addEventListener) motionQuery.addEventListener("change", () => { if (motionQuery.matches) goStill(); });

if (still) goStill();
else {
  playOpening();
  tour.start(); day.start();
}
measure();
check();

// For checking the page against the draft: jumps every animation to where it ends up.
window.duesdaySite = { finish: goStill };

// ---------- The waitlist ----------
// Sign-ups go through Supabase's join_waitlist(). The publishable key is meant to be public (the app ships it
// too). The waitlist table itself is locked down: this key can only call join_waitlist() and waitlist_count(),
// never read anyone's email.

const SUPABASE_URL = "https://nrvyxyjekigwraiduhjp.supabase.co";
const SUPABASE_KEY = "sb_publishable_efKgk345xrfdde1EVN__qA_qzRUK3vx";
const SITE_URL = "https://duesdayapp.com/";
const SAVED_EMAIL = "duesday-waitlist-email";
// The "312 students are on the list" line only shows above this many (no tiny numbers, no made-up ones).
const COUNT_SHOWS_ABOVE = 100;

// Where the visitor came from: ?invite=<code> from a friend, ?utm_source=tiktok from a post.
const params = new URLSearchParams(location.search);
const inviteCode = (params.get("invite") || "").trim().toLowerCase();
const invited = /^[0-9a-f]{8}$/.test(inviteCode);
const source = (params.get("utm_source") || "").trim().toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 40);

const form = $("form.join"), email = form.email, submit = $("button[type=submit]", form);
const errorBox = $(".form-error"), done = $("#done");
if (invited) $(".invited").hidden = false;

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (form.website.value) return; // the hidden box only bots fill in
  const address = email.value.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address)) return fail("That email doesn't look quite right.", true);
  await join(address, true);
});
email.addEventListener("input", () => email.removeAttribute("aria-invalid"));

async function join(address, fromForm) {
  if (fromForm) setBusy(true);
  try {
    const result = await callSupabase("join_waitlist", {
      email: address, school: null, invited_by: invited ? inviteCode : null, source: source || null,
    });
    save(address);
    showDone(result[0], fromForm);
  } catch (error) {
    if (!fromForm) return; // a quiet look-up for someone coming back
    fail(error instanceof TypeError ? "Couldn't reach Duesday. Check your connection and try again." : error.message);
  } finally {
    if (fromForm) setBusy(false);
  }
}

async function callSupabase(name, body) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error((data && data.message) || "Something went wrong. Try again in a minute.");
  return data;
}

// The win: your spot, your invite link, and Chip waving you in.
function showDone({ spot, invite_code: code, total, already_joined: again }, fromForm) {
  form.hidden = true;
  errorBox.hidden = true;
  $(".invited").hidden = true;
  done.hidden = false;
  $("#done-title").textContent = again ? "Welcome back!" : "You're in!";
  $("#total").textContent = total > COUNT_SHOWS_ABOVE
    ? `${total.toLocaleString()} students are waiting for Duesday.`
    : "You're one of the first on the list.";
  const link = `${SITE_URL}?invite=${code}`;
  $("#link").value = link;
  const pitch = "Join me on the Duesday waitlist. It turns your syllabus into a study plan.";
  $("#text-it").href = `sms:?&body=${encodeURIComponent(`${pitch} ${link}`)}`;
  if (navigator.share) $("#share").hidden = false;
  countUp($("#spot"), spot);
  if (fromForm) {
    const chip = $("#closeChip");
    if (!again && chip && chip.play) chip.play("bothHands");
    $("#done-title").setAttribute("tabindex", "-1");
    $("#done-title").focus({ preventScroll: true });
  }
}

function fail(message, badEmail) {
  errorBox.textContent = message;
  errorBox.hidden = false;
  if (badEmail) { email.setAttribute("aria-invalid", "true"); email.focus(); }
  form.classList.remove("shake");
  void form.offsetWidth; // restart the shake
  form.classList.add("shake");
}

function setBusy(busy) {
  submit.disabled = busy;
  submit.textContent = busy ? "Joining…" : "Join the waitlist";
  if (busy) { errorBox.hidden = true; email.removeAttribute("aria-invalid"); }
}

function countUp(element, target) {
  if (still) { element.textContent = target.toLocaleString(); return; }
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min((now - start) / 700, 1);
    element.textContent = Math.max(1, Math.round(target * (1 - Math.pow(1 - progress, 3)))).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Copy and share the invite link.
const copyButton = $("#copy");
copyButton.addEventListener("click", async () => {
  const link = $("#link");
  try { await navigator.clipboard.writeText(link.value); } catch { link.select(); document.execCommand("copy"); }
  copyButton.textContent = "Copied!";
  later(() => (copyButton.textContent = "Copy"), 1800);
});
$("#share").addEventListener("click", () => {
  navigator.share({ title: "Duesday", text: "Join me on the Duesday waitlist. It turns your syllabus into a study plan.", url: $("#link").value }).catch(() => {});
});

// Coming back later shows your spot again (your email is saved only in this browser).
function save(address) { try { localStorage.setItem(SAVED_EMAIL, address); } catch {} }
try { const saved = localStorage.getItem(SAVED_EMAIL); if (saved) join(saved, false); } catch {}

// How many students are on the list: real, from the database, and only once it's a real crowd.
callSupabase("waitlist_count", {}).then((count) => {
  if (typeof count !== "number" || count <= COUNT_SHOWS_ABOVE) return;
  const line = $(".live-count");
  line.textContent = `${count.toLocaleString()} students are already on the list.`;
  line.hidden = false;
}).catch(() => {});

// Every "Join the waitlist" link lands on the email box, ready to type in.
$$('a[href="#close"]').forEach((a) => a.addEventListener("click", () => {
  if (!form.hidden) later(() => email.focus({ preventScroll: true }), still ? 0 : 650);
}));
})();

// ---------- Ask Duesday typing cards: a question types itself out when the card comes into view (Andre, Dec 17) ----------
(() => {
  const cards = document.querySelectorAll(".askcard");
  if (!cards.length) return;
  const calm = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  cards.forEach((card) => {
    const lines = card.dataset.lines.split("|");
    const out = card.querySelector(".askt");
    if (calm || !("IntersectionObserver" in window)) { out.textContent = lines[0]; card.classList.add("ready"); return; }
    let running = false, seen = false, line = 0;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    async function loop() {
      running = true;
      while (seen) {
        const text = lines[line % lines.length];
        card.classList.remove("ready", "sent");
        for (let i = 1; i <= text.length; i++) { out.textContent = text.slice(0, i); await wait(text[i - 1] === " " ? 55 : 34 + Math.random() * 30); }
        card.classList.add("ready"); await wait(900);
        card.classList.add("sent"); await wait(220); card.classList.remove("sent"); await wait(2200);
        for (let i = text.length; i >= 0; i -= 3) { out.textContent = text.slice(0, i); await wait(14); }
        out.textContent = ""; line++; await wait(500);
      }
      running = false;
    }
    new IntersectionObserver((es) => es.forEach((e) => { seen = e.isIntersecting; if (seen && !running) loop(); }), { threshold: 0.5 }).observe(card);
  });
})();

// ---------- Switching apps: the import on an iPhone ----------
// It starts by itself, without sound or buttons (Madeline, Dec 27), and plays only while it is on screen; its line lights up
// in time with it. Tapping the phone pauses it. With Reduce Motion it waits for that tap.
(() => {
  const video = document.getElementById("importVid");
  if (!video) return;
  const phone = video.parentElement, steps = [...document.querySelectorAll(".impsteps li")], watching = "IntersectionObserver" in window;
  let paused = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  let seen = !watching, blocked = false, file = null, picture = null, clock = 0;
  function light(time) {
    const now = steps.filter((li) => Number(li.dataset.at) <= time + 0.1).pop();
    steps.forEach((li) => li.classList.toggle("on", li === now));
  }
  function start() {
    video.play().then(() => { blocked = false; hidePicture(); }).catch((e) => {
      if (e.name === "NotAllowedError") { blocked = true; showPicture(); }
    });
  }
  // Safari won't start any video by itself in Low Power Mode, but it plays the same file as a picture.
  async function showPicture() {
    if (picture) return;
    const img = picture = new Image();
    try {
      file = file || await (await fetch(video.currentSrc || video.src)).blob();
      if (picture !== img) return;
      img.className = "impvid"; img.alt = "";
      img.src = URL.createObjectURL(file);
      await img.decode();
      if (picture !== img) { URL.revokeObjectURL(img.src); return; }
      phone.append(img);
      const from = performance.now(), length = video.duration || 26.833;
      clock = setInterval(() => light(((performance.now() - from) / 1000) % length), 200);
    } catch (e) { /* not this browser: the first tap anywhere starts the video */ }
  }
  function hidePicture() {
    if (!picture) return;
    clearInterval(clock); picture.remove();
    if (picture.src) URL.revokeObjectURL(picture.src);
    picture = null;
  }
  function look() {
    if (paused || !seen || document.hidden) { video.pause(); hidePicture(); return; }
    if (blocked) showPicture(); else start();
  }
  video.muted = true;
  phone.addEventListener("click", () => { paused = !paused; blocked = false; look(); });
  ["touchend", "click", "keydown"].forEach((type) => document.addEventListener(type, (e) => {
    if (blocked && seen && !paused && !phone.contains(e.target)) start();
  }, { passive: true }));
  video.addEventListener("timeupdate", () => { if (!picture) light(video.currentTime); });
  document.addEventListener("visibilitychange", look);
  if (watching) {
    // It loads a little before it is needed, so it is already moving when it comes into view.
    const near = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { video.preload = "auto"; near.disconnect(); } }, { rootMargin: "800px 0px" });
    near.observe(phone);
    new IntersectionObserver((es) => { seen = es[es.length - 1].intersectionRatio >= 0.2; look(); }, { threshold: [0, 0.2, 0.4] }).observe(phone);
  } else look();
})();
