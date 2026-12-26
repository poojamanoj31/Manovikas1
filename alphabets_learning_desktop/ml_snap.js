/* Your recorded strokes give only the writing order and direction.
 * The dots are always drawn on the original clean lines (trace_shapes_ml.js). */
function mlResample(pts, gap) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
    for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }
  return out;
}
const mlDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function mlGraph(shape) {
  const P = [], E = [];
  const link = (i, j) => { const d = mlDist(P[i], P[j]); E[i].push([j, d]); E[j].push([i, d]); };
  shape.forEach(st => mlResample(st, 1.5).forEach((p, k) => {
    P.push(p); E.push([]);
    if (k) link(P.length - 2, P.length - 1);
  }));
  for (let i = 0; i < P.length; i++)                     // join lines where they meet
    for (let j = i + 3; j < P.length; j++) if (mlDist(P[i], P[j]) < 1.8) link(i, j);
  return { P, E };
}

function mlPaths(G, from, limit) {                        // shortest distances along the lines
  const dist = new Map([[from, 0]]), prev = new Map(), open = [from];
  while (open.length) {
    let m = 0;
    for (let k = 1; k < open.length; k++) if (dist.get(open[k]) < dist.get(open[m])) m = k;
    const i = open.splice(m, 1)[0];
    for (const [j, d] of G.E[i]) {
      const t = dist.get(i) + d;
      if (t > limit || (dist.has(j) && dist.get(j) <= t)) continue;
      if (!dist.has(j)) open.push(j);
      dist.set(j, t); prev.set(j, i);
    }
  }
  return { dist, prev };
}

function mlSnapStroke(G, stroke) {
  const S = mlResample(stroke, 4).filter((p, i, a) => !i || i === a.length - 1 || mlDist(p, a[i - 1]) > 1);
  const steps = S.map(p => {
    let c = G.P.map((q, i) => [i, mlDist(p, q)]).sort((a, b) => a[1] - b[1]);
    const near = c.filter(x => x[1] < 14).filter((x, k) => k % 2 === 0).slice(0, 24);
    return (near.length ? near : c.slice(0, 1)).map(([i, d]) => ({ i, cost: d * d / 32, back: null, path: null }));
  });
  for (let t = 1; t < S.length; t++) {
    const gap = mlDist(S[t - 1], S[t]), from = steps[t - 1].map(a => mlPaths(G, a.i, gap * 3 + 14));
    steps[t].forEach(b => {
      let best = Infinity;
      steps[t - 1].forEach((a, k) => {
        const d = from[k].dist.get(b.i);
        const v = a.cost + (d === undefined ? 40 : Math.abs(d - gap) / 2);
        if (v < best) { best = v; b.back = a; b.path = d === undefined ? null : from[k].prev; }
      });
      b.cost += best;
    });
  }
  let node = steps[steps.length - 1].reduce((a, b) => (b.cost < a.cost ? b : a));
  const ids = [node.i];
  while (node.back) {
    if (node.path) { let j = node.i; while (j !== node.back.i) { j = node.path.get(j); ids.push(j); } }
    else ids.push(node.back.i);
    node = node.back;
  }
  ids.reverse();
  const out = [];
  for (let k = 0; k < ids.length; k++) {
    out.push(ids[k]);
    for (let m = 4; m > 0; m--) if (ids[k + m] === ids[k]) { k += m; break; }
  }
  return out.map(i => G.P[i].map(v => Math.round(v * 10) / 10));
}

function mlSnap(shape, strokes) {
  if (JSON.stringify(shape) === JSON.stringify(strokes)) return shape;
  const G = mlGraph(shape);
  return strokes.map(st => mlSnapStroke(G, st)).filter(st => st.length > 1);
}
