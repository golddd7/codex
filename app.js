const movementDialog = document.getElementById("movement-dialog");
const openMovementButton = document.getElementById("open-movement");
const closeDialogButton = document.getElementById("close-dialog");
const movementForm = document.getElementById("movement-form");
const movementList = document.getElementById("movement-list");
const fixedForm = document.getElementById("fixed-form");
const fixedList = document.getElementById("fixed-list");
const goalForm = document.getElementById("goal-form");
const goalList = document.getElementById("goal-list");

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const state = {
  movements: JSON.parse(localStorage.getItem("movements") || "[]"),
  fixed: JSON.parse(localStorage.getItem("fixedExpenses") || "[]"),
  goals: JSON.parse(localStorage.getItem("goals") || "[]"),
};

const categories = [
  "Alimentação",
  "Aluguel",
  "Transporte",
  "Lazer",
  "Contas",
  "Outros",
];

function saveState() {
  localStorage.setItem("movements", JSON.stringify(state.movements));
  localStorage.setItem("fixedExpenses", JSON.stringify(state.fixed));
  localStorage.setItem("goals", JSON.stringify(state.goals));
}

function formatCurrency(value) {
  return currencyFormatter.format(value || 0);
}

function isCurrentMonth(dateValue) {
  const date = new Date(dateValue);
  const now = new Date();
  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
}

function calculateTotals() {
  const currentMonthMovements = state.movements.filter((item) =>
    isCurrentMonth(item.date)
  );

  const monthIncome = currentMonthMovements
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.value, 0);

  const monthExpense = currentMonthMovements
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.value, 0);

  const currentBalance = state.movements.reduce((sum, item) => {
    return sum + (item.type === "income" ? item.value : -item.value);
  }, 0);

  const fixedTotal = state.fixed.reduce((sum, item) => sum + item.value, 0);

  const categoryTotals = categories.reduce((acc, category) => {
    acc[category] = currentMonthMovements
      .filter((item) => item.type === "expense" && item.category === category)
      .reduce((sum, item) => sum + item.value, 0);
    return acc;
  }, {});

  const goalRequirements = state.goals.map((goal) => {
    const deadline = new Date(`${goal.deadline}-01`);
    const now = new Date();
    const monthsRemaining =
      (deadline.getFullYear() - now.getFullYear()) * 12 +
      (deadline.getMonth() - now.getMonth()) +
      1;
    const safeMonths = Math.max(monthsRemaining, 1);
    return {
      ...goal,
      monthlyNeeded: goal.value / safeMonths,
    };
  });

  const monthlySavingsTarget = goalRequirements.reduce(
    (sum, goal) => sum + goal.monthlyNeeded,
    0
  );

  const forecastBalance = monthIncome - monthExpense - fixedTotal;
  const remainingBudget = monthIncome - monthExpense - fixedTotal - monthlySavingsTarget;
  const forecastLeftover = monthIncome - monthExpense - fixedTotal;

  return {
    monthIncome,
    monthExpense,
    currentBalance,
    fixedTotal,
    categoryTotals,
    monthlySavingsTarget,
    remainingBudget,
    forecastBalance,
    forecastLeftover,
    goalRequirements,
  };
}

function renderMovements() {
  movementList.innerHTML = "";
  const sorted = [...state.movements].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  if (!sorted.length) {
    movementList.innerHTML = "<li>Sem movimentações ainda.</li>";
    return;
  }

  sorted.forEach((movement) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div>
        <strong>${movement.type === "income" ? "Entrada" : "Saída"}</strong>
        <span>${movement.category} • ${movement.date}</span>
        ${movement.note ? `<span>${movement.note}</span>` : ""}
      </div>
      <strong>${movement.type === "income" ? "+" : "-"}${formatCurrency(
      movement.value
    )}</strong>
    `;
    movementList.appendChild(li);
  });
}

function renderFixed() {
  fixedList.innerHTML = "";
  if (!state.fixed.length) {
    fixedList.innerHTML = "<li>Cadastre seus gastos fixos principais.</li>";
    return;
  }

  state.fixed.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div>
        <strong>${item.name}</strong>
        <span>Mensal</span>
      </div>
      <strong>${formatCurrency(item.value)}</strong>
    `;
    fixedList.appendChild(li);
  });
}

function renderGoals(goalRequirements) {
  goalList.innerHTML = "";
  if (!goalRequirements.length) {
    goalList.innerHTML = "<p>Defina metas para receber orientações automáticas.</p>";
    return;
  }

  goalRequirements.forEach((goal) => {
    const progress = Math.min(
      (goal.saved || 0) / goal.value || 0,
      1
    );
    const card = document.createElement("div");
    card.className = "goal-card";
    card.innerHTML = `
      <h4>${goal.name}</h4>
      <p>Meta total: ${formatCurrency(goal.value)} • Até ${goal.deadline}</p>
      <p>Guardar por mês: <strong>${formatCurrency(goal.monthlyNeeded)}</strong></p>
      <div class="progress"><span style="width:${progress * 100}%"></span></div>
      <span>${Math.round(progress * 100)}% concluído</span>
    `;
    goalList.appendChild(card);
  });
}

function renderCategories(categoryTotals) {
  const container = document.getElementById("category-bars");
  container.innerHTML = "";
  const maxValue = Math.max(...Object.values(categoryTotals), 1);

  categories.forEach((category) => {
    const value = categoryTotals[category] || 0;
    const row = document.createElement("div");
    row.className = "category-bar";
    row.innerHTML = `
      <span>${category}</span>
      <div class="bar"><span style="width:${(value / maxValue) * 100}%"></span></div>
      <strong>${formatCurrency(value)}</strong>
    `;
    container.appendChild(row);
  });
}

function renderDashboard() {
  const totals = calculateTotals();

  document.getElementById("current-balance").textContent = formatCurrency(
    totals.currentBalance
  );
  document.getElementById("month-income").textContent = formatCurrency(
    totals.monthIncome
  );
  document.getElementById("month-expense").textContent = formatCurrency(
    totals.monthExpense
  );
  document.getElementById("remaining-budget").textContent = formatCurrency(
    Math.max(totals.remainingBudget, 0)
  );
  document.getElementById("monthly-savings").textContent = formatCurrency(
    totals.monthlySavingsTarget
  );

  document.getElementById("monthly-total-income").textContent = formatCurrency(
    totals.monthIncome
  );
  document.getElementById("monthly-total-expense").textContent = formatCurrency(
    totals.monthExpense
  );
  document.getElementById("monthly-balance").textContent = formatCurrency(
    totals.monthIncome - totals.monthExpense
  );

  document.getElementById("forecast-spend").textContent = formatCurrency(
    Math.max(totals.remainingBudget, 0)
  );
  document.getElementById("forecast-leftover").textContent = formatCurrency(
    totals.forecastLeftover
  );
  document.getElementById("forecast-balance").textContent = formatCurrency(
    totals.forecastBalance
  );

  const instructionTarget = Math.max(totals.remainingBudget, 0);
  const instructions = `Para atingir suas metas, você deve guardar ${formatCurrency(
    totals.monthlySavingsTarget
  )} este mês. Seu limite de gastos variáveis é ${formatCurrency(
    instructionTarget
  )}.`;
  document.getElementById("instructions-text").textContent = instructions;

  renderMovements();
  renderFixed();
  renderGoals(totals.goalRequirements);
  renderCategories(totals.categoryTotals);
}

openMovementButton.addEventListener("click", () => movementDialog.showModal());
closeDialogButton.addEventListener("click", () => movementDialog.close());

movementForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(movementForm);
  const movement = {
    date: formData.get("date"),
    type: formData.get("type"),
    value: Number(formData.get("value")),
    category: formData.get("category"),
    note: formData.get("note"),
  };
  state.movements.push(movement);
  saveState();
  movementForm.reset();
  movementDialog.close();
  renderDashboard();
});

fixedForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(fixedForm);
  state.fixed.push({
    name: formData.get("name"),
    value: Number(formData.get("value")),
  });
  saveState();
  fixedForm.reset();
  renderDashboard();
});

goalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(goalForm);
  state.goals.push({
    name: formData.get("name"),
    value: Number(formData.get("value")),
    deadline: formData.get("deadline"),
    saved: 0,
  });
  saveState();
  goalForm.reset();
  renderDashboard();
});

renderDashboard();
