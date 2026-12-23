// create transaction data
const transactions=[];

const transactionForm=document.getElementById("transactionForm")
const descriptionInput=document.getElementById("description")
const amountInput=document.getElementById("amount");
const typeInput=document.getElementById("type");
const transactionList=document.getElementById("transactionList");

// format amount in Indian currency
const currencyFormatter=new Intl.NumberFormat("en-IN",{
  style:"currency",
  currency:"INR"
});

// Render transaction on the webpage
function renderTransactions(){
    transactionList.innerHTML="";
    
    transactions.forEach(function(transaction) {
      const listItem=document.createElement("li");
      listItem.dataset.id = transaction.id;

      const amount = document.createElement("span");
      const description=document.createElement("span");
      description.textContent = transaction.description;
      if(transaction.type==="income"){
        amount.textContent="+" + currencyFormatter.format(transaction.amount);
        amount.style.color="green";
      }
      else {
        amount.textContent="-"+currencyFormatter.format(transaction.amount);
        amount.style.color="red";
      }

     
// Create Edit button
const editBtn = document.createElement("button");
editBtn.textContent = "Edit";
editBtn.dataset.action = "edit";
editBtn.type = "button";

// Create Delete button
const deleteBtn = document.createElement("button");
deleteBtn.textContent = "Delete";
deleteBtn.dataset.action = "delete";
deleteBtn.type = "button";

// Add everything to transaction item
listItem.append(description, amount, editBtn, deleteBtn);

transactionList.append(listItem);

    });
}

// Implement event delegation 

transactionList.addEventListener("click", function(event) {

  // Find clicked button
  const button = event.target.closest("button");

  if (!button || !transactionList.contains(button)) {
    return;
  }

  // Get transaction element
  const listItem = button.closest("li");

  if (!listItem) {
    return;
  }

  // Get transaction ID
  const transactionId = Number(listItem.dataset.id);

  // Find transaction object
  const selectedTransaction = transactions.find(function(transaction) {
    return transaction.id === transactionId;
  });

  if (!selectedTransaction) {
    return;
  }

  // Identify action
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

    transactions.splice(transactionIndex, 1);

  } else {
    return;
  }

  // Update interface and financial calculations
  renderTransactions();
  updateSummary();

});


// add new function to add calculation for income,expenses and total 
function updateSummary(){
  // Calculate total income
  const totalIncome=transactions.filter(function(transaction) {
    return transaction.type==="income";
  })
  .reduce(function(total,transaction) {
    return total+transaction.amount;
  } ,0);

  // calculate total expenses 
  const totalExpenses=transactions.filter(function(transaction) {
    return transaction.type==="expense"
  }).reduce(function(total,transaction){
    return total+transaction.amount;
  },0);

  // calculate remaining balance
  const balance=totalIncome-totalExpenses;

  // Display result in HTML
  document.getElementById("income").textContent=currencyFormatter.format(totalIncome);

  document.getElementById("expense").textContent=currencyFormatter.format(totalExpenses)

  document.getElementById("balance").textContent=currencyFormatter.format(balance);

  document.getElementById("transactionCount").textContent =
  transactions.length;
}



// listen for form submission
transactionForm.addEventListener("submit" ,function(event) {
  event.preventDefault();

  const description=descriptionInput.value.trim();
  const amount =Number(amountInput.value);
  const type=typeInput.value;

  if (!description || !Number.isFinite(amount) || amount<=0) {
    alert("Enter a valid description and amount");
    return;
  }

  // create transaction object 
  const transaction={
    id: Date.now(),
    description:description,
    amount:amount,
    type:type
  };

  // add transaction to array
  transactions.push(transaction);

    renderTransactions();
    updateSummary();

  // Reset form
  transactionForm.reset();
})
