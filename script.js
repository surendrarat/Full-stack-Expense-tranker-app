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

      listItem.append(description,amount);
      transactionList.append(listItem);
    });
}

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

  document.getElementById("Expense").textContent=currencyFormatter.format(totalExpenses)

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
