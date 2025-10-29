/* ---------- DATA ---------- */
const people = [];      // ["Alice", "Bob", ...]
const bills  = [];      // [{paidBy, amount, sharedBy: []}, ...]

/* ---------- DOM ELEMENTS ---------- */
const personNameInp = document.getElementById('personName');
const addPersonBtn  = document.getElementById('addPerson');
const peopleList    = document.getElementById('peopleList');

const paidBySel     = document.getElementById('paidBy');
const amountInp     = document.getElementById('amount');
const shareBoxesDiv = document.getElementById('shareCheckboxes');
const addBillBtn    = document.getElementById('addBill');
const billsList     = document.getElementById('billsList');

const calcBtn       = document.getElementById('calculate');
const resultDiv     = document.getElementById('result');

/* ---------- UI REFRESH ---------- */
function refreshPeopleUI() {
  // dropdown + checkboxes
  paidBySel.innerHTML = people.map(p => `<option value="${p}">${p}</option>`).join('');
  shareBoxesDiv.innerHTML = people.map(p => `
    <label><input type="checkbox" class="share" value="${p}"> ${p}</label>
  `).join('');
  // list with remove button
  peopleList.innerHTML = people.map((p, i) => `
    <li>${p} <span class="remove" data-index="${i}">x</span></li>
  `).join('');
}
function refreshBillsUI() {
  billsList.innerHTML = bills.map((b, i) => `
    <li>${b.paidBy} paid ₹${b.amount.toFixed(2)} shared with ${b.sharedBy.join(', ')}
        <span class="remove" data-bill="${i}">x</span></li>
  `).join('');
}

/* ---------- PEOPLE HANDLERS ---------- */
addPersonBtn.addEventListener('click', () => {
  const name = personNameInp.value.trim();
  if (name && !people.includes(name)) {
    people.push(name);
    personNameInp.value = '';
    refreshPeopleUI();
  }
});
peopleList.addEventListener('click', e => {
  if (e.target.classList.contains('remove')) {
    const idx = +e.target.dataset.index;
    people.splice(idx, 1);
    refreshPeopleUI();
  }
});

/* ---------- BILL HANDLERS ---------- */
addBillBtn.addEventListener('click', () => {
  const paidBy = paidBySel.value;
  const amount = parseFloat(amountInp.value);
  const shared = Array.from(document.querySelectorAll('.share:checked'))
                     .map(cb => cb.value);
  if (!paidBy || isNaN(amount) || amount <= 0 || shared.length === 0) {
    alert('Please fill all fields correctly.');
    return;
  }
  bills.push({ paidBy, amount, sharedBy: shared });
  amountInp.value = '';
  document.querySelectorAll('.share').forEach(cb => cb.checked = false);
  refreshBillsUI();
});
billsList.addEventListener('click', e => {
  if (e.target.classList.contains('remove')) {
    const idx = +e.target.dataset.bill;
    bills.splice(idx, 1);
    refreshBillsUI();
  }
});

/* ---------- CALCULATION ---------- */
calcBtn.addEventListener('click', () => {
  if (people.length === 0 || bills.length === 0) {
    alert('Add at least one person and one bill.');
    return;
  }

  /* 1. total spent per person */
  const spent = {};
  people.forEach(p => spent[p] = 0);
  bills.forEach(b => spent[b.paidBy] += b.amount);

  /* 2. total owed per person */
  const owed = {};
  people.forEach(p => owed[p] = 0);
  bills.forEach(b => {
    const share = b.amount / b.sharedBy.length;
    b.sharedBy.forEach(p => owed[p] += share);
  });

  /* 3. net balance (positive to receive, negative to pay) */
  const balance = {};
  people.forEach(p => balance[p] = owed[p] - spent[p]);

  /* 4. minimize transactions */
  const transactions = [];
  const creditors = Object.entries(balance)
                         .filter(([,v]) => v > 0.005)
                         .map(([n,v]) => ({name:n, amount:v}));
  const debtors   = Object.entries(balance)
                         .filter(([,v]) => v < -0.005)
                         .map(([n,v]) => ({name:n, amount:-v}));

  let c = 0, d = 0;
  while (c < creditors.length && d < debtors.length) {
    const pay = Math.min(creditors[c].amount, debtors[d].amount);
    transactions.push({
      from: debtors[d].name,
      to:   creditors[c].name,
      amount: pay
    });
    creditors[c].amount -= pay;
    debtors[d].amount   -= pay;
    if (creditors[c].amount < 0.005) c++;
    if (debtors[d].amount   < 0.005) d++;
  }

  /* 5. display */
  let html = '<h3>Result</h3>';
  if (transactions.length === 0) {
    html += '<p>No money needs to be transferred – everything is even!</p>';
  } else {
    html += '<ul>';
    transactions.forEach(t => {
      html += `<li class="transaction"><strong>${t.from}</strong> to <strong>${t.to}</strong>: 
               ₹${t.amount.toFixed(2)}</li>`;
    });
    html += '</ul>';
  }
  resultDiv.innerHTML = html;
  resultDiv.style.display = 'block';
});