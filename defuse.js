/* Обезвредь бомбу: на бомбе 5 модулей. В каждом модуле — жгут проводов с бирками-числами.
   Реши задачу из руководства и перережь провод, на бирке которого ответ. Ошибка — разряд и штраф по времени,
   руководство показывает решение, нужный провод подсвечивается. Режим «Тренировка» — без таймера. */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const num = n => (n < 0 ? '−' + (-n) : String(n));
const GAME = 'defuse-math';
const store = {
  get(k, d) { try { const v = localStorage.getItem(GAME + ':' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(GAME + ':' + k, JSON.stringify(v)); } catch (e) {} },
};
const qs = new URLSearchParams(location.search);
let lang = ['ru', 'en'].includes(qs.get('lang')) ? qs.get('lang') : store.get('lang', 'ru');
const w = (ru, en) => (lang === 'en' ? en : ru);

const TOPICS = ['eq', 'add', 'sub', 'mul', 'div', 'mix', 'frac', 'pct'];
const TNAME = { eq: ['Уравнения', 'Equations'], add: ['Сложение', 'Addition'], sub: ['Вычитание', 'Subtraction'], mul: ['Умножение', 'Multiplication'], div: ['Деление', 'Division'], mix: ['Всё вперемешку', 'Mixed'], frac: ['Дроби', 'Fractions'], pct: ['Проценты', 'Percentages'] };
const tn = t => TNAME[t][lang === 'en' ? 1 : 0];
const DIFFS = [['Допуск I · лёгкий', 'Level I · easy'], ['Допуск II · средний', 'Level II · medium'], ['Допуск III · сложный', 'Level III · hard']];
const AR = [['Разминка', 'Warm-up'], ['Провода', 'Wires'], ['Двойной заряд', 'Double charge'], ['Ловушка', 'Trap'], ['Финал', 'Finale']];
const WIRE = [['#d8382c', 'red'], ['#2f6fd6', 'blue'], ['#e8c22a', 'yellow'], ['#3d9a46', 'green'], ['#e8e6dc', 'white']];

const TUT = [
  { ru: ['Уравнения со скобками', ['Раскрой скобки: число перед скобкой умножь на каждое слагаемое', 'Число переносим в другую часть — знак меняется', 'Делим на число перед x'], ['3(x + 4) = 27', '3x + 12 = 27', '3x = 27 − 12 = 15'], 'x = 5'],
    en: ['Equations with brackets', ['Expand: multiply the number in front by every term inside', 'Move the number across, its sign flips', 'Divide by the number in front of x'], ['3(x + 4) = 27', '3x + 12 = 27', '3x = 27 − 12 = 15'], 'x = 5'] },
  { ru: ['x с двух сторон', ['Все иксы собираем слева, все числа справа', 'При переносе знак меняется: +2x → −2x', 'Приводим подобные и делим'], ['5x + 3 = 2x + 15', '5x − 2x = 15 − 3', '3x = 12'], 'x = 4'],
    en: ['x on both sides', ['Gather x-terms on the left, numbers on the right', 'Moving a term flips its sign: +2x → −2x', 'Combine and divide'], ['5x + 3 = 2x + 15', '5x − 2x = 15 − 3', '3x = 12'], 'x = 4'] },
  { ru: ['Скобки с двух сторон', ['Раскрой обе скобки', 'Дальше как обычно: иксы влево, числа вправо', 'Проверь знаки перед скобкой'], ['4(x + 1) = 2(x + 7)', '4x + 4 = 2x + 14', '2x = 10'], 'x = 5'],
    en: ['Brackets on both sides', ['Expand both brackets', 'Then as usual: x left, numbers right', 'Watch the signs in front of brackets'], ['4(x + 1) = 2(x + 7)', '4x + 4 = 2x + 14', '2x = 10'], 'x = 5'] },
  { ru: ['Уравнения с дробями', ['Одна дробь: умножь обе части на знаменатель', 'Две дроби: крест-накрест', 'Потом раскрой скобки и реши как обычно'], ['(x + 4) / 5 = (x − 2) / 2', '2(x + 4) = 5(x − 2)', '18 = 3x'], 'x = 6'],
    en: ['Equations with fractions', ['One fraction: multiply both sides by the denominator', 'Two fractions: cross-multiply', 'Then expand and solve as usual'], ['(x + 4) / 5 = (x − 2) / 2', '2(x + 4) = 5(x − 2)', '18 = 3x'], 'x = 6'] },
  { ru: ['Финальная бомба', ['Здесь всё вперемешку', 'Сначала посмотри: есть скобки или дроби?', 'Не спеши: ошибка стоит секунд'], ['Скобки → раскрыть', 'Дроби → умножить', 'Иксы влево, числа вправо'], 'и делим'],
    en: ['Boss bomb', ['Everything is mixed here', 'First look: brackets or fractions?', 'Take your time: a wrong cut costs seconds'], ['Brackets → expand', 'Fractions → multiply', 'x left, numbers right'], 'then divide'] },
  { ru: ['Минус перед скобкой', ['Минус перед скобкой меняет знак КАЖДОГО слагаемого', '−3(x − 2) = −3x + 6', 'Ответ может быть отрицательным'], ['7 − 3(x − 2) = 2x + 3', '13 − 3x = 2x + 3', '−5x = −10'], 'x = 2'],
    en: ['Minus before brackets', ['A minus in front flips the sign of EVERY term inside', '−3(x − 2) = −3x + 6', 'The answer can be negative'], ['7 − 3(x − 2) = 2x + 3', '13 − 3x = 2x + 3', '−5x = −10'], 'x = 2'] },
  { ru: ['Хитрые дроби', ['Две дроби через «=» — крест-накрест', 'Сумма дробей — умножь всё на общий знаменатель', 'Скобки после умножения раскрывай аккуратно'], ['x/3 + x/4 = 14', '· 12: 4x + 3x = 168', '7x = 168'], 'x = 24'],
    en: ['Tricky fractions', ['Two fractions with "=" — cross-multiply', 'Sum of fractions — multiply by the common denominator', 'Expand carefully after multiplying'], ['x/3 + x/4 = 14', '· 12: 4x + 3x = 168', '7x = 168'], 'x = 24'] },
  { ru: ['Задачи на уравнение', ['Обозначь неизвестное через x', 'Запиши, что чему равно — это и есть уравнение', 'Реши и проверь по смыслу'], ['Брат старше сестры на 4 года, вместе 20', 'x + (x + 4) = 20', '2x = 16'], 'сестре 8'],
    en: ['Word problems', ['Call the unknown x', 'Write what equals what: that is the equation', 'Solve and check it makes sense'], ['Brother is 4 years older, together 20', 'x + (x + 4) = 20', '2x = 16'], 'sister is 8'] },
  { ru: ['Системы уравнений', ['Цель — убрать одну переменную', 'Умножь уравнения так, чтобы при y были равные числа с разными знаками', 'Сложи — y пропадёт'], ['2x + y = 7', 'x − y = 2', 'сложим: 3x = 9'], 'x = 3'],
    en: ['Systems of equations', ['Goal: get rid of one variable', 'Multiply so the y-terms match with opposite signs', 'Add the equations: y cancels'], ['2x + y = 7', 'x − y = 2', 'add: 3x = 9'], 'x = 3'] },
  { ru: ['Хардкор', ['Всё сложное вперемешку', 'Отрицательные ответы тоже бывают', 'Думай до того, как резать'], ['Минус перед скобкой', 'Дроби крест-накрест', 'Системы и задачи'], 'удачи, сапёр'],
    en: ['Hardcore', ['All the hard ones mixed', 'Negative answers happen', 'Think before you cut'], ['Minus before brackets', 'Cross-multiply fractions', 'Systems and word problems'], 'good luck'] },
  { ru: ['Квадратные: теорема Виета', ['Для x² + bx + c = 0: x₁ + x₂ = −b, x₁ · x₂ = c', 'Подбери пары множителей числа c', 'Выбери пару с нужной суммой'], ['x² − 7x + 12 = 0', 'x₁ + x₂ = 7, x₁ · x₂ = 12', 'пары: 1·12, 2·6, 3·4'], 'x₁ = 3, x₂ = 4'],
    en: ['Quadratics: Vieta', ['For x² + bx + c = 0: x₁ + x₂ = −b, x₁ · x₂ = c', 'List factor pairs of c', 'Pick the pair with the right sum'], ['x² − 7x + 12 = 0', 'x₁ + x₂ = 7, x₁ · x₂ = 12', 'pairs: 1·12, 2·6, 3·4'], 'x₁ = 3, x₂ = 4'] },
  { ru: ['Виет: хитрости', ['Знаешь один корень — второй найдёшь через сумму или произведение', 'c — произведение корней', 'b — сумма корней со знаком минус'], ['x² − 9x + c = 0, корень 4', 'второй: 9 − 4 = 5', 'c = 4 · 5'], 'c = 20'],
    en: ['Vieta tricks', ['Know one root — get the other from the sum or product', 'c is the product of the roots', 'b is minus the sum of the roots'], ['x² − 9x + c = 0, root 4', 'other: 9 − 4 = 5', 'c = 4 · 5'], 'c = 20'] },
];
const AR_TIPS = {
  add: [['Складывай по разрядам: сначала десятки, потом единицы', 'Перешёл через десяток — не забудь 1'], ['Add by place value: tens first, then ones', 'Crossed ten? Keep the carry']],
  sub: [['Вычитай по частям: десятки, потом единицы', 'Проверь сложением'], ['Subtract in parts: tens, then ones', 'Check by adding back']],
  mul: [['Разбей большое число: 14 × 6 = 10 × 6 + 4 × 6', 'Знаешь × 5? Тогда × 7 = × 5 + × 2'], ['Split the big number: 14 × 6 = 10 × 6 + 4 × 6', 'Know × 5? Then × 7 = × 5 + × 2']],
  div: [['Деление — обратное умножению', 'Проверь: ответ × делитель = делимое'], ['Division undoes multiplication', 'Check: answer × divisor = dividend']],
  mix: [['Сначала посмотри на знак действия', 'Каждый пример — своим способом'], ['Look at the operation sign first', 'Each one has its own method']],
  frac: [['3/4 от 20: сначала 1/4 (20 ÷ 4 = 5), потом × 3', 'Знаменатель — на сколько частей делим'], ['3/4 of 20: first 1/4 (20 ÷ 4 = 5), then × 3', 'The denominator is how many parts']],
  pct: [['10% — это число ÷ 10, 25% — четверть, 50% — половина', 'Остальное собирай из 10% и 5%'], ['10% is ÷ 10, 25% is a quarter, 50% is a half', 'Build the rest from 10% and 5%']],
};

let topic = store.get('topic', 'eq'); if (!TOPICS.includes(topic)) topic = 'eq';
let diff = store.get('diff', 1); if (![0, 1, 2].includes(diff)) diff = 1;
let timerOn = store.get('timer', diff !== 0);
let LEVELS = [];
function buildLevels() {
  LEVELS = topic === 'eq' ? EqGen.LEVELS.map(L => ({ name: L[lang], gen: L.gen, t: L.t }))
    : AR.map((n, i) => ({ name: n[lang === 'en' ? 1 : 0], gen: 'ar', t: 150, lvl: diff }));
}
const TM = () => [2, 1.75, 1.5][diff];
const PEN = () => [4, 6, 8][diff];
const NW = () => [3, 4, 5][diff];

// ---------- звук ----------
let ac = null, muted = !store.get('sound', false);
function audio() { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch (e) {} }
addEventListener('pointerdown', () => { if (!muted) audio(); });
function tone(f, d, type = 'square', v = .05, delay = 0) { if (!ac || muted) return; const t = ac.currentTime + delay; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); }
function noise(d, v = .3) { if (!ac || muted) return; const b = ac.createBuffer(1, ac.sampleRate * d | 0, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length); const s = ac.createBufferSource(); s.buffer = b; const g = ac.createGain(); g.gain.value = v; s.connect(g).connect(ac.destination); s.start(); }
const sCut = () => { noise(.06, .3); tone(1500, .05, 'square', .05, .01); tone(2400, .04, 'square', .03, .05); };
const sZap = () => { noise(.25, .25); tone(110, .3, 'sawtooth', .08); };
const sTick = () => tone(900, .03, 'square', .025);
const sBoom = () => { noise(1.2, .6); tone(60, .8, 'sine', .3); };
const sWin = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, 'triangle', .07, i * .1));

// ---------- частицы (2D canvas поверх всего) ----------
const fx = $('fx'), ctx = fx.getContext('2d'); const parts = []; let fxOn = false;
const DPR = Math.min(devicePixelRatio || 1, 1.5);
function size() { fx.width = innerWidth * DPR; fx.height = innerHeight * DPR; }
function burst(x, y, n, C, spd = 7) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 2 + Math.random() * spd; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 3, l: 1, r: 2 + Math.random() * 4, c: C[i % C.length] }); } if (!fxOn) fxLoop(); }
function fxLoop() { fxOn = true; ctx.clearRect(0, 0, fx.width, fx.height); for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.x += p.vx; p.y += p.vy; p.vy += .25; p.l -= .02; if (p.l <= 0) { parts.splice(i, 1); continue; } ctx.globalAlpha = p.l; ctx.fillStyle = p.c; ctx.fillRect(p.x * DPR, p.y * DPR, p.r * DPR, p.r * DPR); } ctx.globalAlpha = 1; if (parts.length) requestAnimationFrame(fxLoop); else { fxOn = false; ctx.clearRect(0, 0, fx.width, fx.height); } }
function floatText(x, y, t, c) { const f = el('div', 'float' + (c ? ' ' + c : ''), t); f.style.left = (x - 50) + 'px'; f.style.top = (y - 10) + 'px'; document.body.append(f); setTimeout(() => f.remove(), 1000); }

// ---------- состояние ----------
let lv = 0, mod = 0, task = null, vals = [], busy = true, timeLeft = 0, maxT = 1, last = 0, raf = 0, paused = false, hintStep = 0, cur = null, score = 0, streak = 0, bestStreak = 0, tripped = 0;
let log = [];
const bestKey = () => 'best:' + topic + ':' + (topic === 'eq' ? 'x' : diff);
let best = {};
function loadBest() { best = store.get(bestKey(), {}) || {}; }

function fmtT(s) { s = Math.max(0, Math.ceil(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
function drawTimer() { const t = $('timer'); if (!timerOn) { t.textContent = w('тренировка · без таймера', 'practice · no timer'); t.className = 'lcd off'; return; } t.textContent = fmtT(timeLeft); t.className = 'lcd' + (timeLeft > 45 ? ' calm' : '') + (timeLeft <= 15 ? ' low' : ''); }
function drawMods() { const m = $('mods'); m.replaceChildren(); for (let i = 0; i < 5; i++) m.append(el('i', i < mod ? 'on' : i === mod ? 'cur' : '')); $('modInfo').textContent = w('модуль ', 'module ') + Math.min(mod + 1, 5) + '/5'; }
function drawLevels() { const nav = $('levels'); nav.replaceChildren(); LEVELS.forEach((L, i) => { const b = el('button', 'lv', (i + 1) + '. ' + L.name); b.type = 'button'; b.setAttribute('aria-current', String(i === lv)); if (best[i]) b.append(el('span', 'st', '★'.repeat(best[i]))); b.onclick = () => go(i); nav.append(b); }); const c = nav.children[lv]; if (c && c.scrollIntoView) c.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
function showScore(up) { $('score').textContent = score; const c = $('combo'); const m = 1 + Math.min(streak, 4) * .5; c.textContent = streak > 0 ? w('серия ×', 'combo ×') + m : ''; c.classList.toggle('on', streak > 0); if (up && streak > 1) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } }

// варианты на бирках: ответ + правдоподобные ошибки (промежуточные числа из решения, знак, ±1)
function wireValues(t, n) {
  if (t.ar) return MathGen.choices(t.p, n);
  const a = t.a, neg = a < 0 || !!t.neg, set = [a];
  const add = v => { if (set.length < n && Number.isInteger(v) && !set.includes(v) && (neg || v >= 0)) set.push(v); };
  const lim = Math.max(30, Math.abs(a) * 3);
  const fromSteps = shuffle((t.steps.join(' ').replace(/−/g, '-').match(/-?\d+/g) || []).map(Number).filter(v => Math.abs(v) <= lim && v !== a));
  fromSteps.slice(0, 2).forEach(add);
  [-a, a + 1, a - 1, a + 2, a - 2, a * 2, a + 10, a - 10].sort(() => Math.random() - .5).forEach(add);
  for (let k = 3; set.length < n; k++) add(a + k);
  return shuffle(set);
}

// ---------- жгут проводов (SVG) ----------
const NS = 'http://www.w3.org/2000/svg';
const svgEl = (t, attrs, parent) => { const e = document.createElementNS(NS, t); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
function splitCubic(p0, p1, p2, p3, t) { const L = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; const a = L(p0, p1), b = L(p1, p2), c = L(p2, p3), d = L(a, b), e = L(b, c), f = L(d, e); return [[p0, a, d, f], [f, e, c, p3]]; }
const pathD = q => `M${q[0][0]},${q[0][1]} C${q[1][0]},${q[1][1]} ${q[2][0]},${q[2][1]} ${q[3][0]},${q[3][1]}`;
let wires = [];
function drawHarness() {
  const svg = $('harness'), n = vals.length; svg.replaceChildren(); wires = [];
  const SP = 48, H = 24 + n * SP; svg.setAttribute('viewBox', `0 0 400 ${H}`);
  svg.setAttribute('aria-label', w('Провода: выбери провод с ответом (клавиши 1–', 'Wires: pick the wire with the answer (keys 1–') + n + ')');
  svgEl('rect', { class: 'term', x: 8, y: 6, width: 30, height: H - 12, rx: 3 }, svg); svgEl('rect', { class: 'term', x: 362, y: 6, width: 30, height: H - 12, rx: 3 }, svg);
  const cols = shuffle(WIRE.slice()).slice(0, n), slots = shuffle([.28, .5, .72]);
  for (let i = 0; i < n; i++) {
    // провод почти горизонтальный, бирка висит под ним и не налезает на соседний (шаг 48, бирка 26)
    const y = 14 + i * SP, j = (i % 2 ? 1 : -1) * (3 + Math.random() * 3), y2 = y + (Math.random() * 4 - 2);
    const q = [[38, y], [150, y + j * 2], [250, y2 - j * 2], [362, y2]];
    const cutT = slots[i % 3] + (Math.random() - .5) * .06; const [qa, qb] = splitCubic(q[0], q[1], q[2], q[3], cutT); const mid = qa[3];
    const g = svgEl('g', { class: 'wire', tabindex: '0', role: 'button', 'data-i': i, 'aria-label': (i + 1) + ': ' + num(vals[i]) }, svg);
    svgEl('path', { class: 'hit', d: pathD(q) }, g);
    const hL = svgEl('g', { class: 'half hL', style: `transform-origin:38px ${y}px` }, g), hR = svgEl('g', { class: 'half hR', style: `transform-origin:362px ${y2}px` }, g);
    svgEl('path', { class: 'core', d: pathD(qa), stroke: cols[i][0] }, hL); svgEl('path', { class: 'shine', d: pathD(qa), transform: 'translate(0,-2)' }, hL);
    svgEl('path', { class: 'core', d: pathD(qb), stroke: cols[i][0] }, hR); svgEl('path', { class: 'shine', d: pathD(qb), transform: 'translate(0,-2)' }, hR);
    // бирка висит на нитке от точки разреза
    const tg = svgEl('g', { class: 'tagg', style: `transform-origin:${mid[0]}px ${mid[1]}px` }, hR);
    const txt = num(vals[i]), tw = Math.max(46, 16 + txt.length * 14), rot = (i % 2 ? 3 : -3);
    svgEl('line', { x1: mid[0], y1: mid[1], x2: mid[0], y2: mid[1] + 6, stroke: '#1e1c17', 'stroke-width': 1.5 }, tg);
    const tag = svgEl('g', { transform: `translate(${mid[0]},${mid[1] + 6}) rotate(${rot})` }, tg);
    svgEl('path', { class: 'tg', d: `M${-tw / 2},4 L-7,0 L7,0 L${tw / 2},4 L${tw / 2},30 L${-tw / 2},30 Z` }, tag);
    svgEl('circle', { cx: 0, cy: 4.5, r: 1.8, fill: '#1e1c17' }, tag);
    const t = svgEl('text', { class: 'tgt', x: 0, y: 19 }, tag); t.textContent = txt;
    svgEl('text', { class: 'termn', x: 23, y }, svg).textContent = i + 1;
    g.addEventListener('click', () => cut(i)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cut(i); } });
    wires.push({ g, mid });
  }
}
function wirePoint(i) { const svg = $('harness'), r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; const m = wires[i].mid; return [r.left + m[0] / vb.width * r.width, r.top + m[1] / vb.height * r.height]; }

// ---------- ход игры ----------
function newModule() {
  const L = LEVELS[lv];
  // сложность растёт внутри бомбы (модуль 1 → 5) и от бомбы к бомбе, не выходя за выбранный уровень
  if (L.gen === 'ar') { const p = MathGen.make(topic, L.lvl, lang, undefined, Math.min(1, .6 * mod / 4 + .4 * lv / 4)); task = { eq: p.q + ' = ?', a: p.a, kind: p.kind, steps: p.steps, ask: w('Сколько получится?', 'What is the answer?'), ar: true, p }; }
  else task = eqQueue[mod] || EqGen.make(L.gen, lang);
  vals = wireValues(task, NW()); hintStep = 0; busy = false;
  cur = { kind: task.kind, q: task.eq, a: task.a, won: false, first: true, hint: false };
  $('eq').textContent = task.eq; $('eq').className = 'eq' + (task.text ? ' text' : '') + (task.sys ? ' sys' : '');
  $('order').innerHTML = (task.ask || w('Найди x', 'Find x')) + ' — ' + w('режь провод с <b>ответом</b>', 'cut the wire with the <b>answer</b>');
  $('tag').textContent = L.name; $('tagR').textContent = w('модуль ', 'module ') + (mod + 1) + '/5';
  $('hint').hidden = true; $('why').hidden = true; $('hintBtn').disabled = false; $('hintBtn').textContent = w('Подсказка', 'Hint');
  drawHarness(); drawMods();
}
function tick(t) {
  raf = requestAnimationFrame(tick); const dt = Math.min(.25, (t - last) / 1000); last = t;
  if (!timerOn || busy || paused || document.querySelector('.overlay:not([hidden])')) return;
  const before = Math.ceil(timeLeft); timeLeft -= dt; if (Math.ceil(timeLeft) < before && timeLeft <= 15) sTick();
  drawTimer(); window.B3D && B3D.urgency(1 - timeLeft / maxT);
  if (timeLeft <= 0) boom();
}
let eqQueue = [];
// уравнения: 5 штук заранее, от простых к сложным (по размеру чисел и числу шагов)
const eqScore = t => (t.eq.match(/\d+/g) || []).reduce((s, x) => s + +x, 0) + t.steps.length * 8 + (t.text ? 15 : 0);
function startBomb() {
  eqQueue = LEVELS[lv].gen === 'ar' ? [] : Array.from({ length: 5 }, () => EqGen.make(LEVELS[lv].gen, lang)).sort((a, b) => eqScore(a) - eqScore(b));
  window.__bombWant = lv >= 5 && topic === 'eq' ? 'c4' : 'dynamite'; window.B3D && B3D.reset(window.__bombWant);
  cancelAnimationFrame(raf); mod = 0; tripped = 0; paused = false; timeLeft = maxT = Math.round(LEVELS[lv].t * TM()); log[lv] = [];
  $('bombName').textContent = w('Изделие №', 'Device #') + (lv + 1); drawTimer(); newModule(); last = performance.now(); raf = requestAnimationFrame(tick);
}
function cut(i) {
  if (busy || paused || document.querySelector('.overlay:not([hidden])')) return;
  const g = wires[i].g; if (g.classList.contains('tripped') || g.classList.contains('dim') || g.classList.contains('cut')) return;
  if (vals[i] === task.a) return right(i);
  // ошибка: разряд, штраф, разбор
  cur.first = false; streak = 0; tripped++; showScore(false); sZap(); g.classList.add('tripped');
  const [x, y] = wirePoint(i); burst(x, y, 20, ['#9fd3ff', '#ffffff', '#5fa8ff'], 5); floatText(x, y - 20, timerOn ? '−' + PEN() + w(' с', ' s') : w('мимо', 'miss'), 'bad');
  const d = $('device'); d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake'); window.B3D && B3D.wrong();
  if (timerOn) { timeLeft -= PEN(); drawTimer(); if (timeLeft <= 0) return boom(); }
  showWhy(i);
}
function showWhy(wrongI) {
  const box = $('why'); box.hidden = false; $('hint').hidden = true; box.replaceChildren(el('h4', null, w('Разбор · на бирке было ', 'Walkthrough · that tag said ') + num(vals[wrongI])));
  const ol = el('ol'); task.steps.forEach((s, k, a) => ol.append(el('li', k === a.length - 1 ? 'ans' : null, s))); box.append(ol);
  box.append(el('p', 'how', w('Ответ ', 'The answer is ') + num(task.a) + w(' — перережь подсвеченный провод.', ' — cut the marked wire.')));
  wires.forEach((wr, k) => { if (vals[k] === task.a) wr.g.classList.add('need'); else if (!wr.g.classList.contains('tripped')) wr.g.classList.add('dim'); });
  $('hintBtn').disabled = true;
}
function right(i) {
  busy = true; cur.won = true; sCut(); const g = wires[i].g; g.classList.remove('need'); g.classList.add('cut');
  wires.forEach((wr, k) => { if (k !== i) wr.g.classList.add('dim'); });
  if (cur.first && !cur.hint) { streak++; bestStreak = Math.max(bestStreak, streak); }
  const mult = 1 + Math.min(streak, 4) * .5, pts = Math.round((cur.first ? (cur.hint ? 50 : 100) : 20) * mult); score += pts;
  const bonus = cur.first && timerOn ? 4 : 0; timeLeft += bonus; showScore(true); drawTimer();
  const [x, y] = wirePoint(i); burst(x, y, 30, ['#ffb21a', '#ffffff', '#ff6b1a', '#ffd27a']); floatText(x, y - 24, '+' + pts + (mult > 1 ? ' ×' + mult : '') + (bonus ? ' · +' + bonus + w('с', 's') : ''), '');
  window.B3D && B3D.cut();
  log[lv].push(cur); mod++; drawMods(); report();
  setTimeout(() => { if (mod >= 5) defused(); else newModule(); }, 800);
}
function stars() { const clean = log[lv].filter(x => x.first && !x.hint).length; return clean >= 5 ? 3 : clean >= 3 ? 2 : 1; }
function postResult(st) {
  const l = log[lv] || [];
  try { window.parent.postMessage({ type: 'rts-game-result', game: GAME, topic, level: ['easy', 'medium', 'hard'][diff], correct: l.filter(x => x.first).length, total: Math.max(5, l.length), stars: st }, '*'); } catch (e) {}
}
function sheet(build) { const ov = el('div', 'overlay'); const s = el('div', 'sheet'); build(s, () => ov.remove()); ov.append(s); document.body.append(ov); const b = s.querySelector('button'); if (b) setTimeout(() => b.focus(), 30); return ov; }
function starSVG(on) { return `<svg width="40" height="38" viewBox="0 0 46 44" aria-hidden="true"><path d="M23 3l6 13 14 2-10 10 3 14-13-7-13 7 3-14L3 18l14-2z" fill="${on ? '#a8350c' : 'none'}" stroke="#1e1c17" stroke-width="2.6" stroke-linejoin="round"/></svg>`; }
function defused() {
  cancelAnimationFrame(raf); busy = true; window.B3D && B3D.safe(); sWin();
  try { window.__rtsComplete && window.__rtsComplete({ score: lv + 1 }); } catch (e) {}
  for (let i = 0; i < 5; i++) setTimeout(() => burst(innerWidth * (.2 + Math.random() * .6), innerHeight * .3, 36, ['#5fd16f', '#ffb21a', '#ece4cf', '#ff6b1a']), i * 130);
  const n = stars(); const was = best[lv] || 0; best[lv] = Math.max(was, n); store.set(bestKey(), best); drawLevels(); postResult(n);
  const lastLv = lv === LEVELS.length - 1;
  setTimeout(() => sheet((s, close) => {
    s.innerHTML = `<span class="stamp big">${w('ОБЕЗВРЕЖЕНО', 'DEFUSED')}</span><h3>${LEVELS[lv].name}</h3><div class="stars">${[0, 1, 2].map(k => starSVG(k < n)).join('')}</div>
      <div class="stat"><span>${w('Чисто, с первой попытки', 'Clean first-try cuts')}</span><b>${log[lv].filter(x => x.first && !x.hint).length} / 5</b><span>${w('Очки', 'Score')}</span><b>${score}</b><span>${w('Лучшая серия', 'Best combo')}</span><b>${bestStreak}</b>${timerOn ? `<span>${w('Осталось времени', 'Time left')}</span><b>${fmtT(timeLeft)}</b>` : ''}</div>
      <p>${n > was ? w('Новый рекорд этой бомбы!', 'New record for this device!') : w('Рекорд бомбы: ', 'Device record: ') + '★'.repeat(was)}</p>`;
    const row = el('div', 'row'); const mk = (t, c, f) => { const b = el('button', c, t); b.type = 'button'; b.onclick = () => { close(); f(); }; row.append(b); };
    if (!lastLv) mk(w('Следующая бомба', 'Next device'), 'go', () => go(lv + 1)); mk(w('Ещё раз', 'Again'), lastLv ? 'go' : 'sec', () => go(lv)); mk(w('Меню', 'Menu'), 'sec', showMenu); s.append(row);
  }), 900);
}
function boom() {
  cancelAnimationFrame(raf); busy = true; window.B3D && B3D.boom(); sBoom(); const r = $('device').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 3, 90, ['#ff3b30', '#ffb020', '#ffd27a', '#333'], 10);
  document.body.animate && document.body.animate([{ filter: 'brightness(2.5)' }, { filter: 'none' }], { duration: 450 });
  streak = 0; showScore(false); postResult(0);
  setTimeout(() => sheet((s, close) => {
    s.innerHTML = `<span class="stamp big">${w('БУМ', 'BOOM')}</span><h3>${w('Время вышло', 'Out of time')}</h3><p>${w('Это учебное изделие — никто не пострадал. Обезврежено модулей: ', 'It was a training device, nobody got hurt. Modules cleared: ') + mod + ' / 5.'}</p><p>${w('Попробуй ещё раз — числа будут новые. Или включи тренировку без таймера.', 'Try again with new numbers, or switch to practice with no timer.')}</p>`;
    const row = el('div', 'row'); const mk = (t, c, f) => { const b = el('button', c, t); b.type = 'button'; b.onclick = () => { close(); f(); }; row.append(b); };
    mk(w('Ещё раз', 'Try again'), 'go', () => go(lv)); mk(w('Тренировка без таймера', 'Practice, no timer'), 'sec', () => { setTimer(false); go(lv); }); s.append(row);
  }), 700);
}
function tutorial(onClose) {
  paused = true;
  sheet((s, close) => {
    let title, rules, ex, tot;
    if (topic === 'eq') [title, rules, ex, tot] = TUT[lv][lang]; else { title = tn(topic); rules = AR_TIPS[topic][lang === 'en' ? 1 : 0]; ex = null; }
    s.innerHTML = `<span class="stamp">${w('Руководство · изделие ', 'Manual · device ') + (lv + 1)}</span><h3>${title}</h3><ul>${rules.map(r => `<li>${r}</li>`).join('')}</ul>` + (ex ? `<div class="ex">${ex.map(x => `<div>${x}</div>`).join('')}<div class="tot">${tot}</div></div>` : '');
    const row = el('div', 'row'); const b = el('button', 'go', onClose ? w('Понял, режем', 'Got it, start') : w('Вернуться', 'Back')); b.type = 'button'; b.onclick = () => { close(); paused = false; last = performance.now(); if (onClose) onClose(); }; row.append(b); s.append(row);
  });
}
function go(n) { cancelAnimationFrame(raf); document.querySelectorAll('.overlay:not(#menu)').forEach(o => o.remove()); lv = n; busy = true; drawLevels(); $('eq').textContent = ''; if (topic === 'eq') tutorial(() => startBomb()); else startBomb(); }
function showHint() {
  if (busy || !task) return; const L = task.steps.slice(0, -1); if (!L.length) return; hintStep = Math.min(L.length, hintStep + 1); cur.hint = true;
  const h = $('hint'); h.hidden = false; h.replaceChildren(el('h4', null, w('Подсказка', 'Hint'))); const ol = el('ol'); L.slice(0, hintStep).forEach(x => ol.append(el('li', null, x))); h.append(ol);
  const b = $('hintBtn'); if (hintStep >= L.length) { b.disabled = true; b.textContent = w('Подсказок больше нет', 'No more hints'); } else b.textContent = w('Ещё шаг', 'Next step') + ' (' + hintStep + '/' + L.length + ')';
}
function report() {
  const box = $('report'); box.replaceChildren(); const all = log.flat(); const kinds = [...new Set(all.map(x => x.kind))];
  const tb = el('table'); const h = el('tr'); [w('Тип', 'Type'), w('С первой попытки', 'First try'), w('С подсказкой', 'With hint')].forEach(x => h.append(el('th', null, x))); tb.append(h);
  kinds.forEach(k => { const l = all.filter(x => x.kind === k); const tr = el('tr'); tr.append(el('td', null, k), el('td', null, l.filter(x => x.first).length + ' / ' + l.length), el('td', null, String(l.filter(x => x.hint).length))); tb.append(tr); }); box.append(tb);
  const miss = all.filter(x => !x.first).map(x => x.q.replace(/\n/g, '; ') + ' → ' + num(x.a)); if (miss.length) box.append(el('p', null, w('Ошибки: ', 'Mistakes: ') + miss.join(' | ')));
}

// ---------- пауза ----------
let pauseOv = null;
function setPause(p) {
  if ($('menu').hidden === false) return;
  if (p && !pauseOv && !document.querySelector('.overlay:not([hidden])')) { paused = true; pauseOv = sheet((s, close) => {
      s.innerHTML = `<span class="stamp">${w('Пауза', 'Paused')}</span><h3>${w('Таймер остановлен', 'Timer stopped')}</h3><p>${w('Бомба подождёт. Продолжи, когда будешь готов.', 'The device will wait. Carry on when ready.')}</p>`;
      const row = el('div', 'row'); const b1 = el('button', 'go', w('Продолжить', 'Resume')); b1.type = 'button'; b1.onclick = () => setPause(false); const b2 = el('button', 'sec', w('Меню', 'Menu')); b2.type = 'button'; b2.onclick = () => { close(); pauseOv = null; showMenu(); }; row.append(b1, b2); s.append(row); }); }
  else if (!p && pauseOv) { pauseOv.remove(); pauseOv = null; paused = false; last = performance.now(); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden && timerOn && !busy) setPause(true); });

// ---------- кнопки / клавиатура ----------
function setTimer(on) { timerOn = on; store.set('timer', on); const b = $('timerBtn'); b.setAttribute('aria-pressed', String(on)); b.querySelector('span').textContent = on ? w('Таймер', 'Timer') : w('Тренировка', 'Practice'); drawTimer(); }
$('timerBtn').onclick = () => setTimer(!timerOn);
$('pauseBtn').onclick = () => setPause(!pauseOv);
$('hintBtn').onclick = showHint;
$('tutBtn').onclick = () => { if (document.querySelector('.overlay:not([hidden])')) return; tutorial(null); };
function drawMute() { const b = $('mute'); b.querySelector('.w').style.display = muted ? 'none' : ''; b.querySelector('.x').style.display = muted ? '' : 'none'; b.setAttribute('aria-label', muted ? w('Включить звук', 'Sound on') : w('Выключить звук', 'Sound off')); b.setAttribute('aria-pressed', String(!muted)); }
$('mute').onclick = () => { muted = !muted; store.set('sound', !muted); if (!muted) audio(); drawMute(); };
addEventListener('keydown', e => {
  if (e.key === 'p' || e.key === 'P' || e.key === 'з' || e.key === 'З' || e.key === 'Escape') { if ($('menu').hidden) { e.preventDefault(); setPause(!pauseOv); } return; }
  if (document.querySelector('.overlay:not([hidden])')) return;
  if (/^[1-5]$/.test(e.key) && +e.key <= vals.length) { e.preventDefault(); cut(+e.key - 1); }
  else if (e.key === 'h' || e.key === 'H' || e.key === 'р' || e.key === 'Р') showHint();
});
addEventListener('resize', size); size();

// ---------- меню-брифинг ----------
function drawStatic() {
  document.documentElement.lang = lang; document.title = w('Обезвредь бомбу', 'Defuse the Bomb');
  $('logo').textContent = w('Обезвредь бомбу', 'Defuse the bomb');
  $('pauseBtn').querySelector('span').textContent = w('Пауза', 'Pause');
  $('tutBtn').textContent = w('Как решать', 'How to solve'); $('hintBtn').textContent = w('Подсказка', 'Hint');
  $('how').textContent = w('Клавиши 1–5 режут провод, H — подсказка, P — пауза.', 'Keys 1–5 cut a wire, H is a hint, P pauses.');
  $('repSum').textContent = w('Для учителя: как решал', 'For the teacher: how it went');
  $('load3d').textContent = w('Достаю изделие…', 'Unpacking the device…');
  setTimer(timerOn); drawMute(); showScore(false);
}
function drawMenu() {
  drawStatic();
  $('mStamp').textContent = w('Учебный выезд', 'Training call-out'); $('mTitle').innerHTML = w('Обезвредь <span>бомбу</span>', 'Defuse <span>the bomb</span>');
  $('mBrief').textContent = w('На изделии пять модулей. В каждом — провода с бирками. Реши задачу из руководства и перережь провод, на бирке которого ответ. Ошибёшься — руководство покажет решение.', 'The device has five modules, each with tagged wires. Solve the problem in the manual and cut the wire whose tag shows the answer. Get it wrong and the manual shows the working.');
  $('mTopic').textContent = w('Задание', 'Assignment'); $('mLevel').textContent = w('Допуск', 'Clearance'); $('mMode').textContent = w('Режим', 'Mode');
  const tc = $('topicChecks'); tc.replaceChildren();
  TOPICS.forEach(t => { const b = el('button', 'ck', tn(t)); b.type = 'button'; b.setAttribute('aria-pressed', String(t === topic)); b.onclick = () => { topic = t; drawMenu(); }; tc.append(b); });
  const dc = $('diffChecks'); dc.replaceChildren();
  DIFFS.forEach((d, i) => { const b = el('button', 'clr', d[lang === 'en' ? 1 : 0]); b.type = 'button'; b.setAttribute('aria-pressed', String(i === diff)); b.onclick = () => { diff = i; drawMenu(); }; dc.append(b); });
  const mc = $('modeChecks'); mc.replaceChildren();
  [[true, w('С таймером', 'With timer')], [false, w('Тренировка, без таймера', 'Practice, no timer')]].forEach(([v, t]) => { const b = el('button', 'clr', t); b.type = 'button'; b.setAttribute('aria-pressed', String(v === timerOn)); b.onclick = () => { setTimer(v); drawMenu(); }; mc.append(b); });
  document.querySelectorAll('[data-lang]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); b.onclick = () => { lang = b.dataset.lang; store.set('lang', lang); drawMenu(); }; });
  $('playBtn').textContent = w('Приступить', 'Start');
}
function showMenu() {
  cancelAnimationFrame(raf); busy = true; paused = false; pauseOv = null; document.querySelectorAll('.overlay:not(#menu)').forEach(o => o.remove());
  drawMenu(); $('menu').hidden = false; setTimeout(() => $('playBtn').focus(), 30);
}
function begin(startLv) {
  audio(); store.set('topic', topic); store.set('diff', diff); $('menu').hidden = true;
  buildLevels(); log = LEVELS.map(() => []); loadBest(); score = 0; streak = 0; bestStreak = 0; drawStatic(); report();
  go(startLv);
}
$('playBtn').onclick = () => { const grade = +qs.get('grade'); begin(topic !== 'eq' ? 0 : grade >= 9 ? 10 : grade === 8 ? 5 : [0, 2, 5][diff]); };

buildLevels(); drawLevels(); vals = []; drawMods(); drawTimer();
// ?topic=&level=&lang= — сразу в игру
const qt = qs.get('topic'), ql = ['easy', 'medium', 'hard'].indexOf(qs.get('level'));
if (TOPICS.includes(qt) || ql >= 0) { if (TOPICS.includes(qt)) topic = qt; if (ql >= 0) { diff = ql; if (!qs.has('timer')) timerOn = diff !== 0; } drawStatic(); begin(topic !== 'eq' ? 0 : [0, 2, 5][diff]); }
else showMenu();
window.__defuse = { get task() { return task; }, get vals() { return vals; }, cut, get mod() { return mod; }, get lv() { return lv; }, get busy() { return busy; }, setTimer, get timeLeft() { return timeLeft; }, set timeLeft(v) { timeLeft = v; } };
})();
