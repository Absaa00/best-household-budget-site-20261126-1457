// Bills: the household's recurring bills for the month — due dates, amounts,
// what is paid and what is still open — with a button that marks each paid.

import { CATEGORIES, addBill, toggleBillPaid } from './data.js';
import { escapeHtml, money, monthLabel, todayDay, todayKey } from './format.js';

function billStatus(bill, month) {
  if (bill.paidMonths.includes(month)) return { text: 'Paid', cls: 'paid' };
  if (month < todayKey()) return { text: 'Missed', cls: 'due' };
  if (month > todayKey()) return { text: 'Upcoming', cls: '' };
  if (bill.dueDay < todayDay()) return { text: 'Overdue', cls: 'due' };
  if (bill.dueDay - todayDay() <= 7) return { text: 'Due soon', cls: '' };
  return { text: 'Upcoming', cls: '' };
}

export function renderBills(state, month) {
  const bills = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  const paid = bills.filter((b) => b.paidMonths.includes(month));
  const unpaid = bills.filter((b) => !b.paidMonths.includes(month));
  const unpaidTotal = unpaid.reduce((sum, b) => sum + b.amount, 0);
  const paidTotal = paid.reduce((sum, b) => sum + b.amount, 0);

  const items = bills.map((b) => {
    const status = billStatus(b, month);
    const isPaid = b.paidMonths.includes(month);
    return `<li><div class="grow"><b>${escapeHtml(b.name)}</b><span>Due day ${b.dueDay} · ${b.category}</span></div>
      <span class="pill ${status.cls}">${status.text}</span>
      <strong style="min-width:90px;text-align:right">${money(b.amount)}</strong>
      <button type="button" class="small ${isPaid ? 'secondary' : ''}" data-bill="${b.id}">${isPaid ? 'Mark unpaid' : 'Mark paid'}</button></li>`;
  }).join('');

  return `
  <div class="page-head">
    <div>
      <h1>Bills — ${monthLabel(month)}</h1>
      <p class="sub">${paid.length} of ${bills.length} bills paid (${money(paidTotal)}) · ${money(unpaidTotal)} still open. Rent is due on the 1st; everything else follows through the month.</p>
    </div>
  </div>
  <section class="card" aria-label="Recurring bills">
    <ul class="list">${items}</ul>
  </section>
  <section class="card" aria-label="Add a bill">
    <h2>Add a recurring bill</h2>
    <form id="bill-form" class="inline-form">
      <label class="field" style="flex:2;min-width:200px">Bill name<input type="text" name="name" placeholder="e.g. Water — City Water" required maxlength="60"></label>
      <label class="field">Amount ($)<input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label class="field">Due day<input type="number" name="dueDay" min="1" max="28" value="1" required></label>
      <label class="field">Category
        <select name="category">${CATEGORIES.filter((c) => c !== 'Savings').map((c) => `<option>${c}</option>`).join('')}</select>
      </label>
      <button type="submit">Add bill</button>
    </form>
  </section>`;
}

export function bindBills(root, ctx) {
  const { state, month, refresh } = ctx;
  root.querySelectorAll('[data-bill]').forEach((btn) => btn.addEventListener('click', () => {
    toggleBillPaid(state, btn.getAttribute('data-bill'), month);
    refresh();
  }));
  root.querySelector('#bill-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    const name = String(data.get('name')).trim();
    const amount = Number(data.get('amount'));
    const dueDay = Number(data.get('dueDay'));
    const category = String(data.get('category'));
    if (name && Number.isFinite(amount) && amount > 0 && dueDay >= 1 && dueDay <= 28) {
      addBill(state, { name, amount, dueDay, category });
      refresh();
    }
  });
}
