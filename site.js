// duesdayapp.com: everything that moves on the page, and the waitlist. Plain JavaScript, no libraries.
// The timings and steps come from draft F's script (mocks/website-13.1/draft-f/src/script.js in the app's repo).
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
  if (!capH) { const cx = document.createElement("canvas").getContext("2d"); cx.font = "800 200px Rubik"; capH = (cx.measureText("E").actualBoundingBoxAscent || 146) / 200; }
  if (document.fonts && !document.fonts.check("800 40px Rubik")) capH = 0;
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

// ---------- The iPad tour: six views that play their steps by themselves; picking a tab or step stops it ----------

const A = 2342 / 1619; // the iPad's screen, as width over height
const FOG = "#F1F2ED", PANEL = "#FBFBF9";
// Each picture: its file, its own shape, how it sits in the iPad (cover or contain), and any patch over it.
const PIC = {
  homeClass: { src: "img/f-home-class.jpg", a: 2560 / 1332, px: 0.59, alt: "Duesday's Home on a Monday: Intro Psychology is next at 2:30 PM, and its note is ready" },
  homeCards: { src: "img/f-home-cards.jpg", a: 2560 / 1332, px: 0.59, alt: "Duesday's Home on a quiet afternoon: 35 flashcards are ready for a quick review, with the week's stats under it" },
  week: { src: "img/f-week.jpg", a: 2560 / 1332, px: 0.59, alt: "This week in Duesday: class times, can't-study times and study sessions in each class's colour" },
  note: { src: "img/f-note.jpg", a: 2560 / 1366, px: 0, alt: "A typed Intro Psychology note on grid paper: Memory, how we remember" },
  card: { src: "img/f-card.jpg", a: 2560 / 1360, fit: "contain", alt: "A flashcard made from that note: What are the three stages of memory?" },
  question: { src: "img/f-question.jpg", a: 2560 / 1360, fit: "contain", alt: "A practice question written from the same note" },
  howsure: { src: "img/q-howsure.jpg", a: 2560 / 1500, alt: "Prototype: a practice question, then How sure were you? Low, Medium or High" },
  results: { src: "img/q-results.jpg", a: 2560 / 1500, alt: "Prototype: quick quiz results, 4 of 5, with each question marked right or wrong" },
  stats: { src: "img/q-ipad-stats.jpg", a: A, alt: "Prototype on iPad: how Exam 1 is going, with a progress graph, units and topics, strongest and weakest, and Chip's suggestion", patches: [[0.405, 0.132, 0.7, 0.163, FOG]] },
  quizme: { src: "img/q-quizme.jpg", a: 2560 / 1500, alt: "Prototype: 5 questions on Employment law, about 3 minutes" },
  grades: { src: "img/f-grades.jpg", a: 2560 / 1332, px: 0.59, alt: "My grades: each class's mark so far against its goal", patches: [[0.271, 0.218, 0.415, 0.252, PANEL]] },
  need: { src: "img/f-need.jpg", a: 2560 / 1332, px: 0.59, alt: "What do I need? About 75% on what's left to finish with an A-", patches: [[0.17, 0.512, 0.502, 0.562, PANEL]] },
  weekBefore: { src: "img/f-week-before.jpg", a: 2560 / 1332, px: 0.59, alt: "This week before the change: Study Macroeconomics is on Wednesday at 1:00 PM", patches: [[0.2533, 0.868, 0.778, 0.916, PANEL, "Move Wednesday's Macro session to Thursday at 4pm"]] },
  askAfter: { src: "img/f-ask-after.jpg", a: 2560 / 1332, px: 0.59, alt: "After: Study Macroeconomics is now Thursday, 4:00 to 4:55 PM, with Undo" },
};
// The six views. A step is one picture, where to look on it (x, y, zoom; as fractions of the picture) and its caption.
const SHOW = [
  { key: "home", beats: [
    { p: "homeClass", cap: "Monday morning: your next class, and its note is ready." },
    { p: "homeCards", cap: "A quiet afternoon: a quick review of the cards you missed." },
    { p: "homeCards", f: [0.522, 0.74, 1.2], cap: "How your week is going sits right under it." } ] },
  { key: "week", beats: [
    { p: "week", cap: "Classes and the times you can't study go on first." },
    { p: "week", f: [0.36, 0.42, 1.6], cap: "Study sessions fit around them, in each class's colour." },
    { p: "week", f: [0.72, 0.42, 1.6], cap: "More before a test. Never on top of a class." } ] },
  { key: "notes", beats: [
    { p: "note", cap: "Every class keeps its own notebook." },
    { p: "note", f: [0.16, 0.3, 2.1], cap: "Type it, or write it with Apple Pencil." },
    { p: "card", f: [0.5, 0.5, 1.6], cap: "Duesday turns the same note into flashcards." },
    { p: "question", f: [0.5, 0.47, 1.6], cap: "And into practice questions." } ] },
  { key: "tutor", beats: [
    { p: "howsure", f: [0.5, 0.46, 1.45], cap: "A quick quiz from your course. Say how sure you were." },
    { p: "results", f: [0.5, 0.5, 1.45], cap: "What you got right, and what you missed." },
    { p: "stats", cap: "Your progress over time, unit by unit." },
    { p: "stats", f: [0.68, 0.64, 1.62], cap: "Strongest and weakest topics, and what to do next." },
    { p: "quizme", f: [0.5, 0.5, 1.45], cap: "Then a round on just the weak spot." } ] },
  { key: "grades", beats: [
    { p: "grades", cap: "Every class against the grade you're aiming for." },
    { p: "need", cap: "Pick a goal for a class." },
    { p: "need", f: [0.34, 0.33, 1.5], cap: "About what you need on what's left." },
    { p: "need", f: [0.7, 0.27, 1.5], cap: "Test by test. Drag one and the rest move." } ] },
  { key: "ask", beats: [
    { p: "weekBefore", f: [0.522, 0.7, 1.25], cap: "Ask the way you'd text a friend." },
    { p: "askAfter", cap: "Chip moves the session straight away." },
    { p: "askAfter", f: [0.522, 0.66, 1.25], cap: "He says where it went, and leaves an Undo." } ] },
];
function box(pic) {
  if (pic.fit === "contain") { const h = A / pic.a; return { x: 0, y: (1 - h) / 2, w: 1, h }; }
  const w = pic.a / A; return { x: -(w - 1) * (pic.px ?? 0.5), y: 0, w, h: 1 };
}
function zoom(pic, f) {
  if (!f) return "none";
  const b = box(pic), s = f[2], at = (v) => Math.max(0, Math.min(1 - 1 / s, v - 0.5 / s));
  return "scale(" + s + ") translate(" + (-100 * at(b.x + f[0] * b.w)).toFixed(2) + "%," + (-100 * at(b.y + f[1] * b.h)).toFixed(2) + "%)";
}
const pct = (v) => (100 * v).toFixed(3) + "%";

const tabButtons = $$("#tabs .tab"), viewTexts = $$("[data-view]"), beatsBox = $("#beats"), barsBox = $("#bars");
const screen = $("#screen"), countEl = $("#count"), beatCap = $("#beatCap");
let tab = 0, beat = 0, auto = true, layers = [];

function names(view) { const out = []; view.beats.forEach((b) => { if (!out.includes(b.p)) out.push(b.p); }); return out; }

// A new view: its words, its steps and its pictures come in fresh (the pictures slide in).
function drawView() {
  const view = SHOW[tab];
  tabButtons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === tab)));
  viewTexts.forEach((el) => { el.hidden = el.dataset.view !== view.key; });
  countEl.textContent = (tab + 1) + " of " + SHOW.length;
  beatsBox.replaceChildren(...view.beats.map((b, i) => {
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "btn beat";
    btn.append(document.createElement("i"), Object.assign(document.createElement("span"), { textContent: b.cap }));
    btn.addEventListener("click", () => { beat = i; auto = false; drawBeat(); });
    return btn;
  }));
  barsBox.replaceChildren(...view.beats.map(() => Object.assign(document.createElement("i"), { className: "bar" })));
  const turn = document.createElement("div");
  turn.className = "turn"; turn.style.cssText = "position:absolute;inset:0";
  layers = names(view).map((name) => {
    const pic = PIC[name], b = box(pic);
    const stage = document.createElement("div");
    stage.className = "lay";
    stage.style.cssText = "position:absolute;inset:0;transform-origin:0 0";
    const frame = document.createElement("div");
    frame.style.cssText = "position:absolute;left:" + pct(b.x) + ";top:" + pct(b.y) + ";width:" + pct(b.w) + ";height:" + pct(b.h);
    const img = document.createElement("img");
    img.src = pic.src; img.alt = pic.alt; img.style.cssText = "width:100%;height:100%;display:block";
    frame.append(img);
    (pic.patches || []).forEach((p) => {
      const patch = document.createElement("i");
      if (p[5]) { patch.className = "type"; patch.textContent = p[5]; }
      patch.style.cssText = "position:absolute;left:" + pct(p[0]) + ";top:" + pct(p[1]) + ";width:" + pct(p[2] - p[0]) + ";height:" + pct(p[3] - p[1]) + ";background:" + p[4] +
        (p[5] ? ";display:flex;align-items:center;box-sizing:border-box;padding-left:.74cqw;font:normal 400 1.08cqw Rubik,sans-serif;color:#303332;white-space:nowrap;overflow:hidden" : "");
      frame.append(patch);
    });
    stage.append(frame);
    turn.append(stage);
    return { name, pic, stage };
  });
  screen.replaceChildren(turn);
  drawBeat();
}
// A new step: the picture fades or zooms to where to look.
function drawBeat() {
  const view = SHOW[tab], now = view.beats[Math.min(beat, view.beats.length - 1)];
  layers.forEach(({ name, pic, stage }) => {
    const on = now.p === name, mine = on ? now : view.beats.find((x) => x.p === name);
    stage.setAttribute("aria-hidden", String(!on));
    stage.style.opacity = on ? 1 : 0;
    stage.style.transform = zoom(pic, mine.f);
  });
  $$(".beat", beatsBox).forEach((b, i) => b.setAttribute("aria-pressed", String(i === beat)));
  $$(".bar", barsBox).forEach((b, i) => b.classList.toggle("on", i === beat));
  beatCap.textContent = now.cap;
}
tabButtons.forEach((b, i) => b.addEventListener("click", () => { tab = i; beat = 0; auto = false; drawView(); }));
function nextBeat() {
  if (!auto) return;
  if (beat + 1 < SHOW[tab].beats.length) { beat++; drawBeat(); }
  else { tab = (tab + 1) % SHOW.length; beat = 0; drawView(); }
}
drawView();

// The other views' pictures load quietly once the page has, so a new view never opens blank.
window.addEventListener("load", () => later(() => Object.values(PIC).forEach((pic) => { new Image().src = pic.src; }), 1500));

// ---------- Day to day: three moments of Home, one after the other ----------

const HOMES = [
  { img: "img/f-home-class.jpg", alt: "Home: Intro Psychology is next, at 2:30 PM. Your note is ready.", note: "because Macroeconomics just ended" },
  { img: "img/f-home-now.jpg", alt: "Home in the dark: Study Intro Psychology is on now, with Start.", note: "right when your plan said it would be" },
  { img: "img/f-home-cards.jpg", alt: "Home: 35 flashcards are ready for a quick review.", note: "because cards you missed are due" },
];
const homeRows = $$("#homes .homerow"), homeImg = $("#homeImg"), homeNote = $("#homeNote");
let home = 0;
function drawHome() {
  homeRows.forEach((b, i) => b.setAttribute("aria-pressed", String(i === home)));
  const h = HOMES[home];
  if (!homeImg.src.endsWith(h.img)) {
    homeImg.src = h.img; homeImg.alt = h.alt;
    homeImg.classList.remove("rise"); void homeImg.offsetWidth; homeImg.classList.add("rise");
  }
  homeNote.textContent = h.note;
}
homeRows.forEach((b, i) => b.addEventListener("click", () => { clearInterval(homeTimer); home = i; drawHome(); }));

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

let beatTimer = 0, homeTimer = 0;
function goStill() {
  still = true;
  timers.forEach(clearTimeout); timers.clear();
  clearInterval(beatTimer); clearInterval(homeTimer);
  auto = false;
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
  beatTimer = setInterval(nextBeat, 3400);
  homeTimer = setInterval(() => { home = (home + 1) % HOMES.length; drawHome(); }, 5200);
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
