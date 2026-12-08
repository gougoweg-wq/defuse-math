/* Уравнения для кампании «Обезвредь бомбу» (12 бомб, 7–9 класс). Работает в браузере (window.EqGen) и в node.
   EqGen.make(gen, lang, rnd?) -> {eq, a, kind, steps:[...], ask?, text?, sys?, neg?} */
(function (root) {
  'use strict';
  const LEVELS = [
    { gen: 'brackets', t: 150, ru: 'Скобки', en: 'Brackets' },
    { gen: 'both', t: 150, ru: 'x с двух сторон', en: 'x on both sides' },
    { gen: 'twoBr', t: 200, ru: 'Скобки с двух сторон', en: 'Brackets both sides' },
    { gen: 'frac', t: 200, ru: 'Дроби', en: 'Fractions' },
    { gen: 'boss', t: 180, ru: 'Финал I', en: 'Boss I' },
    { gen: 'minusBr', t: 220, ru: 'Минус перед скобкой', en: 'Minus before brackets' },
    { gen: 'fracHard', t: 260, ru: 'Хитрые дроби', en: 'Tricky fractions' },
    { gen: 'word', t: 280, ru: 'Задачи', en: 'Word problems' },
    { gen: 'system', t: 280, ru: 'Системы', en: 'Systems' },
    { gen: 'hard', t: 240, ru: 'Хардкор', en: 'Hardcore' },
    { gen: 'quad', t: 240, ru: 'Квадратные (Виет)', en: 'Quadratics (Vieta)' },
    { gen: 'viet', t: 260, ru: 'Виет: хитрости', en: 'Vieta tricks' },
  ];

  function make(genName, lang, rnd) {
    rnd = rnd || Math.random;
    const R = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const pick = a => a[Math.floor(rnd() * a.length)];
    const w = (ru, en) => (lang === 'en' ? en : ru);
    const num = n => (n < 0 ? '−' + (-n) : String(n));
    const sg = n => (n < 0 ? ' − ' + (-n) : ' + ' + n);
    const co = k => (k === 1 ? 'x' : k + 'x');
    const br = (a, b) => (a === 1 ? '' : a) + '(x' + sg(b) + ')';
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    const lin = (k, c) => { let s = k === 0 ? '' : k === 1 ? 'x' : k === -1 ? '−x' : (k < 0 ? '−' + (-k) : k) + 'x'; if (c) s += s ? (c < 0 ? ' − ' + (-c) : ' + ' + c) : num(c); else if (!s) s = '0'; return s; };
    const lin2 = (a, b) => { let s = a === 1 ? 'x' : a === -1 ? '−x' : num(a) + 'x'; s += b < 0 ? ' − ' + (b === -1 ? '' : -b) + 'y' : ' + ' + (b === 1 ? '' : b) + 'y'; return s; };
    const quadEq = (b, c) => { let s = 'x²'; if (b) s += b === 1 ? ' + x' : b === -1 ? ' − x' : b < 0 ? ' − ' + (-b) + 'x' : ' + ' + b + 'x'; if (c != null) { if (c) s += c < 0 ? ' − ' + (-c) : ' + ' + c; s += ' = 0'; } return s; };
    const yrs = n => { if (lang === 'en') return n + (n === 1 ? ' year' : ' years'); const d = n % 10, h = n % 100; return n + ' ' + (d === 1 && h !== 11 ? 'год' : d >= 2 && d <= 4 && (h < 12 || h > 14) ? 'года' : 'лет'); };
    const div = k => (k < 0 ? '(' + num(k) + ')' : num(k));
    const OPEN = w('Раскрой скобки: ', 'Expand the brackets: '), MOVE = w('Иксы влево, числа вправо: ', 'x-terms left, numbers right: '), MOVEN = w('Перенеси число: ', 'Move the number: ');
    const G = {
      brackets() { const x = R(1, 12), a = R(2, 6), b = pick([R(1, 9), -R(1, Math.min(9, x - 1 || 1))]); const c = a * (x + b);
        return { eq: br(a, b) + ' = ' + c, a: x, kind: 'brackets', steps: [OPEN + co(a) + sg(a * b) + ' = ' + c, MOVEN + co(a) + ' = ' + c + (a * b < 0 ? ' + ' + (-a * b) : ' − ' + a * b) + ' = ' + (c - a * b), 'x = ' + (c - a * b) + ' : ' + a + ' = ' + x] }; },
      both() { const x = R(1, 12), c = R(1, 5), a = c + R(2, 5), b = R(1, 15), d = (a - c) * x + b;
        return { eq: co(a) + sg(b) + ' = ' + co(c) + sg(d), a: x, kind: 'both', steps: [MOVE + co(a) + ' − ' + co(c) + ' = ' + d + ' − ' + b, co(a - c) + ' = ' + (d - b), 'x = ' + (d - b) + ' : ' + (a - c) + ' = ' + x] }; },
      twoBr() { for (;;) { const x = R(1, 10), c = R(2, 4), a = c + R(2, 3), b = R(-3, 6) || 2; const L = a * (x + b), d = (L - c * x) / c;
        if (!Number.isInteger(d) || d === 0) continue; const k = a - c, rhs = c * d - a * b;
        return { eq: br(a, b) + ' = ' + br(c, d), a: x, kind: 'twoBr', steps: [w('Раскрой обе скобки: ', 'Expand both brackets: ') + co(a) + sg(a * b) + ' = ' + co(c) + sg(c * d), MOVE + co(a) + ' − ' + co(c) + ' = ' + (c * d) + (a * b < 0 ? ' + ' + (-a * b) : ' − ' + a * b), co(k) + ' = ' + rhs, 'x = ' + rhs + ' : ' + k + ' = ' + x] }; } },
      frac() { for (;;) { if (rnd() < .5) { const x = R(1, 12), b = pick([2, 3, 4, 5]), a = R(1, 9); const c = (x + a) / b; if (!Number.isInteger(c)) continue;
          return { eq: '(x + ' + a + ') / ' + b + ' = ' + c, a: x, kind: 'frac', steps: [w('Умножь обе части на ', 'Multiply both sides by ') + b + ': x + ' + a + ' = ' + (b * c), 'x = ' + (b * c) + ' − ' + a + ' = ' + x] }; }
        const x = R(2, 12), b = pick([2, 3, 4]), dd = b + pick([2, 3]), a = R(1, 8); const c2 = (dd * (x + a)) / b - x; if (!Number.isInteger(c2) || c2 <= 0 || c2 === a) continue;
        return { eq: '(x + ' + a + ') / ' + b + ' = (x + ' + c2 + ') / ' + dd, a: x, kind: 'frac', steps: [w('Крест-накрест: ', 'Cross-multiply: ') + dd + '(x + ' + a + ') = ' + b + '(x + ' + c2 + ')', OPEN + co(dd) + ' + ' + dd * a + ' = ' + co(b) + ' + ' + b * c2, MOVE + co(dd - b) + ' = ' + (b * c2 - dd * a), 'x = ' + (b * c2 - dd * a) + ' : ' + (dd - b) + ' = ' + x] }; } },
      boss() { return G[pick(['both', 'twoBr', 'frac', 'twoBr'])](); },
      minusBr() { const x = pick([R(-6, -1), R(1, 10)]), b = R(2, 5), c = pick([R(-5, -1), R(1, 6)]), a = R(1, 20), d = R(1, 4); const e = a - b * (x - c) - d * x; const k = -(b + d), rhs = e - (a + b * c);
        return { eq: a + ' − ' + b + '(x' + sg(-c) + ') = ' + lin(d, e), a: x, kind: 'minusBr', neg: true, steps: [w('Раскрой скобки, минус меняет знаки: ', 'Expand; the minus flips the signs: ') + a + ' − ' + b + 'x' + sg(b * c) + ' = ' + lin(d, e), w('Сложи числа слева: ', 'Add the numbers on the left: ') + lin(-b, a + b * c) + ' = ' + lin(d, e), MOVE + lin(k, 0) + ' = ' + num(rhs), 'x = ' + num(rhs) + ' : ' + div(k) + ' = ' + num(x)] }; },
      fracHard() { for (;;) { if (rnd() < .6) { const x = pick([R(-5, -1), R(1, 9)]), ms = pick([[2, 3], [3, 2], [2, 5], [5, 2], [3, 4], [4, 3]]), m = ms[0], n = ms[1], pp = R(1, 4), r = R(1, 4), q = R(-6, 8); const k = n * pp - m * r; const s2 = n * (pp * x + q) / m - r * x;
          if (Math.abs(k) < 2 || !Number.isInteger(s2)) continue;
          return { eq: '(' + lin(pp, q) + ') / ' + m + ' = (' + lin(r, s2) + ') / ' + n, a: x, kind: 'fracHard', neg: true, steps: [w('Крест-накрест: ', 'Cross-multiply: ') + n + '(' + lin(pp, q) + ') = ' + m + '(' + lin(r, s2) + ')', OPEN + lin(n * pp, n * q) + ' = ' + lin(m * r, m * s2), MOVE + lin(k, 0) + ' = ' + num(m * s2 - n * q), 'x = ' + num(m * s2 - n * q) + ' : ' + div(k) + ' = ' + num(x)] }; }
        const [a, b] = pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 6], [4, 5]]); const L = a * b / gcd(a, b); const x = R(1, 5) * L; const c = x / a + x / b; const k = L / a + L / b;
        return { eq: 'x/' + a + ' + x/' + b + ' = ' + c, a: x, kind: 'fracHard', steps: [w('Умножь всё на ', 'Multiply everything by ') + L + ': ' + lin(L / a, 0) + ' + ' + lin(L / b, 0) + ' = ' + c * L, lin(k, 0) + ' = ' + c * L, 'x = ' + c * L + ' : ' + k + ' = ' + x] }; } },
      word() { for (;;) { const t = pick([
          () => { const x = R(5, 40), S = 3 * x + 3; return { eq: w('Сумма трёх последовательных чисел равна ' + S + '. Найди меньшее из них.', 'Three consecutive numbers add up to ' + S + '. Find the smallest.'), a: x, steps: [w('Пусть меньшее — x, тогда числа x, x + 1, x + 2', 'Let the smallest be x: x, x + 1, x + 2'), 'x + (x + 1) + (x + 2) = ' + S, '3x + 3 = ' + S + ', 3x = ' + (S - 3), 'x = ' + (S - 3) + ' : 3 = ' + x] }; },
          () => { const x = R(6, 15), k = R(2, 8), S = 2 * x + k; return { eq: w('Брат старше сестры на ' + yrs(k) + '. Вместе им ' + yrs(S) + '. Сколько лет сестре?', 'A brother is ' + yrs(k) + ' older than his sister. Together they are ' + yrs(S) + ' old. How old is the sister?'), a: x, steps: [w('Сестре x лет, брату x + ' + k, 'Sister x, brother x + ' + k), 'x + (x + ' + k + ') = ' + S, '2x = ' + S + ' − ' + k + ' = ' + (S - k), 'x = ' + (S - k) + ' : 2 = ' + x] }; },
          () => { const wd = R(3, 20), k = R(2, 10), P = 4 * wd + 2 * k; return { eq: w('Периметр прямоугольника ' + P + ' см. Длина на ' + k + ' см больше ширины. Найди ширину.', 'A rectangle has perimeter ' + P + ' cm. Its length is ' + k + ' cm more than its width. Find the width.'), a: wd, steps: [w('Ширина x, длина x + ' + k, 'Width x, length x + ' + k), '2(x + x + ' + k + ') = ' + P, '4x + ' + 2 * k + ' = ' + P + ', 4x = ' + (P - 2 * k), 'x = ' + (P - 2 * k) + ' : 4 = ' + wd] }; },
          () => { const x = R(2, 15), a = R(3, 6), b = R(1, 10), c = (a - 1) * x - b; if (c <= 0) return null; return { eq: w('Задумали число, умножили на ' + a + ' и отняли ' + b + '. Получилось столько же, сколько если к числу прибавить ' + c + '. Что за число?', 'A number is multiplied by ' + a + ' and ' + b + ' is taken away. That gives the same as adding ' + c + ' to the number. What is the number?'), a: x, steps: [a + 'x − ' + b + ' = x + ' + c, a + 'x − x = ' + c + ' + ' + b, (a - 1) + 'x = ' + (c + b), 'x = ' + (c + b) + ' : ' + (a - 1) + ' = ' + x] }; },
          () => { const s = R(5, 12), t = R(1, 10), f = 3 * s + 2 * t; return { eq: w('Отцу ' + yrs(f) + ', сыну ' + yrs(s) + '. Через сколько лет отец будет ровно в 3 раза старше сына?', 'A father is ' + yrs(f) + ' old, his son is ' + yrs(s) + '. In how many years will the father be exactly 3 times as old?'), a: t, steps: [w('Через x лет: отцу ' + f + ' + x, сыну ' + s + ' + x', 'In x years: father ' + f + ' + x, son ' + s + ' + x'), f + ' + x = 3(' + s + ' + x)', f + ' + x = ' + 3 * s + ' + 3x, ' + (f - 3 * s) + ' = 2x', 'x = ' + (f - 3 * s) + ' : 2 = ' + t] }; },
        ])(); if (!t) continue; t.kind = 'word'; t.text = true; t.ask = w('Ответ — одно число', 'The answer is one number'); return t; } },
      system() { const x = pick([R(-5, -1), R(1, 8)]), y = R(-5, 8), a = R(1, 4), b = R(1, 4), d = R(1, 4), e = R(1, 4); const c = a * x + b * y, f = d * x - e * y, k = a * e + d * b;
        const l1 = lin2(a, b) + ' = ' + num(c), l2 = lin2(d, -e) + ' = ' + num(f);
        const mulTxt = e === 1 && b === 1 ? w('Уравнения уже готовы к сложению: ', 'They are ready to add: ') : e === 1 ? w('Умножим второе на ', 'Multiply the 2nd by ') + b + ': ' : b === 1 ? w('Умножим первое на ', 'Multiply the 1st by ') + e + ': ' : w('Умножим первое на ' + e + ', второе на ' + b + ': ', 'Multiply the 1st by ' + e + ', the 2nd by ' + b + ': ');
        return { eq: l1 + '\n' + l2, a: x, kind: 'system', sys: true, neg: true, ask: w('Найди x', 'Find x'), steps: [mulTxt + lin2(a * e, b * e) + ' = ' + num(c * e) + w(' и ', ' and ') + lin2(d * b, -e * b) + ' = ' + num(f * b), w('Сложим — y пропадает: ', 'Add them, y cancels: ') + lin(k, 0) + ' = ' + num(c * e + f * b), 'x = ' + num(c * e + f * b) + ' : ' + k + ' = ' + num(x)] }; },
      hard() { return G[pick(['minusBr', 'fracHard', 'system', 'minusBr', 'word'])](); },
      quad() { for (;;) { const r1 = R(-9, 9), r2 = R(-9, 9); if (r1 === r2 || (r1 === 0 && r2 === 0)) continue; const S = r1 + r2, P = r1 * r2; const big = rnd() < .5; const ans = big ? Math.max(r1, r2) : Math.min(r1, r2); const lo = Math.min(r1, r2), hi = Math.max(r1, r2);
        const sgn = P < 0 ? w(' (знаки разные)', ' (opposite signs)') : P > 0 && S < 0 ? w(' (оба отрицательные)', ' (both negative)') : P > 0 ? w(' (оба положительные)', ' (both positive)') : '';
        return { eq: quadEq(-S, P), a: ans, kind: 'quad', neg: true, ask: big ? w('Найди больший корень', 'Find the larger root') : w('Найди меньший корень', 'Find the smaller root'),
          steps: [w('По теореме Виета: ', 'By Vieta: ') + 'x₁ + x₂ = ' + num(S) + ', x₁ · x₂ = ' + num(P), w('Подбери два числа: произведение ', 'Find two numbers: product ') + num(P) + w(', сумма ', ', sum ') + num(S) + sgn, w('Корни: ', 'Roots: ') + num(lo) + w(' и ', ' and ') + num(hi) + ' → ' + num(ans)] }; } },
      viet() { const r1 = pick([R(-8, -1), R(1, 9)]); let r2 = pick([R(-8, -1), R(1, 9)]); if (r2 === r1) r2 = r1 + R(1, 4); if (r2 === 0) r2 = r1 + 5; const S = r1 + r2, P = r1 * r2; const v = R(0, 2);
        if (v === 0) return { eq: w('Один корень уравнения ', 'One root of ') + quadEq(-S, P) + w(' равен ', ' is ') + num(r1) + w('. Найди второй корень.', '. Find the other root.'), a: r2, kind: 'viet', text: true, neg: true, ask: w('Второй корень', 'Other root'), steps: [w('По Виету сумма корней: ', 'By Vieta the roots add up to: ') + 'x₁ + x₂ = ' + num(S), num(r1) + ' + x₂ = ' + num(S), 'x₂ = ' + num(S) + (r1 < 0 ? ' + ' + (-r1) : ' − ' + r1) + ' = ' + num(r2)] };
        if (v === 1) return { eq: w('Уравнение ', 'The equation ') + quadEq(-S, null) + ' + c = 0' + w(' имеет корень ', ' has a root ') + num(r1) + w('. Найди c.', '. Find c.'), a: P, kind: 'viet', text: true, neg: true, ask: 'c =', steps: [w('Сумма корней ', 'Sum of roots ') + num(S) + w(', значит второй корень ', ', so the other root is ') + num(S) + (r1 < 0 ? ' + ' + (-r1) : ' − ' + r1) + ' = ' + num(r2), w('По Виету c — произведение корней', 'By Vieta, c is the product of the roots'), 'c = ' + num(r1) + ' · ' + div(r2) + ' = ' + num(P)] };
        return { eq: w('Уравнение ', 'The equation ') + 'x² + bx ' + (P < 0 ? '− ' + (-P) : '+ ' + P) + ' = 0' + w(' имеет корень ', ' has a root ') + num(r1) + w('. Найди b.', '. Find b.'), a: -S, kind: 'viet', text: true, neg: true, ask: 'b =', steps: [w('Произведение корней ', 'Product of roots ') + num(P) + w(', значит второй корень ', ', so the other root is ') + num(P) + ' : ' + div(r1) + ' = ' + num(r2), w('Сумма корней ', 'Sum of roots ') + num(r1) + ' + ' + div(r2) + ' = ' + num(S) + w(', а по Виету она равна −b', ', and by Vieta it equals −b'), 'b = ' + num(-S)] }; },
    };
    const t = G[genName]();
    if (lang === 'en') t.steps = t.steps.map(x => x.replace(/ : /g, ' ÷ '));
    return t;
  }
  const api = { LEVELS, make };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.EqGen = api;
})(typeof self !== 'undefined' ? self : this);
