// Fake API response, in the exact shape your team agreed on (the JSON contract).
// We use it until the backend's POST /api/simulate is ready.
// I added extra vials and cohorts so we can test the loops with several items.

const MOCK_DATA = {
  input: {
    region_profile: "sub_saharan_rural_clinic",
    num_clinics: 100,
    vaccine_type: "BCG",
    doses_per_vial: 20,
    expiry_hours: 6,
    cost_per_vial_usd: 4.5,
    daily_expected_patients: 35
  },
  summary_metrics: {
    baseline_wastage_pct: 48.0,
    optimized_wastage_pct: 16.5,
    doses_saved: 11025,
    vials_spared: 551,
    procurement_savings_usd: 2479.5,
    estimated_waste_kg_avoided: 18.4,
    additional_children_immunized: 620
  },
  open_vials: [
    { vial_id: "VIAL-01", doses_remaining: 4,  doses_total: 20, hours_left: 1.5,  status: "expiring_soon_fill_queue" },
    { vial_id: "VIAL-02", doses_remaining: 12, doses_total: 20, hours_left: 4.25, status: "active" },
    { vial_id: "VIAL-03", doses_remaining: 2,  doses_total: 20, hours_left: 0.4,  status: "expiring_soon_fill_queue" }
  ],
  cohorts: [
    { cohort_id: "COH-A", window_label: "08:00 - 09:30", booked_patients: 18, predicted_arrivals: 16, vials_needed: 1, expected_utilization_pct: 80.0 },
    { cohort_id: "COH-B", window_label: "09:30 - 11:00", booked_patients: 22, predicted_arrivals: 19, vials_needed: 1, expected_utilization_pct: 95.0 },
    { cohort_id: "COH-C", window_label: "11:00 - 12:30", booked_patients: 12, predicted_arrivals: 10, vials_needed: 1, expected_utilization_pct: 50.0 },
    { cohort_id: "COH-D", window_label: "13:00 - 14:30", booked_patients: 20, predicted_arrivals: 18, vials_needed: 1, expected_utilization_pct: 90.0 }
  ]
};
