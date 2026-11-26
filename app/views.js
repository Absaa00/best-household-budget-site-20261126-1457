// The dashboard: the month at a glance for the Rivera household — income,
// spending, money left, savings rate, budget bars, recent transactions,
// upcoming bills and savings goals, all from the store.

import { CATEGORIES, categoryTotals, monthTotals } from './data.js';
import { clampPercent, dateLabel, escapeHtml, money, money0, monthLabel } from './format.js';

export function renderDashboard(state, month) {
  const totals = monthTotals(state, month);
  const byCategory = categoryTotals(state, month);
  const savingsRate = totals.income > 0 ? (totals.saved / totals.income) * 100 : 0;
  const recent = state.transactions
    .filter((t) => t.date.slice(0, 7) === month)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6);
  const unpaidBills = state.bills
    .filter((b) => !b.paidMonths.includes(month))
    .sort((a, b) => a.dueDay - b.dueDay);
  const topGoals = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target).slice(0, 3);
  const topCategories = CATEGORIES.filter((c) => c !== 'Savings')
    .map((c) => ({ name: c, spent: byCategory[c] ?? 0, budget: state.budgets[c] ?? 0 }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 6);

  return `
  <div class="page-head">
    <div>
      <h1>Your ${monthLabel(month)} budget</h1>
      <p class="sub">The Rivera household — Maya &amp; Daniel, Leo &amp; Mia. ${money0(totals.income)} in,
      ${money0(totals.spent)} spent, ${money0(totals.left)} left to spend.</p>
    </div>
    <a class="btn" href="#/transactions">+ Add transaction</a>
  </div>

  <section class="grid-4" aria-label="Month summary">
    <div class="card stat"><div class="label">Monthly income</div><div class="value">${money0(totals.income)}</div><div class="note">Salaries + $200 side income</div></div>
    <div class="card stat"><div class="label">Spent so far</div><div class="value">${money0(totals.spent)}</div><div class="note">Across ${Object.keys(byCategory).length} categories</div></div>
    <div class="card stat"><div class="label">Left to spend</div><div class="value ${totals.left < 0 ? 'negative' : 'positive'}">${money0(totals.left)}</div><div class="note">${totals.left < 0 ? 'Over budget this month' : 'On track for the month'}</div></div>
    <div class="card stat"><div class="label">Savings rate</div><div class="value">${savingsRate.toFixed(1)}%</div><div class="note">${money0(totals.saved)} set aside</div></div>
  </section>

  <section class="card" aria-label="Budget versus actual">
    <h2>Budget vs. actual</h2>
    ${topCategories.map((c) => {
      const pct = c.budget > 0 ? (c.spent / c.budget) * 100 : 0;
      const cls = pct > 100 ? 'bar over' : pct > 85 ? 'bar warn' : 'bar';
      return `<div class="bar-row"><span class="cat">${c.name}</span>
        <span class="${cls}"><i style="width:${clampPercent(pct)}%"></i></span>
        <span class="nums">${money0(c.spent)} <small>of ${money0(c.budget)} · ${Math.round(pct)}%</small></span></div>`;
    }).join('')}
    <p style="margin:12px 0 0"><a href="#/budget">See the full budget &rarr;</a></p>
  </section>

  <div class="grid-2">
    <section class="card" aria-label="Recent transactions">
      <h2>Recent transactions</h2>
      <ul class="list">
        ${recent.map((t) => `<li><div class="grow"><b>${escapeHtml(t.desc)}</b><span>${dateLabel(t.date)} · ${t.category}</span></div>
          <strong class="${t.type === 'income' ? 'positive' : ''}">${t.type === 'income' ? '+' : '&minus;'}${money(t.amount)}</strong></li>`).join('')}
      </ul>
      <p style="margin:12px 0 0"><a href="#/transactions">All transactions &rarr;</a></p>
    </section>
    <div>
      <section class="card" aria-label="Upcoming bills" style="margin-bottom:14px">
        <h2>Upcoming bills</h2>
        ${unpaidBills.length === 0
          ? '<p class="empty">Every bill is paid for this month. Nicely done.</p>'
          : `<ul class="list">${unpaidBills.map((b) => `<li><div class="grow"><b>${escapeHtml(b.name)}</b><span>Due day ${b.dueDay} · ${b.category}</span></div><strong>${money(b.amount)}</strong></li>`).join('')}</ul>`}
        <p style="margin:12px 0 0"><a href="#/bills">All bills &rarr;</a></p>
      </section>
      <section class="card" aria-label="Savings goals">
        <h2>Savings goals</h2>
        ${topGoals.map((g) => {
          const pct = (g.saved / g.target) * 100;
          return `<div style="margin-bottom:12px"><div class="goal-head"><b>${escapeHtml(g.name)}</b><span class="goal-amounts">${money0(g.saved)} of ${money0(g.target)}</span></div>
          <div class="bar"><i style="width:${clampPercent(pct)}%"></i></div></div>`;
        }).join('')}
        <p style="margin:4px 0 0"><a href="#/goals">All goals &rarr;</a></p>
      </section>
    </div>
  </div>`;
}
