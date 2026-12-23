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

  console.log(transactions);

  // Reset form
  transactionForm.reset();
})
