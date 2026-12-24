  } else if (theme === 'haji') {
    // Each star is drawn five times along its own arc, so the turning leaves a short trail.
    for (let i = 0; i < 210 * share; i++) { const own = [rnd(), rnd(), rnd(), rnd()]; for (let j = 0; j < 5; j++) data.push(...own, 0, j / 5, 0, 0); }
    [[1, 520], [3, 130], [4, 260], [5, 130]].forEach(([k, n]) => { for (let i = 0; i < n * share; i++) add(k, 0, 0, 0); });
    for (const x of [586, 604, 617, 655, 668, 686]) add(2, x / 900, 184 / 260, .34); add(2, 636 / 900, 180 / 260, .16); add(2, 636 / 900, 182 / 260, .5);
    for (const [x, y] of [[494, 56], [744, 72], [862, 96]]) add(2, x / 900, y / 260, .15);
  } else if (theme === 'wesak') {
    for (const [row, angles, n] of [[0, [-1.30, -.88, -.44, 0, .44, .88, 1.30], 120], [1, [-1.05, -.62, -.21, .21, .62, 1.05], 90]]) for (const a of angles) for (let i = 0; i < n * share; i++) add(0, a, row, 0);
    [[1, 110], [2, 220], [3, 90], [5, 260], [6, 190]].forEach(([k, n]) => { for (let i = 0; i < n * share; i++) add(k, 0, 0, 0); });
    [[.04, .830], [.30, .812], [.52, .842], [.78, .820]].forEach(([at, y]) => { add(4, at, y, 0); for (let i = 0; i < 20; i++) { add(4, at, y, 1); if (i % 2) add(4, at, y, 2); } });
    for (let n = 0; n < 3; n++) for (let i = 0; i < 90 * share; i++) add(7, n / 3, 0, 0);
