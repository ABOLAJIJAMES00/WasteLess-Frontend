// ================== 0. WHO IS LOGGED IN? ==================
// login.js saves the user in localStorage ("remember me") or sessionStorage (until the tab closes).
// If nobody is saved, go back to the login page.
const savedUser = localStorage.getItem("wasteless_user") || sessionStorage.getItem("wasteless_user");
if (!savedUser) {
  window.location.href = "login.html";
}
const currentUser = savedUser ? JSON.parse(savedUser) : null;

function showUser(user) {
  if (!user) return;
  // "Amina Bello" -> "AB"
  const initials = user.name.split(" ").map(word => word[0]).join("").slice(0, 2).toUpperCase();
  document.querySelector("#user-initials").textContent = initials;
  document.querySelector("#user-name").textContent = user.name;
  document.querySelector("#clinic-name").textContent = user.clinic;
}
showUser(currentUser);

document.querySelector("#logout").addEventListener("click", () => {
  localStorage.removeItem("wasteless_user");
  sessionStorage.removeItem("wasteless_user");
  window.location.href = "login.html";
});


// ================== ICONS ==================
// Small "mini" icons from Heroicons (20 solid, MIT licence), used inside messages.
const ICONS = {
  warning: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clip-rule="evenodd"/></svg>`,
  danger: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M4.214 3.227a.75.75 0 0 0-1.156-.955 8.97 8.97 0 0 0-1.856 3.825.75.75 0 0 0 1.466.316 7.47 7.47 0 0 1 1.546-3.186ZM16.942 2.272a.75.75 0 0 0-1.157.955 7.47 7.47 0 0 1 1.547 3.186.75.75 0 0 0 1.466-.316 8.971 8.971 0 0 0-1.856-3.825Z"/><path fill-rule="evenodd" d="M10 2a6 6 0 0 0-6 6c0 1.887-.454 3.665-1.257 5.234a.75.75 0 0 0 .515 1.076 32.91 32.91 0 0 0 3.256.508 3.5 3.5 0 0 0 6.972 0 32.903 32.903 0 0 0 3.256-.508.75.75 0 0 0 .515-1.076A11.448 11.448 0 0 1 16 8a6 6 0 0 0-6-6Zm0 14.5a2 2 0 0 1-1.95-1.557 33.54 33.54 0 0 0 3.9 0A2 2 0 0 1 10 16.5Z" clip-rule="evenodd"/></svg>`,
  done: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clip-rule="evenodd"/></svg>`,
  expired: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z" clip-rule="evenodd"/></svg>`
};


// ================== SETTINGS ==================
// While the backend isn't ready, USE_MOCK = true uses mockSimulate() from mock-data.js.
// When the API works, change USE_MOCK to false and put the real address in API_URL.
const USE_MOCK = true;
const API_URL = "http://localhost:8000/api/simulate";

// A vial turns orange below this many hours, and red below DANGER_HOURS.
const WARNING_HOURS = 2;
const DANGER_HOURS = 1;

// Variables shared by several functions
let vials = [];             // the open vials we are counting down
let timerId = null;         // id from setInterval, so we can stop the old timer
let cohortChart = null;     // Chart.js objects, so we can destroy/redraw them
let wastageChart = null;


// ================== 1. GET THE DATA ==================
async function getSimulation(inputs) {
  if (USE_MOCK) {
    return mockSimulate(inputs);
  }

  // Real API call: send the inputs as JSON, get JSON back
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(inputs)
  });
  if (!response.ok) {
    throw new Error(`The server answered with error ${response.status}.`);
  }
  return await response.json();
}


// ================== 2. READ THE FORM ==================
function readForm() {
  const vaccine = document.querySelector("#vaccine_type").value;
  return {
    region_profile: document.querySelector("#region_profile").value,
    vaccine_type: vaccine,
    doses_per_vial: vaccine === "BCG" ? 20 : 10,
    num_clinics: Number(document.querySelector("#num_clinics").value),
    daily_expected_patients: Number(document.querySelector("#daily_expected_patients").value),
    expiry_hours: Number(document.querySelector("#expiry_hours").value),
    cost_per_vial_usd: Number(document.querySelector("#cost_per_vial_usd").value)
  };
}


// ================== 3. SHOW THE STAT CARDS ==================
function showSummary(data) {
  const m = data.summary_metrics;
  const drop = (m.baseline_wastage_pct - m.optimized_wastage_pct).toFixed(1);

  // toLocaleString() adds commas: 11025 -> "11,025"
  document.querySelector("#doses-saved").textContent = m.doses_saved.toLocaleString();
  document.querySelector("#wastage-change").innerHTML =
    `<span class="up">▼ ${drop} pts</span> less wastage`;
  document.querySelector("#vials-spared").textContent = m.vials_spared.toLocaleString();
  document.querySelector("#waste-kg").textContent = `${m.estimated_waste_kg_avoided} kg of medical waste avoided`;
  document.querySelector("#savings").textContent =
    "$" + m.procurement_savings_usd.toLocaleString(undefined, { minimumFractionDigits: 2 });
  document.querySelector("#children").textContent = m.additional_children_immunized.toLocaleString();
  document.querySelector("#clinic-count").textContent =
    `per month across ${data.input.num_clinics.toLocaleString()} clinics`;

  document.querySelector("#baseline-pct").textContent = m.baseline_wastage_pct + "%";
  document.querySelector("#optimized-pct").textContent = m.optimized_wastage_pct + "%";
  document.querySelector("#reduction-pct").textContent = drop + " pts";
}


// ================== 4. DRAW THE CHARTS ==================
function showCharts(data) {
  // If Chart.js didn't load (no internet), skip the charts instead of crashing.
  if (typeof Chart === "undefined") return;

  // Destroy old charts before drawing new ones (otherwise they stack up)
  if (cohortChart) cohortChart.destroy();
  if (wastageChart) wastageChart.destroy();

  // Bar chart: one group of bars per cohort
  cohortChart = new Chart(document.querySelector("#cohort-chart"), {
    type: "bar",
    data: {
      labels: data.cohorts.map(c => c.window_label),
      datasets: [
        { label: "Booked", data: data.cohorts.map(c => c.booked_patients), backgroundColor: "#a9d6e8", borderRadius: 6 },
        { label: "Expected to arrive", data: data.cohorts.map(c => c.predicted_arrivals), backgroundColor: "#045572", borderRadius: 6 }
      ]
    },
    options: {
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } },
      scales: { y: { beginAtZero: true, title: { display: true, text: "Children" } } }
    }
  });

  // Bar chart comparing wastage: walk-in clinic vs WasteLess
  const m = data.summary_metrics;
  wastageChart = new Chart(document.querySelector("#wastage-chart"), {
    type: "bar",
    data: {
      labels: ["Walk-in clinic", "WasteLess"],
      datasets: [{
        label: "Doses wasted (%)",
        data: [m.baseline_wastage_pct, m.optimized_wastage_pct],
        backgroundColor: ["#fca5a5", "#3eaf29"],
        borderRadius: 8
      }]
    },
    options: {
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => v + "%" } } }
    }
  });
}


// ================== 5. COHORT TABLE ==================
function showCohorts(cohorts) {
  const tbody = document.querySelector("#cohort-rows");
  tbody.innerHTML = ""; // clear old rows

  cohorts.forEach(c => {
    const pct = c.expected_utilization_pct;
    // Pick a colour for the utilization badge
    let pillClass = "low";
    if (pct >= 85) pillClass = "good";
    else if (pct >= 65) pillClass = "ok";

    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${c.cohort_id}</strong></td>
      <td>${c.window_label}</td>
      <td>${c.booked_patients}</td>
      <td>${c.predicted_arrivals}</td>
      <td>${c.vials_needed}</td>
      <td>
        <div class="util">
          <div class="progress"><div class="progress-fill" style="width:${pct}%"></div></div>
          <span class="pill ${pillClass}">${pct}%</span>
        </div>
      </td>`;
    tbody.appendChild(row);
  });
}


// ================== 6. OPEN-VIAL COUNTDOWN ==================
function startVials(openVials) {
  // Turn "hours_left" into an exact end time, so the countdown stays correct.
  const now = Date.now();
  vials = openVials.map(v => ({
    ...v,
    expiresAt: now + v.hours_left * 60 * 60 * 1000 // hours -> milliseconds
  }));

  // Stop any old timer, then redraw every second
  clearInterval(timerId);
  renderVials();
  timerId = setInterval(renderVials, 1000);
}

// plural(1, "dose") -> "1 dose", plural(3, "dose") -> "3 doses"
function plural(count, word) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

// 5400000 ms -> "01:30:00"
function formatTime(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map(n => String(n).padStart(2, "0")).join(":");
}

function renderVials() {
  const list = document.querySelector("#vial-list");
  list.innerHTML = "";
  const alerts = [];

  vials.forEach((v, index) => {
    const msLeft = v.expiresAt - Date.now();
    const hoursLeft = msLeft / 3600000;
    const usedUp = v.doses_remaining === 0;
    const expired = msLeft <= 0;

    // Decide the card colour and message
    let cls = "";
    let message = "";   // text under the card
    let icon = "";      // which icon goes in front of it
    if (usedUp) {
      cls = "done used";
      message = "All doses used";
      icon = ICONS.done;
    } else if (expired) {
      cls = "done";
      message = `Expired · ${plural(v.doses_remaining, "dose")} discarded`;
      icon = ICONS.expired;
    } else if (hoursLeft < DANGER_HOURS) {
      cls = "danger";
      message = "Under 1 hour left. Call standby patients.";
      icon = ICONS.danger;
      alerts.push(v);
    } else if (hoursLeft < WARNING_HOURS || v.status === "expiring_soon_fill_queue") {
      cls = "warning";
      message = "Expiring soon. Fill the queue.";
      icon = ICONS.warning;
      alerts.push(v);
    }

    const percentLeft = (v.doses_remaining / v.doses_total) * 100;

    const card = document.createElement("div");
    card.className = "vial " + cls;
    card.innerHTML = `
      <div class="vial-top">
        <span class="vial-id">${v.vial_id}</span>
        <span class="timer">${usedUp ? "--:--:--" : formatTime(msLeft)}</span>
      </div>
      <div class="progress"><div class="progress-fill" style="width:${percentLeft}%"></div></div>
      <div class="vial-bottom">
        <span>${v.doses_remaining} of ${v.doses_total} doses left</span>
        <button class="btn btn-small" data-index="${index}" ${usedUp || expired ? "disabled" : ""}>+1 dose given</button>
      </div>
      ${message ? `<p class="vial-msg">${icon}<span>${message}</span></p>` : ""}`;
    list.appendChild(card);
  });

  showAlerts(alerts);
}

// One click listener on the whole list handles every "+1 dose given" button
document.querySelector("#vial-list").addEventListener("click", event => {
  const index = event.target.dataset.index;
  if (index === undefined) return; // the click wasn't on a button
  vials[index].doses_remaining -= 1;
  renderVials();
});


// ================== 7. ALERT BANNER + BELL ==================
function showAlerts(alertVials) {
  const banner = document.querySelector("#alert-banner");
  const bellCount = document.querySelector("#bell-count");
  bellCount.textContent = alertVials.length;
  bellCount.classList.toggle("hidden", alertVials.length === 0);

  // Red number on the mobile "Vials" tab
  const tabBadge = document.querySelector("#tab-badge");
  tabBadge.textContent = alertVials.length;
  tabBadge.classList.toggle("hidden", alertVials.length === 0);

  if (alertVials.length === 0) {
    banner.classList.add("hidden");
    return;
  }

  const lines = alertVials.map(v =>
    `<strong>${v.vial_id}</strong> expires in ${formatTime(v.expiresAt - Date.now())} with ${plural(v.doses_remaining, "dose")} left`
  );
  banner.innerHTML = ICONS.warning + "<span>" + lines.join(" · ") + ". Call walk-ins or standby patients.</span>";
  banner.classList.remove("hidden");
}

// Clicking the bell opens the Open Vials page
document.querySelector("#bell").addEventListener("click", () => {
  showPage("vials");
});


// ================== 8. PAGES ==================
// Every section has data-page="home" / "vials" / "cohorts" / "settings".
// showPage() adds the class "off-page" to sections that don't belong to the chosen page,
// and the CSS hides "off-page" sections.
// Title and subtitle shown in the header for each page
const PAGES = {
  home:     { title: "Home",       subtitle: "Impact of cohort scheduling across your clinics" },
  vials:    { title: "Open Vials", subtitle: "Opened multi-dose vials and time left before discard" },
  cohorts:  { title: "Cohorts",    subtitle: "Today's appointment batches, sized to each vial" },
  settings: { title: "Settings",   subtitle: "Simulation inputs sent to the optimizer" }
};

function showPage(pageName) {
  document.querySelectorAll("[data-page]").forEach(section => {
    section.classList.toggle("off-page", section.dataset.page !== pageName);
  });
  // Highlight the chosen link in BOTH the sidebar and the bottom tab bar
  document.querySelectorAll("[data-tab]").forEach(link => {
    link.classList.toggle("active", link.dataset.tab === pageName);
  });
  document.querySelector("#page-title").textContent = PAGES[pageName].title;
  document.querySelector("#page-subtitle").textContent = PAGES[pageName].subtitle;
  window.scrollTo(0, 0);

  // Charts drawn while their tab was hidden have no size, so redraw them now
  if (cohortChart) cohortChart.resize();
  if (wastageChart) wastageChart.resize();
}

// The same click code works for the sidebar (computers) and the tab bar (phones)
document.querySelectorAll(".nav, #tabbar").forEach(menu => {
  menu.addEventListener("click", event => {
    // closest() finds the link even if you clicked the icon inside it
    const link = event.target.closest("[data-tab]");
    if (!link) return;
    event.preventDefault(); // stop href="#" from jumping the page
    showPage(link.dataset.tab);
  });
});

showPage("home"); // start on the Home tab


// ================== 9. PUT IT ALL TOGETHER ==================
function showError(message) {
  const banner = document.querySelector("#error-banner");
  if (!message) {
    banner.classList.add("hidden");
    return;
  }
  banner.innerHTML = ICONS.expired + `<span><strong>Couldn't run the simulation.</strong> ${message}</span>`;
  banner.classList.remove("hidden");
}

async function runSimulation() {
  const button = document.querySelector("#run-btn");
  button.disabled = true;
  button.textContent = "Running…";

  try {
    const data = await getSimulation(readForm());
    showError(null);
    showSummary(data);
    showCharts(data);
    showCohorts(data.cohorts);
    startVials(data.open_vials);
  } catch (error) {
    // fetch() throws a TypeError when it can't reach the server at all
    const message = error instanceof TypeError
      ? `The backend isn't reachable at ${API_URL}. Check that it is running.`
      : error.message;
    showError(message);
    console.error(error);
  } finally {
    button.disabled = false;
    button.textContent = "Run simulation";
  }
}

// Show a "Sample data" label while we're not using the real API
document.querySelector("#sample-badge").classList.toggle("hidden", !USE_MOCK);

// When the form is submitted, stop the page reloading and run the simulation
document.querySelector("#sim-form").addEventListener("submit", event => {
  event.preventDefault();
  runSimulation();
  showPage("home"); // jump to the results
});

// Run once when the page first opens
runSimulation();
