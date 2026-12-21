const USERS_KEY = "secureAuthUsers";
const SESSION_KEY = "secureAuthSession";

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

async function hashPassword(password) {
  const data = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// Registration
const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document
      .getElementById("registerEmail")
      .value.trim()
      .toLowerCase();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    const message = document.getElementById("message");

    if (!name || !email) {
      message.textContent = "Please enter valid details.";
      return;
    }

    if (password.length < 8) {
      message.textContent = "Password must be at least 8 characters.";
      return;
    }

    if (password !== confirmPassword) {
      message.textContent = "Passwords do not match.";
      return;
    }

    const users = getUsers();

    if (users.some((user) => user.email === email)) {
      message.textContent = "Email already registered.";
      return;
    }

    const passwordHash = await hashPassword(password);

    users.push({
      name,
      email,
      passwordHash,
    });

    saveUsers(users);

    message.style.color = "green";
    message.textContent = "Registration successful! Redirecting...";

    setTimeout(() => {
      window.location.href = "index.html";
    }, 1000);
  });
}

// Login
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document
      .getElementById("loginEmail")
      .value.trim()
      .toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const message = document.getElementById("message");

    const users = getUsers();
    const user = users.find((item) => item.email === email);

    if (!user) {
      message.textContent = "Invalid email or password.";
      return;
    }

    const passwordHash = await hashPassword(password);

    if (user.passwordHash !== passwordHash) {
      message.textContent = "Invalid email or password.";
      return;
    }

    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        email: user.email,
      }),
    );

    window.location.href = "dashboard.html";
  });
}

// Dashboard protection
if (window.location.pathname.endsWith("dashboard.html")) {
  const session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");

  const users = getUsers();
  const currentUser = session
    ? users.find((user) => user.email === session.email)
    : null;

  if (!currentUser) {
    window.location.replace("index.html");
  } else {
    document.getElementById("welcomeMessage").textContent =
      `Welcome, ${currentUser.name}!`;
  }
}

// Logout
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    window.location.replace("index.html");
  });
}
