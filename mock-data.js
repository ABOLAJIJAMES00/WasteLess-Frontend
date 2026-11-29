// Sample data generator used until the backend's POST /api/simulate is ready.
//
// It runs a small simulation in the browser so the dashboard reacts to the Settings form.
// The real demand/no-show model belongs to the AI/ML part of the project (optimizer.py);
// this is only a stand-in that returns the same JSON shape (the team's contract).

const DEFAULT_INPUTS = {
  region_profile: "sub_saharan_rural_clinic",
  num_clinics: 100,
  vaccine_type: "BCG",
  doses_per_vial: 20,
  expiry_hours: 6,
  cost_per_vial_usd: 4.5,
  daily_expected_patients: 35
};

const CLINIC_HOURS = 8;      // clinic open 08:00 to 16:00
const DAYS_PER_MONTH = 22;   // working days
const NO_SHOW_RATE = 0.1;    // 1 in 10 booked children don't come
const KG_PER_VIAL = 0.0334;  // glass vial + packaging

// Seeded random numbers: the same inputs always give the same results,
// so the numbers don't jump around every time you press "Run simulation".
function makeRandom(seedText) {
  let seed = 0;
  for (const ch of seedText) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  return function () {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One day at a walk-in clinic (the "baseline"): children arrive at random times.
// A vial is opened for the first child, then used until it runs out or expires.
// In the last hour, staff won't open a new vial, so late children are sent home.
function walkInDay(patients, dosesPerVial, expiryHours, random) {
  const arrivals = Array.from({ length: patients }, () => random() * CLINIC_HOURS).sort((a, b) => a - b);
  let vial = null;
  let wasted = 0, opened = 0, turnedAway = 0;

  for (const time of arrivals) {
    const vialUsable = vial && vial.dosesLeft > 0 && time - vial.openedAt < expiryHours;
    if (!vialUsable) {
      if (vial) wasted += vial.dosesLeft;            // leftover doses are thrown away
      vial = null;
      if (time > CLINIC_HOURS - 1) { turnedAway++; continue; }
      vial = { openedAt: time, dosesLeft: dosesPerVial };
      opened++;
    }
    vial.dosesLeft--;
  }
  if (vial) wasted += vial.dosesLeft;
  return { wasted, opened, turnedAway };
}

// WasteLess books children in groups the size of one vial.
// Children who don't fill today's last vial are booked into tomorrow's group,
// so a vial is only opened when a full group is booked.
// When a booked child doesn't come, a standby or walk-in child usually takes the dose.
const STANDBY_FILL_RATE = 0.7;

// No-shows are a bit higher later in the day
function noShowRate(groupIndex, groups) {
  return NO_SHOW_RATE - 0.02 + 0.05 * (groupIndex / Math.max(1, groups - 1));
}

function cohortDay(waiting, dosesPerVial, random) {
  const groups = Math.floor(waiting / dosesPerVial);
  let wasted = 0;
  for (let g = 0; g < groups; g++) {
    const rate = noShowRate(g, groups);
    for (let i = 0; i < dosesPerVial; i++) {
      const noShow = random() < rate;
      if (noShow && random() > STANDBY_FILL_RATE) wasted++;   // nobody took the dose
    }
  }
  return { wasted, opened: groups, carryOver: waiting - groups * dosesPerVial };
}

function round1(n) { return Math.round(n * 10) / 10; }

function hhmm(hours) {
  const total = Math.round(hours * 60);
  return String(8 + Math.floor(total / 60)).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0");
}

function mockSimulate(inputs) {
  const input = { ...DEFAULT_INPUTS, ...inputs };
  const D = input.doses_per_vial;
  const H = input.expiry_hours;
  const P = Math.max(1, Math.round(input.daily_expected_patients));
  const random = makeRandom(JSON.stringify(input));

  // Simulate one month for one clinic, then scale up to all clinics
  const base = { wasted: 0, opened: 0, turnedAway: 0 };
  const opt = { wasted: 0, opened: 0 };
  let waiting = 0;   // children booked but not yet in a full group
  for (let day = 0; day < DAYS_PER_MONTH; day++) {
    const w = walkInDay(P, D, H, random);
    base.wasted += w.wasted; base.opened += w.opened; base.turnedAway += w.turnedAway;

    const c = cohortDay(waiting + P, D, random);
    opt.wasted += c.wasted; opt.opened += c.opened;
    waiting = c.carryOver;
  }
  if (waiting > 0) {   // end of month: open one last vial for whoever is still waiting
    opt.opened++;
    opt.wasted += D - waiting;
  }

  const clinics = input.num_clinics;
  const dosesSaved = Math.max(0, (base.wasted - opt.wasted) * clinics);
  const vialsSpared = Math.floor(dosesSaved / D);

  // Today's cohorts: one per vial, spread over the clinic day (never longer than the vial lasts)
  const groups = Math.ceil(P / D);
  const windowHours = Math.min(CLINIC_HOURS / groups, H);
  const cohorts = Array.from({ length: groups }, (_, g) => {
    const booked = D;
    const predicted = Math.round(booked * (1 - noShowRate(g, groups)));
    return {
      cohort_id: "COH-" + String.fromCharCode(65 + (g % 26)),
      window_label: hhmm(g * windowHours) + " - " + hhmm((g + 1) * windowHours),
      booked_patients: booked,
      predicted_arrivals: predicted,
      vials_needed: 1,
      expected_utilization_pct: round1(predicted / D * 100)
    };
  });

  // A snapshot of vials currently open, sized to this vaccine and its time limit
  const openVials = [[0.2, 0.25], [0.6, 0.7], [0.1, 0.07]].map(([doseShare, timeShare], i) => {
    const hoursLeft = round1(H * timeShare);
    return {
      vial_id: "VIAL-0" + (i + 1),
      doses_remaining: Math.max(1, Math.round(D * doseShare)),
      doses_total: D,
      hours_left: hoursLeft,
      status: hoursLeft < 2 ? "expiring_soon_fill_queue" : "active"
    };
  });

  return {
    input,
    summary_metrics: {
      baseline_wastage_pct: round1(base.wasted / (base.opened * D) * 100),
      optimized_wastage_pct: round1(opt.wasted / (opt.opened * D) * 100),
      doses_saved: dosesSaved,
      vials_spared: vialsSpared,
      procurement_savings_usd: round1(vialsSpared * input.cost_per_vial_usd),
      estimated_waste_kg_avoided: round1(vialsSpared * KG_PER_VIAL),
      additional_children_immunized: base.turnedAway * clinics
    },
    open_vials: openVials,
    cohorts
  };
}
