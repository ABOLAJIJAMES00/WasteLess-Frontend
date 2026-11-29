# WasteLess · Frontend

<img src="logo-icon.png" alt="WasteLess logo" width="90" />

The web dashboard for **WasteLess**, a multi-dose vaccine open-vial tracker and immunization queue optimizer.

Multi-dose vaccines such as BCG (20 doses) and measles (10 doses) can only be used for a few hours after a vial is opened. WasteLess groups children into vial-sized appointment batches, tracks open vials with live countdowns, and shows how much wastage the optimized schedule saves compared with ordinary walk-in clinics.

Built with plain **HTML, CSS and JavaScript**. Charts use [Chart.js](https://www.chartjs.org/).

![Dashboard](screenshots/dashboard.png)

## How to run it

1. Download or clone this repository.
2. Open **`login.html`** in your browser.
3. Click **Try demo account**, or log in with any email and a password of 4+ characters.

No install or build step is needed. The charts need an internet connection, because Chart.js loads from a CDN.

## Pages

| Page | What it shows |
|---|---|
| **Login** | Email/staff ID, password, clinic, remember me, and a one-click demo account |
| **Home** | Doses saved, vials spared, money saved, extra children immunized, and a walk-in vs WasteLess wastage chart |
| **Open Vials** | One card per opened vial with a live countdown. It turns orange under 2 hours and red under 1 hour. "+1 dose given" updates the doses left. |
| **Cohorts** | Booked vs expected arrivals chart, and the appointment batch table with utilization |
| **Settings** | Simulation inputs: region, vaccine, clinics, patients per day, open-vial limit, cost per vial |

On a computer you switch pages with the sidebar. On a phone you use the bottom tab bar. Alerts for expiring vials show on every page.

<p>
  <img src="screenshots/login.png" alt="Login page" width="560" />
  <img src="screenshots/login-mobile.png" alt="Login on a phone" width="180" />
</p>

## Files

| File | Purpose |
|---|---|
| `login.html` / `login.css` / `login.js` | Login page and its form validation |
| `index.html` | Dashboard layout |
| `style.css` | Dashboard styles. All colours are variables at the top. |
| `script.js` | Dashboard logic: API call, stat cards, charts, countdowns, page switching |
| `mock-data.js` | Small in-browser simulation that returns the API's JSON shape until the backend is ready |
| `logo-icon.png`, `favicon.png` | Logo and browser tab icon |

## Connecting to the backend

The dashboard expects the response of `POST /api/simulate` in the team's agreed JSON shape (`input`, `summary_metrics`, `open_vials`, `cohorts`).

Until then, `mock-data.js` produces that shape with a simple simulation: walk-in arrivals vs vial-sized booked groups, with no-shows and a standby list. It reacts to the Settings form, but it is only a stand-in for the real model in `optimizer.py`. A **Sample data** label shows in the header while it is in use.

When the API is running, open `script.js` and change:

```js
const USE_MOCK = false;
const API_URL = "http://localhost:8000/api/simulate"; // your backend's address
```

The backend must allow CORS from the page's origin. If the API can't be reached or returns an error, the dashboard shows the problem in a red banner instead of failing silently.

## Notes

- **The login is a demo only.** It checks the form and saves the user in the browser (`localStorage` or `sessionStorage`). It is not real security. If the backend adds `POST /api/login`, replace the body of `logIn()` in `login.js`.
- The impact numbers on the login page come from the same sample simulation (default settings).
