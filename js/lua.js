export function desenharLua(canvas) {
  const g = canvas.getContext('2d'), S = canvas.width, r = S / 2 - 4, im = g.createImageData(S, S);
  const h = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v) };
  const n = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a *= a * (3 - 2 * a); b *= b * (3 - 2 * b);
    return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b };
  const fbm = (x, y) => n(x, y) * .5 + n(x * 2.1, y * 2.1) * .27 + n(x * 4.3, y * 4.3) * .15 + n(x * 9, y * 9) * .08;
  const crateras = Array.from({ length: 110 }, (_, i) => { const a = h(i, 1) * 6.283, d = Math.sqrt(h(i, 2)) * .97; return [Math.cos(a) * d, Math.sin(a) * d, .012 + .07 * h(i, 3) ** 4] });
  const relevo = (X, Y) => { let v = 0; for (const [cx, cy, R] of crateras) { const dx = X - cx, dy = Y - cy; if (Math.abs(dx) > R * 1.4 || Math.abs(dy) > R * 1.4) continue;
    const q = Math.hypot(dx, dy) / R; if (q < 1) v += dx / R * .22 - .05; else if (q < 1.35) v += .16 * (1.35 - q) / .35 } return v };
  const el = 106 * Math.PI / 180, L = [-Math.sin(el), 0, -Math.cos(el)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const X = (x - S / 2) / r, Y = (y - S / 2) / r, d = Math.hypot(X, Y), o = (y * S + x) * 4;
    if (d > 1.01) continue;
    const Z = Math.sqrt(Math.max(0, 1 - d * d)), luz = Math.pow(Math.max(0, X * L[0] + Z * L[2]), .55);
    const mar = Math.min(1, Math.max(0, (fbm(X * 1.7 + 8.3, Y * 1.7 + 3.1) - .47) * 7)), gr = fbm(X * 9 + 2, Y * 9 + 5);
    const b = (1 - .34 * mar) * (.78 + .32 * gr + relevo(X, Y)) * luz;
    im.data[o] = 38 + 217 * b; im.data[o + 1] = 29 + 208 * b; im.data[o + 2] = 80 + 130 * b;
    im.data[o + 3] = 255 * Math.min(1, Math.max(0, (1 - d) * r));
  }
  g.putImageData(im, 0, 0);
}
