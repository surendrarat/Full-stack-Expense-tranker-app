
// =====================================
// 1. LOAD SAVED TRANSACTIONS
// =====================================

let transactions = [];

try {
  const savedTransactions = localStorage.getItem("expenseTransactions");

  if (savedTransactions) {
    transactions = JSON.parse(savedTransactions);
  }
} catch (error) {
  console.error("Unable to load transactions:", error);
  transactions = [];
}


// =====================================
// 2. SELECT HTML ELEMENTS
// =====================================

const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const transactionList = document.getElementById("transactionList");

const categoryInput = document.getElementById("category");
const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");
const filterCategory = document.getElementById("filterCategory");

// connect the script.js to chart.js
let incomeExpenseChart=null;
let categoryChart=null;

// =====================================
// 3. CURRENCY FORMATTER
// =====================================

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR"
});


// =====================================
// 4. SAVE TRANSACTIONS
// =====================================

function saveTransactions() {
  localStorage.setItem(
    "expenseTransactions",
    JSON.stringify(transactions)
  );
}


// =====================================
// 5. FILTER AND SEARCH
// =====================================

function getFilteredTransactions() {
  let filteredTransactions = transactions;

  // Filter by income or expense
  if (filterType.value !== "all") {
    filteredTransactions = filteredTransactions.filter(function(transaction) {
      return transaction.type === filterType.value;
    });
  }

  // Filter by category
  if (filterCategory.value !== "all") {
    filteredTransactions = filteredTransactions.filter(function(transaction) {
      return transaction.category === filterCategory.value;
    });
  }

  // Search by description
  const searchText = searchInput.value.toLowerCase().trim();

  if (searchText !== "") {
    filteredTransactions = filteredTransactions.filter(function(transaction) {
      return transaction.description.toLowerCase().includes(searchText);
    });
  }

  return filteredTransactions;
}


// =====================================
// 6. RENDER TRANSACTIONS
// =====================================

function renderTransactions() {
  transactionList.innerHTML = "";

  const filteredTransactions = getFilteredTransactions();

  filteredTransactions.forEach(function(transaction) {
    const listItem = document.createElement("li");

    listItem.dataset.id = transaction.id;

    const description = document.createElement("span");
    description.textContent = transaction.description;

    const category = document.createElement("span");
    category.textContent = transaction.category || "Other";

    const amount = document.createElement("span");

    if (transaction.type === "income") {
      amount.textContent = "+" + currencyFormatter.format(transaction.amount);
      amount.style.color = "green";
    } else {
      amount.textContent = "-" + currencyFormatter.format(transaction.amount);
      amount.style.color = "red";
    }

    // Edit button
    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.dataset.action = "edit";
    editBtn.type = "button";

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.dataset.action = "delete";
    deleteBtn.type = "button";

    listItem.append(
      description,
      category,
      amount,
      editBtn,
      deleteBtn
    );

    transactionList.append(listItem);
  });
}


// =====================================
// 7. UPDATE SUMMARY
// =====================================

function updateSummary() {
  const totalIncome = transactions
    .filter(function(transaction) {
      return transaction.type === "income";
    })
    .reduce(function(total, transaction) {
      return total + transaction.amount;
    }, 0);

  const totalExpenses = transactions
    .filter(function(transaction) {
      return transaction.type === "expense";
    })
    .reduce(function(total, transaction) {
      return total + transaction.amount;
    }, 0);

  const balance = totalIncome - totalExpenses;

  document.getElementById("income").textContent =
    currencyFormatter.format(totalIncome);

  // Make sure your HTML ID is exactly "expenses"
  document.getElementById("expenses").textContent =
    currencyFormatter.format(totalExpenses);

  document.getElementById("balance").textContent =
    currencyFormatter.format(balance);

  document.getElementById("transactionCount").textContent =
    transactions.length;
}
//----------------------------------------make extra attention --------
// for connecting the chart.js and js 
function updateCharts() {

  // Calculate income
  const totalIncome = transactions
    .filter(function(transaction) {
      return transaction.type === "income";
    })
    .reduce(function(total, transaction) {
      return total + transaction.amount;
    }, 0);

  // Calculate expenses
  const totalExpenses = transactions
    .filter(function(transaction) {
      return transaction.type === "expense";
    })
    .reduce(function(total, transaction) {
      return total + transaction.amount;
    }, 0);

  // Destroy old chart before creating a new one
  if (incomeExpenseChart) {
    incomeExpenseChart.destroy();
  }

  incomeExpenseChart = new Chart(
    document.getElementById("incomeExpenseChart"),
    {
      type: "doughnut",

      data: {
        labels: ["Income", "Expenses"],

        datasets: [{
          data: [totalIncome, totalExpenses],
          backgroundColor: ["#16a34a", "#ef4444"]
        }]
      },

      options: {
        responsive: true,
        maintainAspectRatio: true
      }
    }
  );


  // Calculate category-wise expenses
  const categoryTotals = {};

  transactions.forEach(function(transaction) {
    if (transaction.type === "expense") {

      const category = transaction.category || "Other";

      if (categoryTotals[category]) {
        categoryTotals[category] += transaction.amount;
      } else {
        categoryTotals[category] = transaction.amount;
      }
    }
  });

  if (categoryChart) {
    categoryChart.destroy();
  }

  categoryChart = new Chart(
    document.getElementById("categoryChart"),
    {
      type: "pie",

      data: {
        labels: Object.keys(categoryTotals),

        datasets: [{
          data: Object.values(categoryTotals)
        }]
      },

      options: {
        responsive: true,
        maintainAspectRatio: true
      }
    }
  );
}


// =====================================
// 8. ADD NEW TRANSACTION
// =====================================

transactionForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeInput.value;

  if (!description || !Number.isFinite(amount) || amount <= 0) {
    alert("Enter a valid description and amount.");
    return;
  }

  const transaction = {
    id: Date.now(),
    description: description,
    amount: amount,
    type: type,
    category: categoryInput.value
  };

  transactions.push(transaction);

  // Save immediately after adding
  saveTransactions();

  renderTransactions();
  updateSummary();
  updateCharts();

  transactionForm.reset();
});


// =====================================
// 9. EDIT AND DELETE TRANSACTIONS
// =====================================

transactionList.addEventListener("click", function(event) {
  const button = event.target.closest("button");

  if (!button || !transactionList.contains(button)) {
    return;
  }

  const listItem = button.closest("li");

  if (!listItem) return;

  const transactionId = Number(listItem.dataset.id);

  const selectedTransaction = transactions.find(function(transaction) {
    return transaction.id === transactionId;
  });

  if (!selectedTransaction) return;

  const action = button.dataset.action;

  if (action === "edit") {
    const newDescription = prompt(
      "Enter new description:",
      selectedTransaction.description
    );

    if (newDescription === null) return;

    const updatedDescription = newDescription.trim();

    if (updatedDescription === "") {
      alert("Description cannot be empty!");
      return;
    }

    const newAmount = prompt(
      "Enter new amount:",
      selectedTransaction.amount
    );

    if (newAmount === null) return;

    const updatedAmount = Number(newAmount);

    if (!Number.isFinite(updatedAmount) || updatedAmount <= 0) {
      alert("Enter a valid positive amount!");
      return;
    }

    selectedTransaction.description = updatedDescription;
    selectedTransaction.amount = updatedAmount;

  } else if (action === "delete") {
    const shouldDelete = confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!shouldDelete) return;

    const transactionIndex = transactions.findIndex(function(transaction) {
      return transaction.id === transactionId;
    });

    if (transactionIndex !== -1) {
      transactions.splice(transactionIndex, 1);
    }

  } else {
    return;
  }

  saveTransactions();
  renderTransactions();
  updateSummary();
  updateCharts();
});


// =====================================
// 10. FILTER EVENT LISTENERS
// =====================================

// Type filter
filterType.addEventListener("change", function() {
  renderTransactions();
});

// Category filter
filterCategory.addEventListener("change", function() {
  renderTransactions();
});

// Search while typing
searchInput.addEventListener("input", function() {
  renderTransactions();
});


// =====================================
// 11. INITIAL APPLICATION RENDERING
// =====================================
renderTransactions();
updateSummary();
updateCharts();
