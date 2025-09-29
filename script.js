let categoryChart;
let monthlyGraph;

// Elements
const expenseForm = document.getElementById("expense-form");
const expensesUl = document.getElementById("expenses-ul");
const totalExpenseEl = document.getElementById("total-expense").querySelector("p");
const remainingBudgetEl = document.getElementById("remaining-budget").querySelector("p");
const totalSavingsEl = document.getElementById("total-savings").querySelector("p");
const budgetInput = document.getElementById("monthly-budget-input");
const salaryInput = document.getElementById("monthly-salary-input");
const setBudgetBtn = document.getElementById("set-budget-btn");
const budgetFeedback = document.getElementById("budget-feedback");
const darkModeToggle = document.getElementById("dark-mode-toggle");
const historyUl = document.getElementById("history-ul");
const historySearch = document.getElementById("history-search");

let monthlyBudget = localStorage.getItem("monthlyBudget") ? parseFloat(localStorage.getItem("monthlyBudget")) : 0;
let monthlySalary = localStorage.getItem("monthlySalary") ? parseFloat(localStorage.getItem("monthlySalary")) : 0;
let expenses = localStorage.getItem("expenses") ? JSON.parse(localStorage.getItem("expenses")) : [];

const categories = ["Food", "Travel", "Shopping", "Bills", "Others"];

// Initialize
budgetInput.value = monthlyBudget || "";
salaryInput.value = monthlySalary || "";
updateDashboard();
renderExpenses();
renderCategoryChart();
renderMonthlyGraph();
renderHistory();

// Set Budget & Salary
setBudgetBtn.addEventListener("click", () => {
    const budget = parseFloat(budgetInput.value);
    const salary = parseFloat(salaryInput.value);

    if (!isNaN(budget) && budget > 0) {
        monthlyBudget = budget;
        localStorage.setItem("monthlyBudget", monthlyBudget);
    }

    if (!isNaN(salary) && salary > 0) {
        monthlySalary = salary;
        localStorage.setItem("monthlySalary", monthlySalary);
    }

    budgetFeedback.textContent = `✅ Budget set to ₹${monthlyBudget}, Salary set to ₹${monthlySalary}`;
    updateDashboard();
});

// Add Expense
expenseForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const amount = parseFloat(document.getElementById("expense-amount").value);
    const category = document.getElementById("expense-category").value;
    let title = document.getElementById("expense-title").value.trim();
    const date = document.getElementById("expense-date").value;

    if (isNaN(amount) || amount <= 0) {
        alert("Please enter a valid amount!");
        return;
    }

    if (!date) {
        alert("Please select a date!");
        return;
    }

    if (!category) {
        alert("Please select a category!");
        return;
    }

    if (title === "") title = "No Name";

    expenses.push({ title, amount, category, date });
    localStorage.setItem("expenses", JSON.stringify(expenses));

    renderExpenses();
    updateDashboard();
    renderCategoryChart();
    renderMonthlyGraph();
    renderHistory();
    expenseForm.reset();
});

// Update Dashboard
function updateDashboard() {
    const totalExpense = expenses.reduce((acc, item) => acc + item.amount, 0);
    const remaining = monthlyBudget - totalExpense;
    const savings = monthlySalary - totalExpense;

    totalExpenseEl.textContent = `₹${totalExpense}`;
    remainingBudgetEl.textContent = `₹${remaining}`;
    totalSavingsEl.textContent = `₹${savings > 0 ? savings : 0}`;

    const remainingCard = document.getElementById("remaining-budget");
    if (monthlyBudget > 0 && totalExpense >= 0.8 * monthlyBudget) {
        remainingCard.style.background = "#ffcccc";
    } else {
        remainingCard.style.background = "white";
    }
}

// Render Expense List
function renderExpenses() {
    expensesUl.innerHTML = "";
    expenses.forEach(exp => {
        const li = document.createElement("li");
        li.textContent = `${exp.date} | ${exp.title} - ₹${exp.amount} [${exp.category}]`;
        expensesUl.appendChild(li);
    });
}

// Render History with Delete
function renderHistory(filter = "") {
    historyUl.innerHTML = "";
    const filtered = expenses.filter(e =>
        e.title.toLowerCase().includes(filter.toLowerCase()) ||
        e.category.toLowerCase().includes(filter.toLowerCase()) ||
        e.date.includes(filter)
    );

    filtered.forEach((exp) => {
        const li = document.createElement("li");
        li.textContent = `${exp.date} | ${exp.title} - ₹${exp.amount} [${exp.category}]`;

        // Delete Button
        const delBtn = document.createElement("button");
        delBtn.textContent = "Delete";

        delBtn.addEventListener("click", () => {
            const idx = expenses.findIndex(e =>
                e.title === exp.title &&
                e.amount === exp.amount &&
                e.category === exp.category &&
                e.date === exp.date
            );
            if (idx > -1) {
                expenses.splice(idx, 1);
                localStorage.setItem("expenses", JSON.stringify(expenses));
                renderExpenses();
                updateDashboard();
                renderCategoryChart();
                renderMonthlyGraph();
                renderHistory(historySearch.value);
            }
        });

        li.appendChild(delBtn);
        historyUl.appendChild(li);
    });
}

// History Search
historySearch.addEventListener("input", (e) => {
    renderHistory(e.target.value);
});

// Category Chart
function renderCategoryChart() {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    const data = categories.map(cat =>
        expenses.filter(e => e.category === cat)
            .reduce((a, b) => a + b.amount, 0)
    );

    if (categoryChart) categoryChart.destroy();
    categoryChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: categories,
            datasets: [{
                label: 'Expenses by Category',
                data: data,
                backgroundColor: ['#4caf50', '#2196f3', '#ff9800', '#9c27b0', '#f44336']
            }]
        },
        options: { responsive: true, scales: { y: { beginAtZero: true } } }
    });
}

// Monthly Expense Trend Graph
function renderMonthlyGraph() {
    const ctx = document.getElementById('monthlyGraph').getContext('2d');

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyData = new Array(12).fill(0);
    const currentMonth = new Date().getMonth();

    monthlyData[currentMonth] = expenses.reduce((acc, e) => acc + e.amount, 0);

    if (monthlyGraph) monthlyGraph.destroy();
    monthlyGraph = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Monthly Expense',
                data: monthlyData,
                borderColor: '#4caf50',
                fill: false,
                tension: 0.1
            }]
        },
        options: { responsive: true, scales: { y: { beginAtZero: true } } }
    });
}

// Dark Mode Toggle
darkModeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    darkModeToggle.textContent = document.body.classList.contains("dark-mode") ? "☀️ Light Mode" : "🌙 Dark Mode";
});

