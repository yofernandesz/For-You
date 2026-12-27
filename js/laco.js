const f = n => n.toFixed(1);
export function desenharLaco(t) {
  const s = 1 - t, e = Math.max(s, .02), q = 36 * t;
  const alca = m => {
    const x = v => f(v * m * e), y = v => f(v * (.35 + .65 * e));
    return `<path fill="url(#${m < 0 ? 'fitaA' : 'fitaB'})" d="M0,-10 C${x(38)},${y(-62)} ${x(112)},${y(-112)} ${x(160)},${y(-82)} C${x(196)},${y(-56)} ${x(186)},${y(34)} ${x(150)},${y(48)} C${x(108)},${y(62)} ${x(44)},${y(34)} 0,12Z"/>
    <path fill="url(#dentro)" d="M${x(34)},${y(-8)} C${x(70)},${y(-46)} ${x(116)},${y(-72)} ${x(142)},${y(-56)} C${x(160)},${y(-40)} ${x(152)},${y(12)} ${x(132)},${y(20)} C${x(100)},${y(26)} ${x(66)},${y(12)} ${x(34)},${y(-2)}Z"/>
    <path fill="none" stroke="#ffc2da" stroke-opacity=".6" stroke-width="2" stroke-linecap="round" d="M${x(30)},${y(-38)} C${x(70)},${y(-82)} ${x(118)},${y(-104)} ${x(154)},${y(-78)}"/>`;
  };
  const ponta = (m, comp) => {
    const a = 74 * m * (1 - .55 * t), c = comp + q * 1.6;
    return `<path fill="url(#${m < 0 ? 'fitaB' : 'fitaA'})" d="M${-12 * m},4 C${f(6 * m)},${f(c * .35)} ${f(a * .5)},${f(c * .5)} ${f(a - 20 * m)},${f(c)} L${f(a + 6 * m)},${f(c - 15)} L${f(a + 28 * m)},${f(c - 8)} C${f(a * .85 + 16 * m)},${f(c * .5)} ${f(30 * m)},${f(c * .3)} ${14 * m},2Z"/>`;
  };
  const k = .55 + .45 * s;
  return ponta(-1, 150) + ponta(1, 176) + alca(-1) + alca(1) +
    `<g transform="scale(${f(k * 10) / 10})"><path fill="url(#fitaA)" d="M-25,-23 C-12,-31 14,-31 26,-22 C33,-6 32,12 25,25 C10,32 -12,32 -25,24 C-32,10 -32,-8 -25,-23Z"/>
    <path fill="none" stroke="#8d0f4b" stroke-opacity=".55" stroke-width="2" stroke-linecap="round" d="M-12,-24 C-17,-6 -15,10 -10,25 M9,-25 C13,-8 13,8 8,26"/></g>`;
}
