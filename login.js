// ================== DEMO LOGIN ==================
// There is no login API yet, so this only checks the form and saves the user in the browser.
// Later, if the backend adds POST /api/login, call it inside logIn() instead.

// Already logged in? Skip the login page.
if (localStorage.getItem("wasteless_user") || sessionStorage.getItem("wasteless_user")) {
  window.location.href = "index.html";
}

const form = document.querySelector("#login-form");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");


// ---------- 1. Show / hide password ----------
document.querySelector("#toggle-password").addEventListener("click", event => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  event.currentTarget.textContent = isHidden ? "🙈" : "👁";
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
