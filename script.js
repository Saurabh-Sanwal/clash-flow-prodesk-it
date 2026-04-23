let salary = 0;
let expenses = [];
let chart;

// Elements
const salaryInput = document.getElementById("salaryInput");
const expenseName = document.getElementById("expenseName");
const expenseAmount = document.getElementById("expenseAmount");

const salaryEl = document.getElementById("salary");
const totalExpenseEl = document.getElementById("totalExpense");
const balanceEl = document.getElementById("balance");

const list = document.getElementById("list");
window.onload = () => {
  salary = Number(localStorage.getItem("salary")) || 0;
  expenses = JSON.parse(localStorage.getItem("expenses")) || [];
  updateUI();
};

document.getElementById("saveSalary").onclick = () => {
  salary = Number(salaryInput.value);

  if (salary <= 0) {
    alert("Enter valid salary");
    return;
  }

  localStorage.setItem("salary", salary);
  updateUI();
};
// ✅ ADD EXPENSE
document.getElementById("addExpense").onclick = () => {
  const name = expenseName.value.trim();
  const amount = Number(expenseAmount.value);

  if (!name || amount <= 0) {
    alert("Invalid input");
    return;
  }

  expenses.push({ name, amount });

  localStorage.setItem("expenses", JSON.stringify(expenses));

  expenseName.value = "";
  expenseAmount.value = "";

  updateUI();
};

function deleteExpense(index) {
  expenses.splice(index, 1);
  localStorage.setItem("expenses", JSON.stringify(expenses));
  updateUI();
}

function updateUI() {
  list.innerHTML = "";

  let total = 0;

  expenses.forEach((e, i) => {
    total += e.amount;

    const li = document.createElement("li");

    li.innerHTML = `
      ${e.name} - ₹${e.amount}
      <span class="delete" onclick="deleteExpense(${i})">🗑️</span>
    `;

    list.appendChild(li);
  });

  const balance = salary - total;

  salaryEl.innerText = salary;
  totalExpenseEl.innerText = total;
  balanceEl.innerText = balance;

  updateChart(total, balance);
}

function updateChart(expense, balance) {
  const ctx = document.getElementById("chart");

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: ["Expenses", "Balance"],
      datasets: [{
        data: [expense, balance],
        backgroundColor: ["#ef4444", "#22c55e"],
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          labels: {
            color: "white",
            font: {
              size: 14
            }
          }
        }
      }
    }
  });
}


document.getElementById("download").onclick = () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFont("helvetica", "normal"); // FIX FONT
  doc.setFontSize(14);

  let y = 20;

  doc.text("Cash Flow Report", 20, y);
  y += 12;

  let total = expenses.reduce((sum, e) => sum + e.amount, 0);

  doc.text("Salary: Rs " + salary, 20, y);
  y += 10;

  doc.text("Expenses: Rs " + total, 20, y);
  y += 10;

  doc.text("Balance: Rs " + (salary - total), 20, y);
  y += 12;

  doc.text("Expenses List:", 20, y);
  y += 10;

  expenses.forEach((e, i) => {
    doc.text((i + 1) + ". " + e.name + " - Rs " + e.amount, 20, y);
    y += 8; 
  });

  doc.save("report.pdf");
};