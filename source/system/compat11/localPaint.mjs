function localPaint(raw, requests, w, keys) {
  if (!requests.length) return [];
  const syntax = model.cueMode === 'syntax',
    masked = model.cueMode !== 'hinted';
  const width = syntax ? 8 : 16;
  const active = new Map();
  function include(j) {
    if (!active.has(j)) active.set(j, active.size);
  }
  for (const { start, end } of requests) {
    for (let d = 1; d <= 4; d++) {
      if (start >= d) include(start - d);
      if (end + d < raw.length) include(end + d);
    }
  }
  const neighborhood = Array.from(active.keys());
  const roles = neighborhood.map((pos) => roleOf(keys[pos]));
  if (masked && !roles.some((x) => x[0])) return requests.map((t) => t.prior);
  const encodeCue = (xs) => layer(layer(xs, w, 'cue.token.0', true), w, 'cue.token.2');
  const build = (x, role) => {
    const v = vector(72);
    v.set(x);
    v.set(role, 64);
    return v;
  };
  const values = encodeCue(neighborhood.map((j, i) => (syntax ? raw[j] : build(raw[j], roles[i]))));
  const features = syntax ? roles : values;
  const center = syntax
    ? requests.map((v) => roleOf(v.key))
    : encodeCue(requests.map((v) => build(model.cueMode === 'blind' ? zeroEmbedding : v.x, roleOf(v.key))));
  const source = slabs(requests.length, 9 * width);
  for (let i = 0; i < requests.length; i++) {
    const { start, end } = requests[i],
      v = source[i];
    v.set(center[i]);
    for (let d = 1; d <= 4; d++) {
      if (start >= d) v.set(features[active.get(start - d)], (5 - d) * width);
      if (end + d < raw.length) v.set(features[active.get(end + d)], (4 + d) * width);
    }
  }
  const hidden = layer(layer(source, w, 'cue.point.0', true), w, 'cue.point.2', true);
  const z = layer(hidden, w, 'cue.point.4');
  return requests.map(({ start, end, prior }, i) => {
    const score = z[i];
    score[0] += model.nullBias;
    let peak = score[0];
    for (let j = 1; j < 9; j++) {
      const k = active.get(j <= 4 ? start + j - 5 : end + j - 4);
      if (k === undefined || (masked && !roles[k][0])) score[j] = -Infinity;
      peak = Math.max(peak, score[j]);
    }
    let mass = 0;
    const mix = vector(3);
    for (let j = 1; j < 9; j++) {
      if (score[j] === -Infinity) continue;
      const value = values[active.get(j <= 4 ? start + j - 5 : end + j - 4)];
      const a = Math.exp(score[j] - peak);
      mass += a;
      for (let d = 0; d < 3; d++) mix[d] += a * (value[d] * 16 + [65, 2, 1][d]);
    }
    const total = mass + Math.exp(score[0] - peak);
    return prior.map((value, d) => value + (model.blend * (mix[d % 3] - mass * value)) / total);
  });
}
