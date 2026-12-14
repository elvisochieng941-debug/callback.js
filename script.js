const totalBalanceDisplay = document.getElementById('totalBalanceDisplay');
const totalIncomeDisplay = document.getElementById('totalIncomeDisplay');
const totalExpenseDisplay = document.getElementById('totalExpenseDisplay');
const expenseP = document.getElementById('expenseP');
const hideIncome = document.getElementById('hideIncome');
const hideExpense = document.getElementById('hideExpense');
expenseP.addEventListener('click', () => {
  hideExpense.hidden = false;
  hideIncome.hidden = true;
});
const successDisplay = document.getElementById('successDisplay');
const incomeP = document.getElementById('incomeP');
incomeP.addEventListener('click', function () {
  hideExpense.hidden = true;
  hideIncome.hidden = false;
});
//expenseForm
const expenseForm = document.getElementById('expenseForm');
const expenseDescriptionInput = document.getElementById('descriptionInput');
const expenseAmountInput = document.getElementById('amountInput');
const expenseCategorySelect = document.getElementById('categorySelect');
const expenseDateInput = document.getElementById('dateInput');
const adddExpenseButton = document.getElementById('addTransactionButton');
//incomeForm
const incomeDate = document.getElementById('incomeDate');
const incomeDescription = document.getElementById('incomeDescription');
const incomeForm = document.getElementById('incomeForm');
const incomeAmountInput = document.getElementById('incomeAmount');
const Incomebutton = document.getElementById('Incomebutton');
//categoryANDtransaction
const categoryDisplay = document.getElementById('categoryDisplay');
const transactionDisplay = document.getElementById('transactionDisplay');
let transactions = [];
const loadTransactions = localStorage.getItem('transaction');
if (loadTransactions !== null) {
  try {
    const parseData = JSON.parse(loadTransactions);
    if (Array.isArray(parseData)) {
      transactions = parseData;
    } else {
      transactions = [];
    }
  } catch (error) {
    transactions = [];
  }
}
function formatCurrency(number) {
  return `$ ${number.toFixed(2)}`;
}
const errorDisplay = document.getElementById('errorDisplay');
expenseForm.addEventListener('submit', function (event) {
  try {
    event.preventDefault();
    const description = expenseDescriptionInput.value.trim();
    const amount = expenseAmountInput.value.trim();
    const date = expenseDateInput.value;
    const category = expenseCategorySelect.value;
    if (description === '') {
      expenseDescriptionInput.focus();
      throw new Error('Enter expense description.');
    }
    if (amount === '') {
      expenseAmountInput.focus();
      throw new Error('Enter expense amount.');
    }
    const amountNumber = Number(amount);
    if (
      amountNumber <= 0 ||
      Number.isNaN(amountNumber) ||
      !Number.isFinite(amountNumber)
    ) {
      expenseAmountInput.focus();
      throw new Error(
        'Enter a valid expense amount that is greater than zero.'
      );
    }
    if (category === '') {
      expenseCategorySelect.focus();
      throw new Error('Select the expense category');
    }
    if (date === '') {
      expenseDateInput.focus();
      throw new Error('Enter expense date.');
    }
    const newExpense = {
      id: crypto.randomUUID(),
      type: 'Expense',
      description,
      amount: amountNumber,
      category,
      date,
    };
    transactions.push(newExpense);
    successDisplay.textContent = `"${newExpense.description}" added successfully!`;
    setTimeout(() => {
      successDisplay.textContent = '';
    }, 3500);
    saveAndRender();
    expenseForm.reset();
  } catch (error) {
    errorDisplay.textContent = error.message;
    setTimeout(() => {
      errorDisplay.textContent = '';
    }, 3500);
  }
});
incomeForm.addEventListener('submit', (e) => {
  try {
    e.preventDefault();
    const date = incomeDate.value;
    const amount = incomeAmountInput.value.trim();
    const description = incomeDescription.value.trim();
    if (description === '') {
      incomeDescription.focus();
      throw new Error('Enter income description.');
    }
    if (amount === '') {
      incomeAmountInput.focus();
      throw new Error('Enter income amount.');
    }
    const amountNumber = Number(amount);
    if (
      amountNumber <= 0 ||
      Number.isNaN(amountNumber) ||
      !Number.isFinite(amountNumber)
    ) {
      incomeAmountInput.focus();
      throw new Error('Enter a valid income amount that is greater than zero.');
    }
    if (date === '') {
      incomeDate.focus();
      throw new Error('Enter income date.');
    }
    const newIncome = {
      id: crypto.randomUUID(),
      type: 'Income',
      description,
      category: 'Income',
      amount: amountNumber,
      date,
    };
    transactions.push(newIncome);
    saveAndRender();
    successDisplay.textContent = `"${newIncome.description}" added successfully!`;
    setTimeout(() => {
      successDisplay.textContent = '';
    }, 3500);
    incomeForm.reset();
  } catch (error) {
    errorDisplay.textContent = error.message;
    setTimeout(() => {
      errorDisplay.textContent = '';
    }, 3500);
  }
});
function saveAndRender() {
  const JSONTransactions = JSON.stringify(transactions);
  localStorage.setItem('transaction', JSONTransactions);
  renderBalances();
  renderCategorySpending();
  renderRecentTransactions();
}
function renderBalances() {
  let totalIncome = 0;
  let totalExpense = 0;
  transactions.forEach((transaction) => {
    if (transaction.type === 'Income') {
      totalIncome += transaction.amount;
    } else if (transaction.type === 'Expense') {
      totalExpense += transaction.amount;
    }
  });
  const balance = totalIncome - totalExpense;
  totalBalanceDisplay.innerHTML = `<h3>Total Balance</h3><p>${formatCurrency(balance)}</p>`;
  totalIncomeDisplay.innerHTML = `<h3>Total Income &uarr;</h3><p>${formatCurrency(totalIncome)}</p>`;
  totalExpenseDisplay.innerHTML = `<h3>Total Expense &darr;</h3><p>${formatCurrency(totalExpense)}</p>`;
}
function renderCategorySpending() {
  categoryDisplay.innerHTML = '<h3>Category Spending</h3>';
  const filterTransactions = transactions.filter((transaction) => {
    return transaction.type === 'Expense';
  });
  if (filterTransactions.length === 0) {
    categoryDisplay.append(`No expense recorded yet`);
    return;
  }
  let categoryTotals = [];
  let grandTotalExpense = 0;
  filterTransactions.forEach((expense) => {
    categoryTotals[expense.category] =
      (categoryTotals[expense.category] || 0) + expense.amount;
    grandTotalExpense += expense.amount;
  });
  for ([categoryName, categorySum] of Object.entries(categoryTotals)) {
    const percentage = Math.floor((categorySum / grandTotalExpense) * 100);
    const categoryItemDiv = document.createElement('div');
    categoryItemDiv.className = 'category-item';
    const headerDiv = document.createElement('div');
    headerDiv.className = 'category-header';
    const nameSpan = document.createElement('span');
    nameSpan.innerHTML = `${categoryName} <strong>.</strong>`;
    const statsSpan = document.createElement('span');
    statsSpan.innerHTML = ` ${percentage}%  <strong>.</strong> ${formatCurrency(categorySum)}`;
    headerDiv.append(nameSpan, statsSpan);
    const progressBar = document.createElement('progress');
    progressBar.value = percentage;
    progressBar.max = 100;
    categoryItemDiv.append(headerDiv, progressBar);
    categoryDisplay.appendChild(categoryItemDiv);
  }
}
function renderRecentTransactions() {
  transactionDisplay.innerHTML = '<h3>Recent Transactions</h3>';
  if (transactions.length === 0) {
    transactionDisplay.append(`No transactions yet.`);
    return;
  }
  const copyTransactions = [...transactions];
  const sortTransactions = copyTransactions.sort((a, b) => {
    return new Date(b.date) - new Date(a.date);
  });
  sortTransactions.forEach((transaction) => {
    const txItemDiv = document.createElement('div');
    txItemDiv.className = 'transaction-item';
    txItemDiv.dataset.id = transaction.id;
    const infoDiv = document.createElement('div');
    infoDiv.className = 'transaction-info';
    const descParagraph = document.createElement('p');
    descParagraph.className = 'transaction-desc';
    descParagraph.textContent = transaction.description;
    const metaSpan = document.createElement('span');
    metaSpan.className = 'transaction-meta';
    metaSpan.innerHTML = `${transaction.date}<strong>.</strong>${transaction.category}`;
    infoDiv.append(descParagraph, metaSpan);
    const rightDiv = document.createElement('div');
    rightDiv.className = 'transaction-right';
    const amountSpan = document.createElement('span');
    if (transaction.type === 'Income') {
      amountSpan.classList.add('income-text');
      amountSpan.innerHTML = `<strong>&plus;</strong> ${formatCurrency(transaction.amount)}<br>`;
    } else {
      amountSpan.classList.add('expense-text');
      amountSpan.innerHTML = `<strong>&minus;</strong> ${formatCurrency(transaction.amount)}<br>`;
    }
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Delete';
    rightDiv.append(amountSpan, deleteBtn);
    txItemDiv.append(infoDiv, rightDiv);
    transactionDisplay.appendChild(txItemDiv);
  });
}
transactionDisplay.addEventListener('click', function (e) {
  const deleteButton = e.target.closest('.delete-btn');
  if (!deleteButton) {
    return;
  }
  const transactionCard = deleteButton.closest('.transaction-item');
  const deleteID = transactionCard.dataset.id;
  const findDeleted = transactions.findIndex((transaction) => {
    return transaction.id === deleteID;
  });
  if (findDeleted !== -1) {
    const confirmed = confirm(`Do you want to delete thid transaction`);
    if (!confirmed) {
      return;
    }
    transactions.splice(findDeleted, 1);
    //alert("Transaction deleted successfully!");
    successDisplay.textContent = 'Transaction deleted successfully!';
    setTimeout(() => {
      successDisplay.textContent = '';
    }, 3500);
  }
  saveAndRender();
});
saveAndRender();
const themeButton = document.getElementById("themeButton");
const body = document.querySelector("body");
const checkTheme = false;
themeButton.addEventListener("click",function()
                             {
                               if(checkTheme===true)
                               {
                                 themeButton.textContent = "Light Theme";
                               }
                               checkTheme = true;
                                  body.classList.toggle("darkTheme");
                              else
                               {
                                  themeButton.textContent = "Dark Theme";
                               }
                                checkTheme = false
                             });
