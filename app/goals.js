// Savings goals: progress toward each one, add funds, and start a new goal.

import { addFunds, addGoal } from './data.js';
import { clampPercent, escapeHtml, money0 } from './format.js';

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((sum, g) => sum + g.saved, 0);
  const totalTarget = state.goals.reduce((sum, g) => sum + g.target, 0);
  const cards = state.goals.map((g) => {
    const pct = (g.saved / g.target) * 100;
    const done = g.saved >= g.target;
    return `<section class="card" aria-label="${escapeHtml(g.name)}">
      <div class="goal-head"><b>${escapeHtml(g.name)}</b><span class="goal-amounts">${money0(g.saved)} of ${money0(g.target)}</span></div>
      <div class="bar" style="margin:10px 0 6px"><i style="width:${clampPercent(pct)}%"></i></div>
      <p class="sub" style="margin-bottom:10px">${Math.round(pct)}% funded · ${money0(Math.max(0, g.target - g.saved))} to go${done ? ' — goal reached!' : ''}</p>
      ${done ? '<p><span class="pill paid">Reached</span></p>' : `
      <form class="inline-form goal-funds" data-goal="${g.id}">
        <label class="field">Add funds ($)<input type="number" name="amount" min="1" step="1" placeholder="100" required></label>
        <button type="submit">Add to goal</button>
      </form>`}
    </section>`;
  }).join('');

  return `
  <div class="page-head">
    <div>
      <h1>Savings goals</h1>
      <p class="sub">${money0(totalSaved)} saved toward ${money0(totalTarget)} of goals. Money added here comes out of the month's leftover, never out of rent.</p>
    </div>
  </div>
  ${cards}
  <section class="card" aria-label="Start a new goal">
    <h2>Start a new goal</h2>
    <form id="goal-form" class="inline-form">
      <label class="field" style="flex:2;min-width:200px">Goal name<input type="text" name="name" placeholder="e.g. New bikes for Leo &amp; Mia" required maxlength="60"></label>
      <label class="field">Target ($)<input type="number" name="target" min="1" step="1" placeholder="500" required></label>
      <button type="submit">Create goal</button>
    </form>
  </section>`;
}

export function bindGoals(root, ctx) {
  const { state, refresh } = ctx;
  root.querySelectorAll('.goal-funds').forEach((form) => form.addEventListener('submit', (event) => {
    event.preventDefault();
    const amount = Number(new FormData(form).get('amount'));
    if (Number.isFinite(amount) && amount > 0) {
      addFunds(state, form.getAttribute('data-goal'), amount);
      refresh();
    }
  }));
  root.querySelector('#goal-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    const name = String(data.get('name')).trim();
    const target = Number(data.get('target'));
    if (name && Number.isFinite(target) && target > 0) {
      addGoal(state, name, target);
      refresh();
    }
  });
}
