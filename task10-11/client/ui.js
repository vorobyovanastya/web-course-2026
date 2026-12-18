export function showError(msg) {
  const box = document.getElementById('errorBox');
  box.textContent = msg;
  box.classList.remove('hidden');
}

export function hideError() {
  const box = document.getElementById('errorBox');
  box.textContent = '';
  box.classList.add('hidden');
}

export function setTheme(isDark) {
  document.body.classList.toggle('dark', isDark);
  document.getElementById('themeBtn').textContent = isDark ? 'Светлая тема' : 'Тёмная тема';
}

export function renderCategories(categories, type, selectedFilterCat) {
  const formSelect = document.getElementById('categorySelect');
  const filterSelect = document.getElementById('filterCategory');

  formSelect.innerHTML = categories
    .filter((c) => c.type === type)
    .map((c) => `<option value="${c.id}">${c.name}</option>`)
    .join('');

  filterSelect.innerHTML =
    '<option value="">Все категории</option>' +
    categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');

  if (selectedFilterCat) filterSelect.value = selectedFilterCat;
}

export function renderSummary(items) {
  let income = 0;
  let expense = 0;

  for (const item of items) {
    if (item.type === 'income') income += Number(item.amount);
    else expense += Number(item.amount);
  }

  document.getElementById('incomeTotal').textContent = income.toFixed(2);
  document.getElementById('expenseTotal').textContent = expense.toFixed(2);
  document.getElementById('balanceTotal').textContent = (income - expense).toFixed(2);
}

export function renderTransactions(items, onEdit, onDelete) {
  const list = document.getElementById('transactionsList');
  list.innerHTML = '';

  if (!items.length) {
    list.innerHTML = '<li class="item">Операций пока нет</li>';
    return;
  }

  for (const t of items) {
    const li = document.createElement('li');
    li.className = `item ${t.type}`;

    const sign = t.type === 'income' ? '+' : '-';
    const comment = t.comment ? ` — ${t.comment}` : '';

    const text = document.createElement('span');
    text.innerHTML = `<strong>${t.date}</strong> · ${t.category_name}${comment} · <span class="amount">${sign}${Number(t.amount).toFixed(2)}</span>`;

    const btns = document.createElement('div');

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.textContent = 'Ред.';
    editBtn.onclick = () => onEdit(t);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = 'Удалить';
    delBtn.onclick = () => onDelete(t.id);

    btns.append(editBtn, delBtn);
    li.append(text, btns);
    list.appendChild(li);
  }
}