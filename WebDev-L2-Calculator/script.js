const display = document.getElementById("display");
const previous = document.getElementById("previous");
const buttons = document.querySelector(".buttons");

let current = "0";
let stored = null;
let operator = null;
let resetNext = false;

function updateDisplay() {
  display.value = current;
}

function inputNumber(number) {
  if (current === "Error") clearAll();

  if (resetNext) {
    current = number === "." ? "0." : number;
    resetNext = false;
  } else if (number === ".") {
    if (!current.includes(".")) current += ".";
  } else {
    current = current === "0" ? number : current + number;
  }

  updateDisplay();
}

function calculate(a, b, op) {
  switch (op) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "*":
      return a * b;
    case "/":
      if (b === 0) throw new Error("Cannot divide by zero");
      return a / b;
    default:
      return b;
  }
}

function chooseOperator(nextOperator) {
  const value = Number(current);

  if (operator && !resetNext) {
    try {
      const result = calculate(stored, value, operator);
      stored = result;
      current = String(Number(result.toPrecision(12)));
      updateDisplay();
    } catch {
      current = "Error";
      updateDisplay();
      clearState();
      return;
    }
  } else {
    stored = value;
  }

  operator = nextOperator;
  previous.textContent = `${stored} ${operator}`;
  resetNext = true;
}

function showResult() {
  if (operator === null || stored === null) return;

  try {
    const result = calculate(stored, Number(current), operator);

    current = String(Number(result.toPrecision(12)));
    previous.textContent = "";
    clearState();
    resetNext = true;
    updateDisplay();
  } catch (error) {
    current = "Error";
    previous.textContent = error.message;
    clearState();
    updateDisplay();
  }
}

function clearState() {
  stored = null;
  operator = null;
}

function clearAll() {
  current = "0";
  previous.textContent = "";
  clearState();
  resetNext = false;
  updateDisplay();
}

function deleteLast() {
  if (resetNext || current === "Error") {
    current = "0";
    resetNext = false;
  } else {
    current = current.length > 1 ? current.slice(0, -1) : "0";
  }
  updateDisplay();
}

buttons.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number !== undefined) {
    inputNumber(button.dataset.number);
  }

  if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  }

  if (button.dataset.action === "clear") clearAll();
  if (button.dataset.action === "delete") deleteLast();
  if (button.dataset.action === "equals") showResult();
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9.]$/.test(event.key)) inputNumber(event.key);
  else if (["+", "-", "*", "/"].includes(event.key)) {
    chooseOperator(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    showResult();
  } else if (event.key === "Backspace") {
    deleteLast();
  } else if (event.key === "Escape") {
    clearAll();
  }
});

updateDisplay();
