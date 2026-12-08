/* Генератор примеров (общий для игр magic-eggs и defuse-math).
   Работает и в браузере (window.MathGen), и в node (require/import).
   make(topic, diff 0..2, lang 'ru'|'en', rnd?, stage 0..1?) -> {q, a, form:'expr'|'eq', steps:[...], traps:[...], topic}
   choices(problem, n, rnd?) -> n разных вариантов, среди них правильный */
(function (root) {
  'use strict';
  const TOPICS = ['col', 'add', 'sub', 'mul', 'div', 'mix', 'frac', 'pct', 'eq'];

  function make(topic, diff, lang, rnd, stage) {
    rnd = rnd || Math.random; diff = Math.max(0, Math.min(2, diff | 0));
    // stage 0..1 — прогресс внутри раунда: в начале числа и типы из нижней части диапазона уровня
    if (typeof stage === 'number') { const base = rnd, k = .45 + .55 * Math.max(0, Math.min(1, stage)); rnd = () => base() * k; }
    const R = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const pick = arr => arr[Math.floor(rnd() * arr.length)];
    const w = (ru, en) => (lang === 'en' ? en : ru);
    const OF = w('от', 'of');

    const G = {
      add() {
        let a, b;
        if (diff === 0) { a = R(2, 12); b = R(2, 9); }
        else if (diff === 1) { a = R(14, 68); b = R(12, 29); }
        else { a = R(120, 680); b = R(36, 290); }
        const s = a + b, tens = b - (b % 10), ones = b % 10, steps = [];
        if (diff === 0) steps.push(w(`Начни с ${a} и досчитай ещё ${b}: ${s}`, `Start at ${a} and count on ${b}: ${s}`));
        else {
          steps.push(`${a} + ${tens} = ${a + tens}`);
          if (ones) steps.push(`${a + tens} + ${ones} = ${s}`);
        }
        return { q: `${a} + ${b}`, a: s, steps, traps: [s - 10, s + 10, s - 1] };
      },
      sub() {
        let a, b;
        if (diff === 0) { a = R(6, 20); b = R(2, Math.min(9, a - 1)); }
        else if (diff === 1) { a = R(40, 99); b = R(12, a - 10); }
        else { a = R(300, 900); b = R(45, a - 60); }
        const d = a - b, tens = b - (b % 10), ones = b % 10, steps = [];
        if (diff === 0) steps.push(w(`От ${a} отсчитай назад ${b}: ${d}`, `From ${a} count back ${b}: ${d}`));
        else {
          steps.push(`${a} − ${tens} = ${a - tens}`);
          if (ones) steps.push(`${a - tens} − ${ones} = ${d}`);
        }
        steps.push(w(`Проверка: ${d} + ${b} = ${a}`, `Check: ${d} + ${b} = ${a}`));
        return { q: `${a} − ${b}`, a: d, steps, traps: [d + 10, d - 10, a + b] };
      },
      mul() {
        let a, b;
        if (diff === 0) { a = R(2, 5); b = R(2, 10); }
        else if (diff === 1) { a = R(3, 9); b = R(4, 10); }
        else { a = R(12, 29); b = R(3, 9); }
        const p = a * b, steps = [];
        if (diff === 2) { const t = a - (a % 10), o = a % 10; steps.push(`${t} × ${b} = ${t * b}`, `${o} × ${b} = ${o * b}`, `${t * b} + ${o * b} = ${p}`); }
        else if (b > 5 && a > 2) steps.push(`${a} × 5 = ${a * 5}`, `${a} × ${b - 5} = ${a * (b - 5)}`, `${a * 5} + ${a * (b - 5)} = ${p}`);
        else steps.push(Array(a).fill(b).join(' + ') + ` = ${p}`);
        return { q: `${a} × ${b}`, a: p, steps, traps: [p + b, p - b, a + b] };
      },
      div() {
        let b, a;
        if (diff === 0) { b = R(2, 5); a = R(2, 10); }
        else if (diff === 1) { b = R(3, 9); a = R(4, 10); }
        else { b = R(3, 9); a = R(12, 29); }
        const n = a * b;
        return { q: `${n} ÷ ${b}`, a, steps: [w(`Какое число умножить на ${b}, чтобы вышло ${n}?`, `What times ${b} makes ${n}?`), `${b} × ${a} = ${n}`, `${n} ÷ ${b} = ${a}`], traps: [a + 1, a - 1, n - b] };
      },
      frac() {
        const set = [[[1, 2], [1, 3], [1, 4], [1, 5]], [[2, 3], [3, 4], [2, 5], [3, 5], [1, 6], [1, 8]], [[5, 6], [3, 8], [5, 8], [4, 7], [7, 10], [2, 9], [5, 12]]][diff];
        const [n, d] = pick(set), k = R(2, [6, 9, 12][diff]), N = d * k, r = n * k;
        const steps = [w(`1/${d} ${OF} ${N}: ${N} ÷ ${d} = ${k}`, `1/${d} of ${N}: ${N} ÷ ${d} = ${k}`)];
        if (n > 1) steps.push(w(`${n}/${d} — значит ${k} умножаем на ${n}: ${k} × ${n} = ${r}`, `${n}/${d} is ${n} lots of 1/${d}: ${k} × ${n} = ${r}`));
        return { q: `${n}/${d} ${OF} ${N}`, a: r, steps, traps: [k, N - r, r + k] };
      },
      pct() {
        if (diff === 0) {
          const p = pick([50, 10, 100, 50]), N = R(1, 10) * 10 * (p === 50 ? 1 : 1);
          const r = N * p / 100;
          const st = p === 50 ? w(`50% — это половина: ${N} ÷ 2 = ${r}`, `50% is a half: ${N} ÷ 2 = ${r}`)
            : p === 10 ? w(`10% — это одна десятая: ${N} ÷ 10 = ${r}`, `10% is one tenth: ${N} ÷ 10 = ${r}`)
            : w(`100% — это всё число: ${r}`, `100% is the whole number: ${r}`);
          return { q: `${p}% ${OF} ${N}`, a: r, steps: [st], traps: [N / 2 === r ? N / 10 : N / 2, r + 10, N] };
        }
        if (diff === 1) {
          const p = pick([25, 75, 20, 30, 40, 5]), N = R(1, 10) * 20, r = N * p / 100;
          let steps;
          if (p === 25 || p === 75) steps = [w(`25% — это четверть: ${N} ÷ 4 = ${N / 4}`, `25% is a quarter: ${N} ÷ 4 = ${N / 4}`)].concat(p === 75 ? [`${N / 4} × 3 = ${r}`] : []);
          else if (p === 5) steps = [`10% = ${N} ÷ 10 = ${N / 10}`, w(`5% — половина от 10%: ${N / 10} ÷ 2 = ${r}`, `5% is half of 10%: ${N / 10} ÷ 2 = ${r}`)];
          else steps = [`10% = ${N} ÷ 10 = ${N / 10}`, `${p}% = ${p / 10} × ${N / 10} = ${r}`];
          return { q: `${p}% ${OF} ${N}`, a: r, steps, traps: [N / 10, r + N / 10, N - r] };
        }
        if (rnd() < 0.35) { // скидка
          const p = pick([10, 20, 25, 30, 50]), N = R(2, 20) * 20, off = N * p / 100, r = N - off;
          return { q: w(`${N} − ${p}%`, `${N} − ${p}%`), a: r, steps: [w(`Скидка ${p}% ${OF} ${N} = ${off}`, `${p}% of ${N} = ${off}`), `${N} − ${off} = ${r}`], traps: [off, r + 10, N - p] };
        }
        const p = pick([15, 35, 45, 12, 60, 120]);
        const N = p === 12 ? R(1, 8) * 100 : R(1, 15) * 20, r = N * p / 100;
        let steps;
        if (p === 12) steps = [`1% = ${N} ÷ 100 = ${N / 100}`, `12% = 12 × ${N / 100} = ${r}`];
        else if (p % 10 === 5) steps = [`10% = ${N / 10}`, `5% = ${N / 20}`, `${p}% = ${(p - 5) / 10} × ${N / 10} + ${N / 20} = ${r}`];
        else steps = [`10% = ${N} ÷ 10 = ${N / 10}`, `${p}% = ${p / 10} × ${N / 10} = ${r}`];
        return { q: `${p}% ${OF} ${N}`, a: r, steps, traps: [N / 10, r + N / 10, Math.abs(N - r)] };
      },
      eq() {
        const x = R(1, [15, 12, 12][diff]);
        if (diff === 0) {
          const a = R(2, 12);
          if (rnd() < 0.5) return { q: `x + ${a} = ${x + a}`, a: x, form: 'eq', steps: [`x = ${x + a} − ${a}`, `x = ${x}`], traps: [x + 2 * a, x + 1, a] };
          return { q: `x − ${a} = ${x}`, a: x + a, form: 'eq', steps: [`x = ${x} + ${a}`, `x = ${x + a}`], traps: [Math.abs(x - a), x + a + 1, x] };
        }
        if (diff === 1) {
          const k = R(2, 9);
          if (rnd() < 0.4) return { q: `${k}x = ${k * x}`, a: x, form: 'eq', steps: [`x = ${k * x} ÷ ${k}`, `x = ${x}`], traps: [k * x - k, x + 1, k * x * k] };
          const b = R(1, 15), c = k * x + b;
          return { q: `${k}x + ${b} = ${c}`, a: x, form: 'eq', steps: [`${k}x = ${c} − ${b} = ${c - b}`, `x = ${c - b} ÷ ${k} = ${x}`], traps: [x + 1, (c + b) / k | 0, c - b] };
        }
        const t = R(0, 2);
        if (t === 0) { const k = R(2, 6), b = R(1, 9), c = k * (x + b); return { q: `${k}(x + ${b}) = ${c}`, a: x, form: 'eq', steps: [`x + ${b} = ${c} ÷ ${k} = ${x + b}`, `x = ${x + b} − ${b} = ${x}`], traps: [x + b, x - 1, c / k - b * k > 0 ? c / k - b * k : x + 2] }; }
        if (t === 1) { const c = R(1, 4), a = c + R(1, 4), b = R(1, 12), d = (a - c) * x + b; const cx = c === 1 ? 'x' : c + 'x', kx = a - c === 1 ? 'x' : (a - c) + 'x'; return { q: `${a}x + ${b} = ${cx} + ${d}`, a: x, form: 'eq', steps: [w(`Иксы влево, числа вправо: ${a}x − ${cx} = ${d} − ${b}`, `x-terms left, numbers right: ${a}x − ${cx} = ${d} − ${b}`), `${kx} = ${d - b}`, `x = ${x}`], traps: [x + 1, d - b, x + 2] }; }
        const k = R(2, 5), xx = k * R(1, 8), b = R(1, 9), c = xx / k + b;
        return { q: `x ÷ ${k} + ${b} = ${c}`, a: xx, form: 'eq', steps: [`x ÷ ${k} = ${c} − ${b} = ${c - b}`, `x = ${c - b} × ${k} = ${xx}`], traps: [c - b, xx + k, (c + b) * k] };
      },
      col() { // столбиком: 0 — без перехода, 1 — с переходом, 2 — трёхзначные; сложение и вычитание
        const plus = rnd() < 0.5; let a, b;
        for (let i = 0; i < 400; i++) {
          if (diff === 0) { a = R(21, 87); b = plus ? R(11, 98 - a) : R(11, a - 10); if (b < 10) continue; if (plus ? a % 10 + b % 10 < 10 && a + b < 100 : b % 10 <= a % 10) break; }
          else if (diff === 1) { a = plus ? R(18, 69) : R(41, 95); b = plus ? R(13, 99 - a) : R(12, a - 11); if (b < 10) continue; if (plus ? a % 10 + b % 10 >= 10 && a + b < 100 : b % 10 > a % 10) break; }
          else { a = plus ? R(124, 868) : R(312, 960); b = plus ? R(16, 89) : R(16, 89); if (plus ? a % 10 + b % 10 >= 10 && a + b < 1000 : b % 10 > a % 10 && a - b > 100) break; }
        }
        const r = plus ? a + b : a - b, u1 = a % 10, u2 = b % 10, steps = [];
        if (plus) {
          const us = u1 + u2;
          steps.push(us >= 10 ? w(`Единицы: ${u1} + ${u2} = ${us}, пишем ${us - 10}, 1 в уме`, `Ones: ${u1} + ${u2} = ${us}, write ${us - 10}, carry 1`) : w(`Единицы: ${u1} + ${u2} = ${us}`, `Ones: ${u1} + ${u2} = ${us}`));
          const t1 = Math.floor(a / 10), t2 = Math.floor(b / 10), c = us >= 10 ? 1 : 0;
          steps.push(w(`${a >= 100 ? 'Дальше' : 'Десятки'}: ${t1} + ${t2}${c ? ' + 1' : ''} = ${t1 + t2 + c}`, `${a >= 100 ? 'Then' : 'Tens'}: ${t1} + ${t2}${c ? ' + 1' : ''} = ${t1 + t2 + c}`), `= ${r}`);
        } else {
          const bor = u2 > u1;
          steps.push(bor ? w(`Единицы: из ${u1} не вычесть ${u2} — занимаем десяток: ${u1 + 10} − ${u2} = ${u1 + 10 - u2}`, `Ones: can't take ${u2} from ${u1} — borrow a ten: ${u1 + 10} − ${u2} = ${u1 + 10 - u2}`) : w(`Единицы: ${u1} − ${u2} = ${u1 - u2}`, `Ones: ${u1} − ${u2} = ${u1 - u2}`));
          const t1 = Math.floor(a / 10) - (bor ? 1 : 0), t2 = Math.floor(b / 10);
          steps.push(a >= 100 ? w(`Дальше: ${t1} − ${t2} = ${t1 - t2}`, `Then: ${t1} − ${t2} = ${t1 - t2}`) : w(`Десятки: ${t1} − ${t2} = ${t1 - t2}`, `Tens: ${t1} − ${t2} = ${t1 - t2}`), `= ${r}`);
        }
        const carryTrap = plus ? r - 10 : r + 10;
        return { q: `${a} ${plus ? '+' : '−'} ${b}`, a: r, col: true, op: plus ? '+' : '−', x: a, y: b, steps, traps: [carryTrap, r + 1, r - 1] };
      },
    };
    const t = topic === 'mix' ? pick(['add', 'sub', 'mul', 'div']) : (G[topic] ? topic : 'add');
    const p = G[t]();
    p.form = p.form || 'expr'; p.topic = topic; p.kind = t;
    return p;
  }

  function choices(p, n, rnd) {
    rnd = rnd || Math.random;
    const a = p.a, out = [a], seen = new Set([a]);
    const ok = v => Number.isInteger(v) && v >= 0 && !seen.has(v);
    const add = v => { if (out.length < n && ok(v)) { seen.add(v); out.push(v); } };
    (p.traps || []).forEach(add);
    const sp = Math.max(3, Math.round(Math.abs(a) * 0.2));
    for (let g = 0; out.length < n && g < 400; g++) add(a + (rnd() < 0.3 ? (rnd() < 0.5 ? 10 : -10) : Math.round((rnd() * 2 - 1) * sp)));
    for (let k = 1; out.length < n; k++) add(a + k);
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }

  const api = { TOPICS, make, choices };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MathGen = api;
})(typeof self !== 'undefined' ? self : this);
