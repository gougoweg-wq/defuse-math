// node test/eqgen.test.mjs — ответы уравнений пересчитываются заново по тексту задания (перебором), а не берутся из генератора
import { createRequire } from 'module';
const E = createRequire(import.meta.url)('../eqgen.js');
const js = s => s.replace(/−/g, '-').replace(/x²/g, '(x*x)').replace(/(\d)\(/g, '$1*(').replace(/(\d)([xy])/g, '$1*$2').replace(/\)\(/g, ')*(');
const roots = (expr, lo = -60, hi = 300) => { const [l, r] = js(expr).split('='); const f = new Function('x', `return (${l})-(${r})`); const out = []; for (let x = lo; x <= hi; x++) if (Math.abs(f(x)) < 1e-9) out.push(x); return out; };
function check(lv, p, lang) {
  const g = lv.gen, q = p.eq;
  if (p.kind === 'system') { const [e1, e2] = q.split('\n').map(s => { const [l, r] = js(s).split('='); return new Function('x', 'y', `return (${l})-(${r})`); }); const sols = []; for (let x = -30; x <= 30; x++) for (let y = -30; y <= 30; y++) if (!e1(x, y) && !e2(x, y)) sols.push(x); return sols.length === 1 && sols[0] === p.a; }
  if (p.kind === 'quad') { const r = roots(q, -30, 30); return r.length === 2 && p.a === (/larger|больший/.test(p.ask) ? Math.max(...r) : Math.min(...r)); }
  if (p.kind === 'viet') { const r1 = +(js(q).match(/(?:is|has a root|равен|имеет корень) (-?\d+)/)[1]);
    if (/other root|второй корень/.test(q)) { const e = q.match(/(x² .*= 0)/)[1]; const r = roots(e, -30, 30); return r.length === 2 && r.includes(r1) && r.find(v => v !== r1) === p.a || (r.length === 1 && false); }
    if (/Find c|Найди c/.test(q)) { const bx = q.match(/x² ([+−]) (\d*)x/); const b = bx ? (bx[1] === '−' ? -1 : 1) * (bx[2] === '' ? 1 : +bx[2]) : 0; return p.a === -(r1 * r1 + b * r1); }
    const c = +js(q).match(/bx ([+-] \d+)/)[1].replace(' ', ''); return p.a === -(r1 * r1 + c) / r1; }
  if (p.kind === 'word') { const n = (js(q).match(/-?\d+/g) || []).map(Number);
    if (/consecutive|последовательных/.test(q)) return 3 * p.a + 3 === n[0];
    if (/brother|Брат/.test(q)) return p.a + (p.a + n[0]) === n[1];
    if (/perimeter|Периметр/.test(q)) return 2 * (p.a + p.a + n[1]) === n[0];
    if (/multiplied|Задумали/.test(q)) return n[0] * p.a - n[1] === p.a + n[2];
    if (/father|Отцу/.test(q)) return n[0] + p.a === 3 * (n[1] + p.a);
    return false; }
  const r = roots(q); return r.length === 1 && r[0] === p.a;
}
let n = 0, fails = 0;
for (const lang of ['ru', 'en']) for (const lv of E.LEVELS) for (let i = 0; i < 400; i++) {
  const p = E.make(lv.gen, lang); n++;
  let ok = false; try { ok = check(lv, p, lang); } catch (e) { ok = false; }
  if (!ok || !Number.isInteger(p.a) || !p.steps.length || p.steps.some(s => /undefined|NaN/.test(s))) { fails++; if (fails < 12) console.log('BAD', lang, lv.gen, JSON.stringify(p.eq), p.a, p.ask || ''); }
  if (lang === 'en' && [p.eq, p.ask || '', ...p.steps].some(s => /[а-яё]/i.test(s))) { fails++; if (fails < 12) console.log('ru in en', lv.gen, p.eq, p.steps); }
}
for (const lv of E.LEVELS) { const p = E.make(lv.gen, 'ru'); console.log(lv.gen.padEnd(9), JSON.stringify(p.eq).slice(0, 70), '→', p.a); }
console.log(fails ? `FAIL ${fails}` : `OK ${n} equations`); process.exit(fails ? 1 : 0);
