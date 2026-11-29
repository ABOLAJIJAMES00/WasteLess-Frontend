// ================== DEMO LOGIN ==================
// There is no login API yet, so this only checks the form and saves the user in the browser.
// Later, if the backend adds POST /api/login, call it inside logIn() instead.

// Already logged in? Skip the login page.
if (localStorage.getItem("wasteless_user") || sessionStorage.getItem("wasteless_user")) {
  window.location.href = "index.html";
}

// ---------- 0. Impact numbers on the left panel ----------
// Same sample simulation the dashboard uses, with its default settings
const sample = mockSimulate(DEFAULT_INPUTS).summary_metrics;
document.querySelector("#stat-wastage").textContent =
  (sample.baseline_wastage_pct - sample.optimized_wastage_pct).toFixed(1) + " pts";
document.querySelector("#stat-doses").textContent = sample.doses_saved.toLocaleString();
document.querySelector("#stat-savings").textContent = "$" + Math.round(sample.procurement_savings_usd).toLocaleString();

const form = document.querySelector("#login-form");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");


// ---------- 1. Show / hide password ----------
// Eye icons from Heroicons (20 solid, MIT licence)
const EYE_OPEN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"/><path fill-rule="evenodd" d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clip-rule="evenodd"/></svg>`;
const EYE_CLOSED = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M3.28 2.22a.75.75 0 0 0-1.06 1.06l14.5 14.5a.75.75 0 1 0 1.06-1.06l-1.745-1.745a10.029 10.029 0 0 0 3.3-4.38 1.651 1.651 0 0 0 0-1.185A10.004 10.004 0 0 0 9.999 3a9.956 9.956 0 0 0-4.744 1.194L3.28 2.22ZM7.752 6.69l1.092 1.092a2.5 2.5 0 0 1 3.374 3.373l1.091 1.092a4 4 0 0 0-5.557-5.557Z" clip-rule="evenodd"/><path d="m10.748 13.93 2.523 2.523a9.987 9.987 0 0 1-3.27.547c-4.258 0-7.894-2.66-9.337-6.41a1.651 1.651 0 0 1 0-1.186A10.007 10.007 0 0 1 2.839 6.02L6.07 9.252a4 4 0 0 0 4.678 4.678Z"/></svg>`;

document.querySelector("#toggle-password").addEventListener("click", event => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  const button = event.currentTarget;
  button.innerHTML = isHidden ? EYE_CLOSED : EYE_OPEN;
  button.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
});


// ---------- 2. Error messages ----------
function showError(input, message) {
  const field = input.closest(".field");      // the <div class="field"> around the input
  field.classList.add("invalid");
  field.querySelector(".error").textContent = message;
}

function clearError(input) {
  const field = input.closest(".field");
  field.classList.remove("invalid");
  field.querySelector(".error").textContent = "";
}

// Remove the error as soon as the user starts typing again
[emailInput, passwordInput].forEach(input => {
  input.addEventListener("input", () => clearError(input));
});


// ---------- 3. Check the form ----------
function validate() {
  let ok = true;
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (email === "") {
    showError(emailInput, "Please enter your email or staff ID.");
    ok = false;
  } else if (email.includes("@") && !/^\S+@\S+\.\S+$/.test(email)) {
    // It has an @, so it should look like an email: something@something.something
    showError(emailInput, "That email doesn't look right.");
    ok = false;
  }

  if (password === "") {
    showError(passwordInput, "Please enter your password.");
    ok = false;
  } else if (password.length < 4) {
    showError(passwordInput, "Password must be at least 4 characters.");
    ok = false;
  }

  return ok;
}


// ---------- 4. Turn an email into a display name ----------
// "amina.bello@clinic.org" -> "Amina Bello"
function nameFromEmail(email) {
  const beforeAt = email.split("@")[0];
  return beforeAt
    .split(/[._-]/)                                     // split on . _ or -
    .filter(part => part !== "")
    .map(part => part[0].toUpperCase() + part.slice(1))
    .join(" ");
}


// ---------- 5. Save the user and open the dashboard ----------
function logIn(user, remember) {
  const text = JSON.stringify(user);
  // Remember me = keep after the browser closes (localStorage)
  // Otherwise  = forget when the tab closes (sessionStorage)
  if (remember) {
    localStorage.setItem("wasteless_user", text);
  } else {
    sessionStorage.setItem("wasteless_user", text);
  }
  window.location.href = "index.html";
}

form.addEventListener("submit", event => {
  event.preventDefault(); // stop the page reloading
  if (!validate()) return;

  const email = emailInput.value.trim();
  logIn({
    name: nameFromEmail(email),
    email: email,
    clinic: document.querySelector("#clinic").value
  }, document.querySelector("#remember").checked);
});


// ---------- 6. One-click demo account (for judges) ----------
document.querySelector("#demo-btn").addEventListener("click", () => {
  logIn({
    name: "Amina Bello",
    email: "demo@wasteless.org",
    clinic: "Rural Clinic · Sub-Saharan Africa"
  }, false);
});
