// node test/gen.test.mjs — независимая проверка: ответ пересчитывается по ТЕКСТУ задания, а не берётся из генератора
import { createRequire } from 'module';
const G = createRequire(import.meta.url)('../gen.js');
function solveText(q) {
  let m; q = q.replace(/−/g, '-');
  if ((m = q.match(/^(\d+) ([+\-×÷]) (\d+)$/))) { const a = +m[1], b = +m[3]; return { '+': a + b, '-': a - b, '×': a * b, '÷': a / b }[m[2]]; }
  if ((m = q.match(/^(\d+)\/(\d+) (от|of) (\d+)$/))) return +m[4] * +m[1] / +m[2];
  if ((m = q.match(/^(\d+)% (от|of) (\d+)$/))) return +m[3] * +m[1] / 100;
  if ((m = q.match(/^(\d+) - (\d+)%$/))) return +m[1] * (100 - +m[2]) / 100;
  if (q.includes('x')) { // перебор корня
    const f = q.replace(/(\d)x/g, '$1*x').replace(/(\d)\(/g, '$1*(').replace(/÷/g, '/');
    const [l, r] = f.split('='); const roots = [];
    for (let x = -50; x <= 500; x++) if (Math.abs(eval(l) - eval(r)) < 1e-9) roots.push(x);
    return roots.length === 1 ? roots[0] : NaN;
  }
  return NaN;
}
let n = 0, fails = 0;
for (const lang of ['ru', 'en']) for (const t of G.TOPICS) for (let d = 0; d < 3; d++) {
  for (let i = 0; i < 500; i++) {
    const p = G.make(t, d, lang, undefined, i % 3 === 0 ? undefined : (i % 11) / 10); n++;
    const v = solveText(p.q);
    if (!(Number.isInteger(p.a) && p.a >= 0 && v === p.a)) { fails++; if (fails < 15) console.log('BAD', t, d, lang, p.q, p.a, v); }
    if (!p.steps.length || p.steps.some(s => typeof s !== 'string' || /undefined|NaN/.test(s))) { fails++; console.log('steps', t, d, p.steps); }
    if (lang === 'en' && p.steps.concat(p.q).some(s => /[а-яё]/i.test(s))) { fails++; if (fails < 15) console.log('ru in en', t, d, p.q, p.steps); }
    if (!p.steps.join(' ').includes(String(p.a))) { fails++; if (fails < 15) console.log('steps miss answer', t, d, p.q, p.steps); }
    const c = G.choices(p, 4);
    if (c.length !== 4 || new Set(c).size !== 4 || !c.includes(p.a) || c.some(x => !Number.isInteger(x) || x < 0)) { fails++; console.log('choices', t, d, c, p.a); }
  }
  const e = G.make(t, d, lang); if (lang === 'ru') console.log(t.padEnd(5), d, e.q.padEnd(22), '=', e.a, '|', e.steps.join(' ; '));
}
console.log(fails ? `FAIL ${fails}` : `OK ${n} problems`);
process.exit(fails ? 1 : 0);
