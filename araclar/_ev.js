const root = process.argv[2]; const M = require(root + '/www/js/mantik.js'); const B = require('./bot.js'); const bot = B.bot || B;
for (const up of [5, 15, 25]) {
  const G = M.newGame(44, { start: up, dmg: up, rate: up, zirh: up });
  const c = {}; let n = 0, maxA = 0;
  while (n < 6000) { bot(G); M.step(G, 1/60, {}); for (const e of G.events) c[e.type] = (c[e.type] || 0) + 1; G.events.length = 0; maxA = Math.max(maxA, G.arrows.length); n++; if (G.state === 'win' || G.state === 'lose') break; }
  const s = n / 60; const o = {}; for (const k in c) o[k] = +(c[k] / s).toFixed(1);
  console.log('up', up, 'sn', s.toFixed(1), G.state, 'ordu', G.count, 'ok', maxA, JSON.stringify(o));
}
