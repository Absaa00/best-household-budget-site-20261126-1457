// Budget: one row per spending category — what the household planned to
// spend, what it actually spent, what is left — and an edit box per row.

import { CATEGORIES, categoryTotals, setBudget } from './data.js';
import { clampPercent, money, money0, monthLabel } from './format.js';

export function renderBudget(state, month) {
  const byCategory = categoryTotals(state, month);
  let totalBudget = 0;
  let totalSpent = 0;
  const rows = CATEGORIES.map((c) => {
    const spent = byCategory[c] ?? 0;
    const budget = state.budgets[c] ?? 0;
    totalBudget += budget;
    totalSpent += spent;
    const pct = budget > 0 ? (spent / budget) * 100 : 0;
    const left = budget - spent;
    const cls = pct > 100 ? 'bar over' : pct > 85 ? 'bar warn' : 'bar';
    return `<div class="bar-row"><span class="cat">${c}</span>
      <span class="${cls}"><i style="width:${clampPercent(pct)}%"></i></span>
      <span class="nums">${money0(spent)} <small>of ${money0(budget)} · ${left >= 0 ? money0(left) + ' left' : money0(-left) + ' over'}</small></span></div>
    <form class="budget-edit" data-category="${c}" style="display:flex;gap:8px;align-items:center;padding:4px 0 12px 160px;flex-wrap:wrap">
      <label style="font-size:0.85rem;color:var(--muted)">Monthly budget for ${c}: $
      <input type="number" name="amount" min="0" step="1" value="${budget}" style="width:110px;padding:6px 8px" aria-label="Monthly budget for ${c}"></label>
      <button type="submit" class="small secondary">Save</button>
    </form>`;
  }).join('');

  const totalPct = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
  return `
  <div class="page-head">
    <div>
      <h1>Budget — ${monthLabel(month)}</h1>
      <p class="sub">Every dollar gets a job before the month begins. Edit any amount below and it saves at once.</p>
    </div>
  </div>
  <section class="card" aria-label="Monthly budget">
    <h2>Total: ${money0(totalSpent)} of ${money0(totalBudget)} planned <span class="${totalSpent > totalBudget ? 'negative' : 'positive'}">(${Math.round(totalPct)}%)</span></h2>
    <div class="bar ${totalPct > 100 ? 'over' : ''}" style="margin-bottom:16px"><i style="width:${clampPercent(totalPct)}%"></i></div>
    ${rows}
  </section>
  <section class="card" aria-label="How the budget works">
    <h2>How the Riveras use this page</h2>
    <p>Rent and the savings transfer are fixed on the 1st; groceries get a weekly shop every Monday;
    the amber bars are categories over 85% of budget, red means over. When groceries run over — as they did
    this month at ${money(categoryTotals(state, month).Groceries ?? 0)} against an ${money0(state.budgets.Groceries)} budget —
    the household moves the difference from Dining Out, never from Savings.</p>
  </section>`;
}

export function bindBudget(root, ctx) {
  const { state, refresh } = ctx;
  root.querySelectorAll('.budget-edit').forEach((form) => form.addEventListener('submit', (event) => {
    event.preventDefault();
    const amount = Number(new FormData(form).get('amount'));
    if (Number.isFinite(amount) && amount >= 0) {
      setBudget(state, form.getAttribute('data-category'), amount);
      refresh();
    }
  }));
}
