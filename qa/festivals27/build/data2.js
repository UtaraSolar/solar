  } else if (theme === 'merdeka') {
    const wide = phone ? 58 : 84, high = phone ? 28 : 42;
    for (let i = 0; i < wide; i++) for (let j = 0; j < high; j++) add(0, (i + .5) / wide, (j + .5) / high, 0);
    for (let i = 0; i < 190 * share; i++) add(1, 0, 0, 0);
    for (const [x, top, half] of [[608, 62, 14], [654, 62, 14], [553, 100, 10]]) { for (let i = 0; i < 70 * share; i++) { const v = rnd(); add(2, (x + (rnd() - .5) * 2 * half * (.35 + .65 * v)) / 900, (top + (205 - top) * v) / 260, 0); } }
    add(2, 608 / 900, 50 / 260, 1); add(2, 654 / 900, 50 / 260, 1); add(2, 556 / 900, 32 / 260, 1);
    for (let s = 0; s < 3; s++) for (let i = 0; i < 90 * share; i++) { const a = rnd() * 6.2832; for (let j = 0; j < 5; j++) add(3, s, Math.cos(a), Math.sin(a)); }
    for (let i = 0; i < 260 * share; i++) add(4, 0, 0, 0);
  } else if (theme === 'midautumn') {
    // The rabbit is traced along its outline, facing right.
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    for (const [d, dense] of [['M-20 12C-24 2 -14 -9 0 -8C5 -8 8 -10 10 -14C5 -22 -4 -34 -1 -39C4 -41 11 -28 14 -20C15 -30 17 -40 21 -40C26 -38 21 -24 19 -18C27 -16 32 -9 29 -4C26 0 20 0 17 2C18 7 17 12 14 14H20Q23 17 20 18H-14C-19 18 -20 15 -20 12', 2.6], ['M-26 8A4.400 4.400 0 1 0 -18 8', 2.4], ['M-12 16Q-12 4 0 6M23 -10h1', 1.6]]) {
      line.setAttribute('d', d); const long = line.getTotalLength(), n = Math.round(long * dense);
      for (let i = 0; i < n; i++) { const q = line.getPointAtLength(long * i / n); add(0, q.x + (rnd() - .5) * .8, q.y + (rnd() - .5) * .8, 0); }
    }
    for (let i = 0; i < 240 * share; i++) { const a = rnd() * 6.2832, r = Math.sqrt(rnd()); add(0, -2 + Math.cos(a) * 16 * r, 5 + Math.sin(a) * 11 * r, 1); if (i % 3 === 0) add(0, 20 + Math.cos(a) * 8 * r, -9 + Math.sin(a) * 7 * r, 1); }
    [[1, 240], [2, 260], [3, 90], [5, 300], [6, 200]].forEach(([k, n]) => { for (let i = 0; i < n * share; i++) add(k, 0, 0, 0); });
    [[.02, .50], [.21, .575], [.40, .79], [.59, .535], [.78, .86], [.93, .625]].forEach(([at, x]) => { add(4, at, x, 0); for (let i = 0; i < 22; i++) add(4, at, x, 1); });
    [[.522, .192], [.578, .277], [.796, .177], [.849, .369], [.902, .131]].forEach((l, i) => add(7, ...l, i));
