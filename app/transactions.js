// Transactions: the household's full list for the month — searchable,
// filterable by category, with add, edit and delete that write to the store.

import { CATEGORIES, addTransaction, deleteTransaction, monthTotals, transactionsFor, updateTransaction } from './data.js';
import { dateLabel, escapeHtml, money, monthLabel } from './format.js';

let editingId = null;

export function renderTransactions(state, month, query) {
  const all = transactionsFor(state, month);
  const totals = monthTotals(state, month);
  const q = (query.search ?? '').trim().toLowerCase();
  const cat = query.category ?? '';
  const type = query.type ?? '';
  const shown = all.filter((t) => {
    if (cat && t.category !== cat) return false;
    if (type && t.type !== type) return false;
    if (q && !t.desc.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) return false;
    return true;
  });
  const editing = editingId ? all.find((t) => t.id === editingId) : null;

  const rows = shown.map((t) => `
    <tr>
      <td>${dateLabel(t.date)}</td>
      <td><span class="desc">${escapeHtml(t.desc)}</span><br><span class="meta">${t.category}</span></td>
      <td class="hide-phone"><span class="tag ${t.type === 'income' ? 'income' : ''}">${t.type === 'income' ? 'Income' : 'Expense'}</span></td>
      <td class="amount ${t.type === 'income' ? 'positive' : ''}">${t.type === 'income' ? '+' : '&minus;'}${money(t.amount)}</td>
      <td class="amount"><button type="button" class="small secondary" data-edit="${t.id}">Edit</button>
      <button type="button" class="small danger" data-delete="${t.id}">Delete</button></td>
    </tr>`).join('');

  return `
  <div class="page-head">
    <div>
      <h1>Transactions — ${monthLabel(month)}</h1>
      <p class="sub">${all.length} transactions · ${money(totals.income)} in · ${money(totals.spent + totals.saved)} out</p>
    </div>
  </div>

  <section class="card" aria-label="Add or edit a transaction">
    <h2>${editing ? 'Edit transaction' : 'Add a transaction'}</h2>
    <form id="tx-form" class="inline-form">
      <label class="field">Date<input type="date" name="date" value="${editing ? editing.date : month + '-26'}" required></label>
      <label class="field" style="flex:2;min-width:200px">Description<input type="text" name="desc" value="${editing ? escapeHtml(editing.desc) : ''}" placeholder="e.g. Whole Foods — weekly shop" required maxlength="80"></label>
      <label class="field">Category
        <select name="category">${CATEGORIES.map((c) => `<option ${editing && editing.category === c ? 'selected' : ''}>${c}</option>`).join('')}
        <option ${editing && editing.category === 'Income' ? 'selected' : ''}>Income</option></select>
      </label>
      <label class="field">Amount ($)<input type="number" name="amount" min="0.01" step="0.01" value="${editing ? editing.amount : ''}" placeholder="0.00" required></label>
      <label class="field">Type
        <select name="type"><option value="expense" ${editing && editing.type === 'expense' ? 'selected' : ''}>Expense</option>
        <option value="income" ${editing && editing.type === 'income' ? 'selected' : ''}>Income</option></select>
      </label>
      <button type="submit">${editing ? 'Save changes' : 'Add transaction'}</button>
      ${editing ? '<button type="button" class="secondary" id="tx-cancel">Cancel</button>' : ''}
    </form>
  </section>

  <section class="card" aria-label="Transaction list">
    <div class="toolbar">
      <input type="search" id="tx-search" placeholder="Search transactions…" value="${escapeHtml(query.search ?? '')}" aria-label="Search transactions">
      <select id="tx-category" aria-label="Filter by category">
        <option value="">All categories</option>
        ${CATEGORIES.map((c) => `<option ${cat === c ? 'selected' : ''}>${c}</option>`).join('')}
        <option ${cat === 'Income' ? 'selected' : ''}>Income</option>
      </select>
      <select id="tx-type" aria-label="Filter by type">
        <option value="">Income &amp; expenses</option>
        <option value="income" ${type === 'income' ? 'selected' : ''}>Income only</option>
        <option value="expense" ${type === 'expense' ? 'selected' : ''}>Expenses only</option>
      </select>
    </div>
    ${shown.length === 0
      ? '<p class="empty">No transactions match. Try clearing the search or filters.</p>'
      : `<table>
        <thead><tr><th>Date</th><th>Description</th><th class="hide-phone">Type</th><th class="amount">Amount</th><th class="amount">Actions</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p style="margin:12px 0 0;color:var(--muted)">Showing ${shown.length} of ${all.length} transactions.</p>`}
  </section>`;
}

export function bindTransactions(root, ctx) {
  const { state, month, refresh } = ctx;
  const form = root.querySelector('#tx-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const fields = {
      date: String(data.get('date')),
      desc: String(data.get('desc')).trim(),
      category: String(data.get('category')),
      amount: Math.round(Number(data.get('amount')) * 100) / 100,
      type: String(data.get('type')),
    };
    if (!fields.desc || !(fields.amount > 0)) return;
    if (editingId) {
      updateTransaction(state, editingId, fields);
      editingId = null;
    } else {
      addTransaction(state, fields);
    }
    refresh();
  });
  const cancel = root.querySelector('#tx-cancel');
  if (cancel) cancel.addEventListener('click', () => { editingId = null; refresh(); });

  const search = root.querySelector('#tx-search');
  const category = root.querySelector('#tx-category');
  const type = root.querySelector('#tx-type');
  const applyFilters = () => {
    ctx.query = { search: search.value, category: category.value, type: type.value };
    refresh();
    const again = root.querySelector('#tx-search');
    if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
  };
  search.addEventListener('input', () => {
    clearTimeout(search._timer);
    search._timer = setTimeout(applyFilters, 350);
  });
  category.addEventListener('change', applyFilters);
  type.addEventListener('change', applyFilters);

  root.querySelectorAll('[data-edit]').forEach((btn) => btn.addEventListener('click', () => {
    editingId = btn.getAttribute('data-edit');
    refresh();
    const desc = root.querySelector('input[name="desc"]');
    if (desc) desc.focus();
  }));
  root.querySelectorAll('[data-delete]').forEach((btn) => btn.addEventListener('click', () => {
    if (window.confirm('Delete this transaction?')) {
      deleteTransaction(state, btn.getAttribute('data-delete'));
      refresh();
    }
  }));
}
