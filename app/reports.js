// Reports: six months of income against spending, the month's spending split
// by category, and the plain-language insights the figures point to.

import { CATEGORIES, CATEGORY_COLORS, categoryTotals, monthTotals, sixMonthSeries } from './data.js';
import { categoryDonut, incomeSpendingBars } from './charts.js';
import { escapeHtml, money, money0, monthLabel, monthShort } from './format.js';

export function renderReports(state, month) {
  const series = sixMonthSeries(state, month);
  const totals = monthTotals(state, month);
  const byCategory = categoryTotals(state, month);
  const spent = totals.spent + totals.saved;
  const parts = CATEGORIES.filter((c) => (byCategory[c] ?? 0) > 0)
    .map((c) => ({ name: c, amount: byCategory[c], color: CATEGORY_COLORS[c] ?? '#888' }))
    .sort((a, b) => b.amount - a.amount);

  const avgSpent = series.reduce((sum, s) => sum + s.spent, 0) / series.length;
  const avgIncome = series.reduce((sum, s) => sum + s.income, 0) / series.length;
  const avgRate = avgIncome > 0 ? ((avgIncome - avgSpent) / avgIncome) * 100 : 0;
  const biggest = state.transactions
    .filter((t) => t.date.slice(0, 7) === month && t.type === 'expense' && t.category !== 'Savings')
    .sort((a, b) => b.amount - a.amount)[0];
  const cheapest = [...series].sort((a, b) => a.spent - b.spent)[0];
  const savingsRate = totals.income > 0 ? (totals.saved / totals.income) * 100 : 0;

  const insights = [
    `${escapeHtml(parts[0]?.name ?? 'Housing')} is the biggest slice of ${monthLabel(month)} at ${money(parts[0]?.amount ?? 0)} — ${Math.round(((parts[0]?.amount ?? 0) / Math.max(1, spent)) * 100)}% of everything out.`,
    biggest
      ? `Biggest single expense: ${escapeHtml(biggest.desc)} at ${money(biggest.amount)}.`
      : 'No expenses recorded this month.',
    `Six-month average: ${money0(avgIncome)} in, ${money0(avgSpent)} out — about ${avgRate.toFixed(1)}% of income left over each month.`,
    `${monthShort(cheapest.month)} was the lightest month at ${money0(cheapest.spent)} spent.`,
    savingsRate >= 10
      ? `Savings rate is ${savingsRate.toFixed(1)}% this month — above the household's 10% rule.`
      : `Savings rate is ${savingsRate.toFixed(1)}% this month — below the household's 10% rule, worth a look.`,
  ];

  return `
  <div class="page-head">
    <div>
      <h1>Reports — ${monthLabel(month)}</h1>
      <p class="sub">Six months of income against spending, and where this month's money went.</p>
    </div>
  </div>

  <section class="card" aria-label="Income versus spending">
    <h2>Income vs. spending — last six months</h2>
    ${incomeSpendingBars(series)}
    <div class="legend"><span><i style="background:#2e6f5e"></i>Income</span><span><i style="background:#dd9a2b"></i>Spending</span></div>
  </section>

  <div class="grid-2">
    <section class="card" aria-label="Spending by category">
      <h2>Where ${monthLabel(month)} went</h2>
      ${categoryDonut(parts, spent)}
      <div class="legend">${parts.map((p) => `<span><i style="background:${p.color}"></i>${p.name} · ${money0(p.amount)}</span>`).join('')}</div>
    </section>
    <section class="card" aria-label="Insights">
      <h2>What the numbers say</h2>
      ${insights.map((text) => `<div class="insight">${text}</div>`).join('')}
      <p class="sub" style="margin-bottom:0">Averages cover ${monthShort(series[0].month)}–${monthShort(series[series.length - 1].month)} ${series[series.length - 1].month.slice(0, 4)}.</p>
    </section>
  </div>`;
}
