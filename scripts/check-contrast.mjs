// Kiểm tra tỷ lệ tương phản WCAG của các theme và bảng màu nhãn.
// Chạy: npm run check:contrast  (thoát với mã 1 nếu có cặp màu dưới 4.5:1)
import { readFileSync } from 'node:fs';

const MIN = 4.5;

function luminance(hex) {
  const n = hex.replace('#', '');
  const rgb = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const [r, g, b] = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

const css = readFileSync(new URL('../src/styles/themes.css', import.meta.url), 'utf8');
const themes = {};
for (const m of css.matchAll(/\[data-theme='([a-z]+)'\]\s*\{([^}]*)\}/g)) {
  const vars = {};
  for (const v of m[2].matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/g)) vars[v[1]] = v[2];
  themes[m[1]] = vars;
}

const pairs = [
  ['text', 'bg'],
  ['text', 'surface'],
  ['text', 'surface-2'],
  ['text', 'bg-sunken'],
  ['text-muted', 'bg'],
  ['text-muted', 'surface'],
  ['text-muted', 'surface-2'],
  ['text-muted', 'sidebar-bg'],
  ['sidebar-text', 'sidebar-bg'],
  ['sidebar-text', 'sidebar-active'],
  ['on-accent', 'accent'],
  ['on-accent', 'accent-hover'],
  ['accent-ink', 'accent-soft'],
  ['accent-ink', 'surface'],
  ['accent-ink', 'bg'],
  ['danger', 'danger-soft'],
  ['danger', 'surface'],
  ['success', 'success-soft'],
  ['warning', 'warning-soft'],
];

let failures = 0;
for (const [name, vars] of Object.entries(themes)) {
  for (const [fg, bg] of pairs) {
    if (!vars[fg] || !vars[bg]) {
      console.error(`[${name}] thiếu biến --${fg} hoặc --${bg}`);
      failures++;
      continue;
    }
    const r = ratio(vars[fg], vars[bg]);
    if (r < MIN) {
      console.error(`[${name}] --${fg} trên --${bg}: ${r.toFixed(2)} < ${MIN}`);
      failures++;
    }
  }
}

const ts = readFileSync(new URL('../src/lib/constants.ts', import.meta.url), 'utf8');
for (const m of ts.matchAll(
  /key: '([a-z]+)'.*?soft: '(#[0-9a-f]{6})', ink: '(#[0-9a-f]{6})', solid: '(#[0-9a-f]{6})'/g,
)) {
  const [, key, soft, ink, solid] = m;
  const checks = [
    ['ink/soft', ratio(ink, soft)],
    ['trắng/solid', ratio('#ffffff', solid)],
  ];
  for (const [label, r] of checks) {
    if (r < MIN) {
      console.error(`[màu ${key}] ${label}: ${r.toFixed(2)} < ${MIN}`);
      failures++;
    }
  }
}

const count = Object.keys(themes).length;
if (failures) {
  console.error(`\n${failures} cặp màu chưa đạt.`);
  process.exit(1);
}
console.log(`Tất cả ${count} theme và bảng màu nhãn đều đạt tương phản >= ${MIN}:1.`);
