// Small SVG charts, drawn by hand — no chart library, no network, just the
// household's own figures turned into bars and a donut.

import { money0, monthShort } from './format.js';

// Grouped bars: income (green) against spending (amber) for six months.
export function incomeSpendingBars(series) {
  const width = 640;
  const height = 260;
  const padLeft = 52;
  const padBottom = 26;
  const padTop = 12;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const max = Math.max(1000, ...series.flatMap((s) => [s.income, s.spent]));
  const top = Math.ceil(max / 2000) * 2000;
  const y = (v) => padTop + plotH - (v / top) * plotH;
  const slot = plotW / series.length;
  const barW = Math.min(30, (slot - 18) / 2);

  let grid = '';
  for (let g = 0; g <= 4; g += 1) {
    const value = (top / 4) * g;
    const gy = y(value);
    grid += `<line x1="${padLeft}" y1="${gy}" x2="${width - 16}" y2="${gy}" stroke="#e5dcc8" stroke-width="1"/>`
      + `<text x="${padLeft - 8}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#6b7a72">${money0(value)}</text>`;
  }

  let bars = '';
  series.forEach((s, i) => {
    const cx = padLeft + slot * i + slot / 2;
    bars += `<rect x="${cx - barW - 3}" y="${y(s.income)}" width="${barW}" height="${Math.max(1, padTop + plotH - y(s.income))}" rx="3" fill="#2e6f5e"/>`
      + `<rect x="${cx + 3}" y="${y(s.spent)}" width="${barW}" height="${Math.max(1, padTop + plotH - y(s.spent))}" rx="3" fill="#dd9a2b"/>`
      + `<text x="${cx}" y="${height - 8}" text-anchor="middle" font-size="12" fill="#22302a">${monthShort(s.month)}</text>`;
  });

  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus spending for the last six months">${grid}${bars}</svg>`;
}

// A donut of spending by category, with the month's total in the middle.
export function categoryDonut(parts, total) {
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 96;
  const inner = 62;
  let angle = -Math.PI / 2;
  let slices = '';
  for (const part of parts) {
    const frac = part.amount / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + radius * Math.cos(a0);
    const y0 = cy + radius * Math.sin(a0);
    const x1 = cx + radius * Math.cos(a1);
    const y1 = cy + radius * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    slices += `<path d="M ${x0} ${y0} A ${radius} ${radius} 0 ${large} 1 ${x1} ${y1} L ${xi1} ${yi1} A ${inner} ${inner} 0 ${large} 0 ${xi0} ${yi0} Z" fill="${part.color}"/>`;
  }
  return `<svg class="chart" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category" style="max-width:260px;margin:0 auto">`
    + slices
    + `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13" fill="#6b7a72">Spent</text>`
    + `<text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="20" font-weight="800" fill="#22302a">${money0(total)}</text></svg>`;
}
