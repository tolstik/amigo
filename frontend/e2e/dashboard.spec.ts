import { expect, test, type Page } from "@playwright/test";

async function openSection(page: Page, name: string) {
  // Decide by viewport, not by a racy visibility probe before the shell renders.
  await page.locator(".app-bar").waitFor();
  const more = page.locator(".tabbar").getByRole("button", { name: "Ещё" });
  if ((page.viewportSize()?.width ?? 1280) <= 820) {
    const tab = page.locator(".tabbar").getByRole("link", { name, exact: true });
    if (await tab.count()) return tab.click();
    await more.click();
    return page.getByRole("dialog", { name: "Все разделы" }).getByRole("link", { name, exact: true }).click();
  }
  return page.locator(".main-nav").getByRole("link", { name, exact: true }).click();
}

const overview = {
  generated_at: "2026-09-02T08:00:00Z",
  plan: { start_date: "2026-08-15", start_weight_kg: 127.03, target_weight_kg: 76.5, target_date: "2027-09-04", planned_today_kg: 124.707, progress_today_pct: 4.6 },
  weight: { latest_kg: 125.5, latest_at: "2026-09-01T05:00:00Z", smoothed_7d_kg: 125.8, change_since_start_kg: -1.53, deviation_from_plan_kg: 0.793, progress_pct: 3.0, latest_deviation_from_plan_kg: 0.793, is_stale: false, trend_28d_kg: -1.5, measurement_days_30d: 6 },
  pressure: { latest_systolic: 122, latest_diastolic: 78, latest_pulse: 64, latest_at: "2026-08-18T18:00:00Z" },
  composition: { fat_pct: 31.2, fat_mass_kg: 39.4, lean_mass_kg: 86.8, measured_at: "2026-08-19T05:00:00Z" },
  sync: { status: "ok", last_success_at: "2026-09-02T08:00:00Z", source: "Withings Cloud" },
  insights: [{ id: "on-plan", title: "План соблюдается", text: "Сглаженный прогресс идёт рядом с плановой линией.", tone: "positive" }],
};

const weightSeries = {
  points: [{ measured_at: "2026-09-01T05:00:00Z", weight_kg: 125.5, smoothed_7d_kg: 125.8, planned_kg: 124.9 }],
  raw: [
    { measured_at: "2026-08-26T05:00:00Z", value: 125.8 },
    { measured_at: "2026-08-29T05:00:00Z", value: 125.8 },
    { measured_at: "2026-08-29T11:00:00Z", value: 125.3 },
    { measured_at: "2026-08-29T14:00:00Z", value: 125.9 },
    { measured_at: "2026-08-29T18:00:00Z", value: 125.5 },
    { measured_at: "2026-08-30T05:00:00Z", value: 125.5 },
    { measured_at: "2026-08-30T18:00:00Z", value: 125.7 },
    { measured_at: "2026-09-01T05:00:00Z", value: 125.5 },
  ],
  weekly: [
    {"start_date": "2026-08-15", "end_date": "2026-08-16", "period_end_date": "2026-08-16", "plan_start_date": "2026-08-15", "planned_start_kg": 127.03, "planned_end_kg": 126.901, "planned_to_date_kg": 126.901, "planned_full_change_kg": -0.129, "actual_start_date": "2026-08-15", "actual_end_date": "2026-08-16", "actual_start_kg": 127.03, "actual_end_kg": 126.9, "planned_observed_change_kg": -0.129, "actual_avg_kg": 126.95, "actual_min_kg": 126.9, "planned_avg_kg": 126.965, "actual_change_kg": -0.13, "planned_change_kg": -0.129, "deviation_from_plan_kg": -0.015, "measurement_days": 2, "sample_count": 3, "outlier_days": 0, "is_partial": true},
    {"start_date": "2026-08-17", "end_date": "2026-08-23", "period_end_date": "2026-08-23", "plan_start_date": "2026-08-16", "planned_start_kg": 126.901, "planned_end_kg": 125.998, "planned_to_date_kg": 125.998, "planned_full_change_kg": -0.903, "actual_start_date": "2026-08-16", "actual_end_date": "2026-08-20", "actual_start_kg": 126.9, "actual_end_kg": 126, "planned_observed_change_kg": -0.516, "actual_avg_kg": 126.25, "actual_min_kg": 126, "planned_avg_kg": 126.385, "actual_change_kg": -0.9, "planned_change_kg": -0.903, "deviation_from_plan_kg": -0.135, "measurement_days": 2, "sample_count": 3, "outlier_days": 0, "is_partial": false},
    {"start_date": "2026-08-24", "end_date": "2026-08-30", "period_end_date": "2026-08-30", "plan_start_date": "2026-08-23", "planned_start_kg": 125.998, "planned_end_kg": 125.095, "planned_to_date_kg": 125.095, "planned_full_change_kg": -0.903, "actual_start_date": null, "actual_end_date": null, "actual_start_kg": null, "actual_end_kg": null, "planned_observed_change_kg": null, "actual_avg_kg": null, "actual_min_kg": null, "planned_avg_kg": 125.482, "actual_change_kg": null, "planned_change_kg": -0.903, "deviation_from_plan_kg": null, "measurement_days": 0, "sample_count": 0, "outlier_days": 0, "is_partial": false},
    {"start_date": "2026-08-31", "end_date": "2026-09-02", "period_end_date": "2026-09-06", "plan_start_date": "2026-08-30", "planned_start_kg": 125.095, "planned_end_kg": 124.191, "planned_to_date_kg": 124.707, "planned_full_change_kg": -0.904, "actual_start_date": "2026-08-31", "actual_end_date": "2026-09-01", "actual_start_kg": 125.5, "actual_end_kg": 125.4, "planned_observed_change_kg": -0.129, "actual_avg_kg": 125.45, "actual_min_kg": 125.4, "planned_avg_kg": 124.836, "actual_change_kg": -0.1, "planned_change_kg": -0.388, "deviation_from_plan_kg": 0.614, "measurement_days": 2, "sample_count": 2, "outlier_days": 0, "is_partial": true},
  ],
  monthly: [
    {"start_date": "2026-08-15", "end_date": "2026-08-31", "period_end_date": "2026-08-31", "plan_start_date": "2026-08-15", "planned_start_kg": 127.03, "planned_end_kg": 124.965, "planned_to_date_kg": 124.965, "planned_full_change_kg": -2.065, "actual_start_date": "2026-08-15", "actual_end_date": "2026-08-31", "actual_start_kg": 127.03, "actual_end_kg": 125.5, "planned_observed_change_kg": -2.065, "actual_avg_kg": 126.38, "actual_min_kg": 125.5, "planned_avg_kg": 125.998, "actual_change_kg": -1.53, "planned_change_kg": -2.065, "deviation_from_plan_kg": 0.382, "measurement_days": 5, "sample_count": 7, "outlier_days": 0, "is_partial": true},
    {"start_date": "2026-09-01", "end_date": "2026-09-02", "period_end_date": "2026-09-30", "plan_start_date": "2026-08-31", "planned_start_kg": 124.965, "planned_end_kg": 121.03, "planned_to_date_kg": 124.707, "planned_full_change_kg": -3.935, "actual_start_date": "2026-08-31", "actual_end_date": "2026-09-01", "actual_start_kg": 125.5, "actual_end_kg": 125.4, "planned_observed_change_kg": -0.129, "actual_avg_kg": 125.4, "actual_min_kg": 125.4, "planned_avg_kg": 124.772, "actual_change_kg": -0.1, "planned_change_kg": -0.258, "deviation_from_plan_kg": 0.629, "measurement_days": 1, "sample_count": 1, "outlier_days": 0, "is_partial": true},
  ],
  projection: [],
  plan_projection: [],
  meta: { range: "program", count: 1 },
};

const activitySeries = {
  data_as_of: "2026-09-02T08:00:00Z",
  daily: [
    { date: "2026-09-01", steps: 8432, distance_km: 6.2, active_minutes: 47, active_calories_kcal: 510, workouts: 1 },
    { date: "2026-09-02", steps: 6120, distance_km: 4.4, active_minutes: 31, active_calories_kcal: 360, workouts: 0 },
  ],
  weekly: [{ start_date: "2026-08-31", end_date: "2026-09-06", actual_steps: 14552, baseline_steps: 13200, coverage_days: 2, is_partial: true }],
  summary: { steps: 6120, baseline_steps: 5900, distance_km: 4.4, active_minutes: 31, workouts_7d: 2, data_as_of: "2026-09-02T08:00:00Z" },
  correlations: [
    { metric: "steps", target: "weight_kg", coefficient: -0.2, full_overlapping_weeks: 20, disclaimer: "Корреляция не доказывает причинность." },
    { metric: "active_minutes", target: "systolic_mm_hg", coefficient: -0.4, full_overlapping_weeks: 16, disclaimer: "Корреляция не доказывает причинность." },
  ],
  meta: { range: "90d", count: 2 },
};

const recoverySeries = {
  data_as_of: "2026-09-02T08:00:00Z",
  daily: [
    { date: "2026-09-01", sleep_minutes: 438, deep_sleep_minutes: 91, rem_sleep_minutes: 102, resting_heart_rate_bpm: 62, hrv_rmssd_ms: 43, spo2_pct: 97.1 },
    { date: "2026-09-02", sleep_minutes: 461, deep_sleep_minutes: 98, rem_sleep_minutes: 110, resting_heart_rate_bpm: 60, hrv_rmssd_ms: 46, spo2_pct: 97.4 },
  ],
  heart_rate_hourly: [
    { measured_at: "2026-08-31T21:00:00Z", average_bpm: 71, minimum_bpm: 58, maximum_bpm: 91, sample_count: 6 },
    { measured_at: "2026-08-31T22:00:00Z", average_bpm: 68, minimum_bpm: 55, maximum_bpm: 88, sample_count: 12 },
    { measured_at: "2026-08-31T23:00:00Z", average_bpm: 65, minimum_bpm: 52, maximum_bpm: 84, sample_count: 6 },
    { measured_at: "2026-09-01T00:00:00Z", average_bpm: 64, minimum_bpm: 51, maximum_bpm: 82, sample_count: 6 },
    { measured_at: "2026-09-02T09:00:00Z", average_bpm: 78, minimum_bpm: 62, maximum_bpm: 101, sample_count: 10 },
    { measured_at: "2026-09-02T10:00:00Z", average_bpm: 82, minimum_bpm: 66, maximum_bpm: 107, sample_count: 14 },
  ],
  summary: { sleep_minutes: 461, baseline_sleep_minutes: 445, resting_heart_rate_bpm: 60, baseline_resting_heart_rate_bpm: 62, hrv_rmssd_ms: 46, baseline_hrv_rmssd_ms: 42, spo2_pct: 97.4, data_as_of: "2026-09-02T08:00:00Z" },
  available_metrics: ["sleep", "resting_heart_rate", "hrv", "spo2"],
  correlations: [
    { metric: "resting_heart_rate_bpm", target: "weight_kg", coefficient: 0.3, full_overlapping_weeks: 8, disclaimer: "Корреляция не доказывает причинность." },
  ],
  meta: { range: "90d", count: 2 },
};

const swimmingSessions = Array.from({ length: 51 }, (_, index) => ({
  id: `pool-${index}`, start_time: new Date(Date.UTC(2026, 8, 2, 9) - index * 86400000).toISOString(),
  end_time: new Date(Date.UTC(2026, 8, 2, 9, 30) - index * 86400000).toISOString(),
  duration_seconds: 1800, active_duration_seconds: index === 1 ? null : 1500,
  distance_meters: index === 1 ? null : 1000, pace_seconds_per_100m: index === 1 ? null : 150,
  kilocalories: 240, minimum_bpm: 80, average_bpm: 110, maximum_bpm: 130,
  pool_length_meters: 25, pool_lengths: null, stroke_style: "breaststroke",
}));
const swimmingSeries = {
  range: "90d", summary: { workouts: 51, duration_seconds: 91800, duration_seconds_count: 51,
    distance_meters: 50000, distance_meters_count: 50, kilocalories: 12240, kilocalories_count: 51 },
  points: [...swimmingSessions].reverse().map(({ start_time, duration_seconds, distance_meters, kilocalories, average_bpm }) => ({ start_time, duration_seconds, distance_meters, kilocalories, average_bpm })),
  sessions: swimmingSessions.slice(0, 50), next_offset: 50,
  coverage: { status: "partial", from: "2026-06-06T21:00:00Z", to: "2026-09-02T08:00:00Z", data_as_of: "2026-09-02T08:00:00Z", covered_days: 51, total_days: 90 },
};

const session = { authenticated: true, username: "amigo", expires_at: "2026-12-01T00:00:00Z" };
const profile = {
  birth_date: "1988-04-12",
  reference_sex: "male",
  height_cm: 176,
  ai_data_consent_version: "amigo-ai-data-v1",
  ai_data_consent_at: "2026-09-01T08:00:00Z",
};
const labResult = {
  id: "10000000-0000-0000-0000-000000000001",
  document_id: "20000000-0000-0000-0000-000000000001",
  analyte_id: "ferritin",
  analyte_name: "Ферритин",
  value_numeric: 42,
  value_text: null,
  comparator: "=",
  unit: "нг/мл",
  observed_on: "2026-08-28",
  specimen: "serum",
  method: null,
  reference_low: 30,
  reference_high: 400,
  reference_text: null,
  reference_source: "laboratory",
  laboratory_flag: null,
  status: "within_reference",
  verification_status: "verified",
  source_page: 1,
  deleted: false,
};
const labDocument = {
  id: labResult.document_id,
  filename: "анализы.pdf",
  media_type: "application/pdf",
  size_bytes: 104857,
  status: "complete",
  verified: true,
  page_count: 1,
  error_code: null,
  created_at: "2026-08-28T09:00:00Z",
  completed_at: "2026-08-28T09:01:00Z",
  result_count: 1,
};
const secondLabDocument = {
  ...labDocument,
  id: "20000000-0000-0000-0000-000000000002",
  filename: "анализы-сентябрь.pdf",
  created_at: "2026-09-01T09:00:00Z",
  completed_at: "2026-09-01T09:01:00Z",
  verified: false,
};
const secondLabResult = {
  ...labResult,
  id: "10000000-0000-0000-0000-000000000004",
  document_id: secondLabDocument.id,
  value_numeric: 48,
  observed_on: "2026-09-01",
  verification_status: "unverified",
};
const studyDocument = {
  id: "40000000-0000-0000-0000-000000000001",
  filename: "mri-report.pdf",
  media_type: "application/pdf",
  size_bytes: 125000,
  modality: "mri",
  title: "МРТ коленного сустава",
  observed_on: "2026-08-30",
  status: "complete",
  processing_stage: "complete",
  progress_percent: 100,
  queue_position: null,
  verified: true,
  page_count: 2,
  error_code: null,
  created_at: "2026-08-30T09:00:00Z",
  completed_at: "2026-08-30T09:01:00Z",
  findings: ["Суставные поверхности без видимых изменений."],
  conclusion: "Значимых изменений не выявлено.",
  extracted_text: "Описание исследования без идентификаторов.",
};
const assistantRecommendation = {
  id: "recommendation-1",
  title: "Сверить динамику",
  text: "Сопоставьте ферритин со следующим плановым анализом.",
  evidence_ids: ["lab.ferritin.latest"],
};

const milestonesPayload = {
  items: [
    { id: "bmi-40", kind: "bmi", label: "ИМТ ниже 40", threshold_kg: 123.903, achieved_on: "2026-08-30", achieved_kg: 123.8 },
    { id: "weight-5", kind: "weight_loss", label: "−5 кг от старта", threshold_kg: 122.03, achieved_on: null, achieved_kg: null },
  ],
  next: { id: "weight-5", kind: "weight_loss", label: "−5 кг от старта", threshold_kg: 122.03, achieved_on: null, achieved_kg: null, remaining_kg: 3.47 },
  streaks: { current_days: 2, longest_days: 5, longest_end: "2026-08-30" },
  best_week: { start_date: "2026-08-17", end_date: "2026-08-23", change_kg: -0.9 },
  best_month: null,
  plateau: { active: false, window_days: 14, threshold_kg: 0.2, change_kg: -0.6, from: "2026-08-18", to: "2026-09-01", reason: null },
};

let journalNotes: Array<Record<string, unknown>> = [];

test.beforeEach(async ({ page }) => {
  let assistantSent = false;
  journalNotes = [{ id: "30000000-0000-4000-8000-000000000001", day: "2026-08-29", category: "illness", text: "Простуда", updated_at: "2026-08-29T08:00:00Z" }];
  await page.route("**/api/v1/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    const method = route.request().method();
    if (path.endsWith("/auth/session")) return route.fulfill({ json: session });
    if (path.endsWith("/auth/login")) return route.fulfill({ json: session });
    if (path.endsWith("/auth/logout")) return route.fulfill({ status: 204 });
    if (path.endsWith("/profile/body-model-assets")) return route.fulfill({ status: 404, json: { detail: "body_model_assets_unavailable" } });
    if (path.endsWith("/profile")) return route.fulfill({ json: profile });
    if (path.endsWith("/notes") && method === "GET") return route.fulfill({ json: { range: "all", items: journalNotes } });
    if (path.endsWith("/notes") && method === "POST") {
      const body = route.request().postDataJSON();
      const created = { id: "30000000-0000-4000-8000-000000000002", ...body, updated_at: "2026-09-02T08:00:00Z" };
      journalNotes.unshift(created);
      return route.fulfill({ status: 201, json: created });
    }
    if (path.endsWith("/checkins") && method === "GET") return route.fulfill({ json: { today: "2026-09-02", items: [], correlations: [
      { metric: "energy", target: "sleep_minutes", coefficient: 0.42, paired_days: 21, disclaimer: "Корреляция не доказывает причинность." },
    ] } });
    if (path.includes("/checkins/") && method === "PUT") return route.fulfill({ json: { day: path.split("/").at(-1), ...route.request().postDataJSON() } });
    if (path.endsWith("/milestones")) return route.fulfill({ json: milestonesPayload });
    if (path.endsWith("/series/circumference")) return route.fulfill({ json: {
      range: "1y", unit: "cm", points: [{ measured_on: "2026-09-01", waist_cm: 96.5, hip_cm: 108.0 }, { measured_on: "2026-09-02", waist_cm: null, hip_cm: 107.5 }], meta: { range: "1y", from: "2026-09-01", to: "2026-09-02", count: 2, timezone: "Europe/Moscow" },
    } });
    if (path.includes("/body-measurements/") && method === "PUT") return route.fulfill({ json: { measured_on: path.split("/").at(-1), waist_cm: 95, hip_cm: 107 } });
    if (path.endsWith("/data-quality")) return route.fulfill({ json: {
      range: new URL(route.request().url()).searchParams.get("range") ?? "30d",
      from: "2026-08-31", to: "2026-09-01", timezone: "Europe/Moscow", generated_at: "2026-09-02T08:00:00Z",
      sources: {
        withings: { status: "healthy", last_success_at: "2026-09-02T07:55:00Z", data_as_of: "2026-09-02T07:55:00Z" },
        mi_fitness: { status: "healthy", last_success_at: "2026-09-02T07:50:00Z", data_as_of: "2026-09-01T21:00:00Z" },
        health_connect: { status: "delayed", last_success_at: "2026-09-01T08:00:00Z", data_as_of: "2026-09-01T07:00:00Z" },
      },
      metrics: [
        { key: "weight", family: "weight", source_policy: "withings_only", status: "partial", days: [{ date: "2026-08-31", state: "available", source: "withings" }, { date: "2026-09-01", state: "missing", source: null }] },
        { key: "steps", family: "activity", source_policy: "xiaomi_finalized_only", status: "partial", days: [{ date: "2026-08-31", state: "confirmed_empty", source: "mi_fitness" }, { date: "2026-09-01", state: "available", source: "mi_fitness" }] },
      ],
    } });

    if (path.endsWith("/reports/doctor") && method === "POST") {
      const payload = route.request().postDataJSON();
      expect(payload.period).toBe("90d");
      expect(payload.sections).not.toContain("ai");
      return route.fulfill({ status: 201, json: {
        id: "report-1", options: payload, page_count: 3, size_bytes: 124000, html_size_bytes: 18500, created_at: "2026-09-02T08:00:00Z", expires_at: "2026-09-03T08:00:00Z", download_url: "/amigo/api/v1/reports/doctor/report-1.pdf", html_download_url: "/amigo/api/v1/reports/doctor/report-1.html",
        preview: { meta: { created_at: "2026-09-02T08:00:00Z", period: "90d", from: "2026-06-06", to: "2026-09-02", timezone: "Europe/Moscow" }, sections: {
          summary: { height_cm: 176, weight: { latest_kg: 125.5 }, pressure: { latest_systolic: 122, latest_diastolic: 78 } },
          weight: weightSeries,
          circumference: { range: "90d", unit: "cm", points: [{ measured_on: "2026-08-28", waist_cm: 96.5, hip_cm: 108.0 }], meta: { range: "90d", count: 1 } },
          pressure: { points: [{ measured_at: "2026-08-18T18:00:00Z", systolic: 122, diastolic: 78, pulse: 64, pulse_pressure: 44, session_size: 2, period_of_day: "evening" }] },
          activity: activitySeries,
          recovery: recoverySeries,
          labs: [{ analyte: "Ферритин", value: "42 нг/мл", observed_on: "2026-08-28", reference: "30–400 нг/мл", status: "within_reference", verification_status: "verified" }],
          studies: [{ modality: "mri", observed_on: "2026-08-30", findings: ["Суставные поверхности без видимых изменений."], conclusion: "Значимых изменений не выявлено." }],
        } },
      } });
    }
    if (path.endsWith("/reports/doctor/report-1.pdf") && method === "GET") return route.fulfill({ status: 200, contentType: "application/pdf", headers: { "Content-Disposition": "attachment; filename=amigo-doctor-report.pdf" }, body: "%PDF-1.4 synthetic doctor report" });
    if (path.endsWith("/reports/doctor/report-1.html") && method === "GET") return route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", headers: { "Content-Disposition": "attachment; filename=amigo-doctor-report.html" }, body: "<!doctype html><html><body>Amigo doctor report</body></html>" });
    if (path.endsWith("/reports/doctor/report-1") && method === "DELETE") return route.fulfill({ status: 204 });
    if (path.endsWith("/labs/summary")) return route.fulfill({ json: {
      items: [labResult],
      counts: { within_reference: 1, below_reference: 0, above_reference: 0, outside_reference: 0, indeterminate: 0 },
    } });
    if (path.endsWith("/labs/documents") && method === "GET") return route.fulfill({ json: { items: [labDocument, secondLabDocument] } });
    if (path.endsWith("/labs/uploads") && method === "POST") return route.fulfill({ status: 202, json: { ...labDocument, status: "queued", verified: false } });
    if (path.endsWith("/studies/documents") && method === "GET") return route.fulfill({ json: { items: [studyDocument] } });
    if (path.endsWith(`/studies/documents/${studyDocument.id}`)) return route.fulfill({ json: studyDocument });
    if (path.includes("/export/") && path.endsWith(".csv")) return route.fulfill({
      status: 200,
      contentType: "text/csv; charset=utf-8",
      headers: { "Content-Disposition": "attachment; filename=amigo-weight.csv" },
      body: "measured_at,value,unit\n2026-09-01T05:00:00Z,125.5,kg\n",
    });
    if (path.endsWith(`/labs/documents/${labDocument.id}/download`)) return route.fulfill({
      status: 200,
      contentType: "application/pdf",
      headers: { "Content-Disposition": "attachment; filename*=UTF-8''%D0%B0%D0%BD%D0%B0%D0%BB%D0%B8%D0%B7%D1%8B.pdf" },
      body: "%PDF-1.4 synthetic original",
    });
    if (path.endsWith(`/labs/documents/${labDocument.id}/results`) && method === "POST") {
      expect(route.request().postDataJSON()).toMatchObject({
        analyte_name: "Трансферрин",
        value_numeric: 2.7,
        unit: "г/л",
        observed_on: "2026-08-28",
      });
      return route.fulfill({ status: 201, json: { ...labResult, id: "10000000-0000-0000-0000-000000000002", analyte_id: "transferrin", analyte_name: "Трансферрин", value_numeric: 2.7, unit: "г/л", verification_status: "corrected" } });
    }
    if (path.endsWith(`/labs/documents/${labDocument.id}`)) return route.fulfill({ json: { ...labDocument, extracted_text: "Ферритин 42 нг/мл", pages: [{ page: 1, text: "Ферритин 42 нг/мл" }], results: [labResult] } });
    if (path.endsWith("/labs/analytes/ferritin/history")) return route.fulfill({ json: { analyte_id: "ferritin", items: [
      labResult,
      { ...labResult, id: "10000000-0000-0000-0000-000000000003", observed_on: "2026-08-29", value_numeric: 7.5, unit: "мкмоль/л", reference_low: 5, reference_high: 10 },
    ] } });
    if (path.endsWith("/assistant/messages") && method === "POST") {
      assistantSent = true;
      return route.fulfill({ status: 202, json: {
        id: "30000000-0000-0000-0000-000000000002", role: "assistant", status: "queued", content: "",
        draft_segments: [], evidence_keys: [], error_code: null,
        created_at: "2026-09-02T08:00:00Z", updated_at: "2026-09-02T08:00:00Z",
      } });
    }
    if (path.endsWith("/assistant/messages") && method === "GET") return route.fulfill({ json: {
      items: assistantSent ? [
        { id: "30000000-0000-0000-0000-000000000001", role: "user", status: "complete", content: "Что с ферритином?", draft_segments: [], evidence_keys: [], error_code: null, created_at: "2026-09-02T08:00:00Z", updated_at: "2026-09-02T08:00:00Z" },
        { id: "30000000-0000-0000-0000-000000000002", role: "assistant", status: "complete", content: "Ферритин находится в референсе бланка.", draft_segments: [], evidence_keys: ["lab.ferritin.latest"], evidence: { "lab.ferritin.latest": { kind: "laboratory_result", metric: "laboratory", label: "Ферритин", value_numeric: 42, unit: "нг/мл", observed_on: "2026-08-28", verification: "verified", target: { path: `/labs/documents/${labDocument.id}#result-${labResult.id}`, available: true } } }, error_code: null, created_at: "2026-09-02T08:00:01Z", updated_at: "2026-09-02T08:00:02Z" },
      ] : [],
      analysis_id: 42,
      recommendations: [assistantRecommendation],
      evidence: { "lab.ferritin.latest": { key: "lab.ferritin.latest", kind: "laboratory", metric: "laboratory", label: "Ферритин", value: 42, unit: "нг/мл", date: "2026-08-28", verification: "verified", target: { path: `/labs/documents/${labDocument.id}#result-${labResult.id}`, available: true } } },
    } });
    if (path.includes("/assistant/messages/") && path.endsWith("/events")) return route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body: "event: draft_segment\ndata: {\"text\":\"Проверяю историю ферритина…\",\"evidence_keys\":[\"lab.ferritin.latest\"]}\n\nevent: complete\ndata: {}\n\n",
    });
    if (path.endsWith("/overview")) return route.fulfill({ json: overview });
    if (path.endsWith("/ai-analysis")) return route.fulfill({ json: {
      analysis_id: 42,
      status: "fresh",
      headline: "Динамика остаётся управляемой",
      summary: "Активность выше личной базы, а последние ночи сна стали немного длиннее.",
      insights: [{ id: "observation-1", title: "Больше движения", text: "Недельная активность выше вашей личной базы.", evidence_ids: ["activity.steps.week"] }],
      recommendations: [{ id: "recommendation-1", title: "Сохранить ритм", text: "Поддерживайте текущую регулярность прогулок.", evidence_ids: ["activity.steps.week"] }],
      limitations: ["Текущая неделя ещё не завершена"],
      generated_at: "2026-09-02T07:55:00Z",
      data_as_of: "2026-09-02T07:50:00Z",
      model: "gpt-5.6-sol",
      prompt_version: "amigo-health-v5",
      evidence: { "activity.steps.week": { key: "activity.steps.week", kind: "series", metric: "activity", label: "Активность Xiaomi Cloud", unit: "steps", range: { from: "2026-08-24", to: "2026-09-01" }, count: 7, target: { path: "/activity", available: true } } },
    } });
    if (path.endsWith("/insights")) return route.fulfill({ json: { items: overview.insights } });
    if (path.endsWith("/series/pressure")) {
      return route.fulfill({ json: { points: [
        { measured_at: "2026-08-18T12:00:00Z", systolic: 181, diastolic: 80, pulse: 68, pulse_pressure: 101, session_size: 1, period_of_day: "other" },
        { measured_at: "2026-08-18T18:00:00Z", systolic: 122, diastolic: 78, pulse: 64, pulse_pressure: 44, session_size: 2, period_of_day: "evening" },
      ], meta: { range: "90d", count: 2 } } });
    }
    if (path.endsWith("/series/swimming")) {
      const offset = Number(new URL(route.request().url()).searchParams.get("offset") ?? "0");
      return route.fulfill({ json: { ...swimmingSeries, sessions: swimmingSessions.slice(offset, offset + 50), next_offset: offset === 0 ? 50 : null } });
    }
    if (path.endsWith("/series/activity")) return route.fulfill({ json: activitySeries });
    if (path.endsWith("/series/recovery")) return route.fulfill({ json: recoverySeries });
    if (path.endsWith("/series/weight")) return route.fulfill({ json: weightSeries });
    return route.fulfill({ json: { points: [{ measured_at: "2026-08-19T05:00:00Z", weight_kg: 126.2, smoothed_7d_kg: 126.4, planned_kg: 126.5 }], meta: { range: "90d", count: 1 } } });
  });
});

test("renders the overview and navigates to pressure", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { name: /Вот как идут дела/ })).toBeVisible();
  await expect(page.getByLabel("Главные показатели").getByText("125,50 кг")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Модель тела", exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: "График веса за последние 90 дней" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Задачи", exact: true })).toHaveCount(0);
  await openSection(page, "Давление");
  await expect(page.getByRole("heading", { name: "Статистика давления" })).toBeVisible();
  await expect(page.getByText("122 / 78").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Дневной визуальный ориентир" })).toBeVisible();
  await expect(page.getByRole("img", { name: /Дневная полоса категорий давления/ })).toBeVisible();
  await expect(page.getByRole("list", { name: "Границы категорий давления" })).toContainText("сист. ≥ 180 или диаст. ≥ 120");
  await expect(page.getByText(/Это визуальный ориентир, а не диагноз/)).toBeVisible();
  await page.getByText("Показать дневные категории (1)").click();
  await expect(page.getByRole("table", { name: "Дневные категории давления и диапазоны сессий" })).toContainText("Критически высокое");
});

test("renders weekly and monthly plan/fact charts with accessible tables", async ({ page }, testInfo) => {
  await page.goto("./");
  await openSection(page, "Прогресс");

  await expect(page.getByRole("heading", { name: "Вес по неделям" })).toBeVisible();
  await expect(page.getByRole("img", { name: /Недельный график последнего веса/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Изменение по неделям" })).toBeVisible();
  await expect(page.getByText("Потеря веса положительная: факт · план на дату · план на всю неделю", { exact: true })).toBeVisible();

  await page.getByText("Показать недельную таблицу (4)").click();
  const table = page.getByRole("table", { name: "Недельные показатели веса относительно плана" });
  await expect(table).toBeVisible();
  await expect(table.getByRole("columnheader", { name: "Последний вес" })).toBeVisible();
  await expect(table.getByText("Нет замеров")).toBeVisible();

  const monthlyCard = page.locator(".chart-card").filter({ has: page.getByRole("heading", { name: "Изменение по месяцам", exact: true }) });
  await expect(monthlyCard.getByRole("img", { name: /Месячный график/ })).toBeVisible();
  await expect(monthlyCard.getByText("Потеря веса положительная: факт · план на дату · план на весь месяц", { exact: true })).toBeVisible();
  await monthlyCard.getByText("Показать месячную таблицу (2)").click();
  const monthlyTable = monthlyCard.getByRole("table", { name: "Месячные показатели веса относительно плана" });
  await expect(monthlyTable).toContainText("Неполный месяц");
  const augustRow = monthlyTable.getByRole("row").filter({ hasText: "15 авг." });
  await expect(augustRow).toContainText("+1,5 кг");
  await expect(augustRow).toContainText("+2,1 кг");
  await monthlyCard.getByText("Как считаются факт и план", { exact: true }).click();
  await expect(monthlyCard.getByText(/Первый период считается от 127,03 кг/)).toBeVisible();
  await monthlyCard.getByText("Как считаются факт и план", { exact: true }).click();
  const septemberRow = monthlyTable.getByRole("row").filter({ hasText: "30 сент." });
  await expect(septemberRow).toContainText("+3,9 кг");
  await expect(septemberRow).toContainText("+0,3 кг");
  await expect(septemberRow).toContainText("+0,1 кг");
  await expect(table.getByRole("columnheader", { name: "План на неделю", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await monthlyCard.getByText("Показать месячную таблицу (2)").click();
  await page.mouse.move(0, 0);
  await monthlyCard.screenshot({ path: testInfo.outputPath("monthly-chart.png"), style: ".app-bar, .sidebar { visibility: hidden !important; }" });
  await page.getByText("Показать недельную таблицу (4)").click();
  for (const title of ["Вес по неделям", "Изменение по неделям"]) {
    const card = page.locator(".chart-card").filter({ has: page.getByRole("heading", { name: title, exact: true }) });
    await card.screenshot({ path: testInfo.outputPath(`${title}.png`), style: ".app-bar, .sidebar { visibility: hidden !important; }" });
  }
});

test("renders activity baseline and recovery without AI narrative", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { name: "ИИ-анализ" })).toHaveCount(0);

  await openSection(page, "Активность");
  await expect(page.getByRole("heading", { name: "Активность", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Недели: факт и личная база" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Совместная динамика" })).toBeVisible();
  await expect(page.getByText(/r — коэффициент линейной корреляции Пирсона от −1 до 1/)).toBeVisible();
  await expect(page.getByText("Слабая обратная линейная связь.")).toBeVisible();

  await openSection(page, "Восстановление");
  await expect(page.getByRole("heading", { name: "Восстановление", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Сон", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Пульс с часов" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Дневной пульс с часов" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Разбор сна за неделю" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "1 ч" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(/Пропуски данных показаны разрывами/)).toBeVisible();
  await expect(page.getByText("Слабая прямая линейная связь.")).toBeVisible();
  await expect(
    page.getByRole("article").filter({ hasText: "Последний сон" }).getByText("7 ч 41 мин", { exact: true }),
  ).toBeVisible();
});

test("persists one chart period across reloads and chart pages", async ({ page }) => {
  await page.goto("./activity");
  const activityPeriod = page.getByRole("group", { name: "Период графика" });
  await activityPeriod.getByRole("button", { name: "Год", exact: true }).click();
  await expect(activityPeriod.getByRole("button", { name: "Год", exact: true })).toHaveAttribute("aria-pressed", "true");

  await page.reload();
  await expect(
    page.getByRole("group", { name: "Период графика" }).getByRole("button", { name: "Год", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");

  await openSection(page, "Давление");
  await expect(
    page.getByRole("group", { name: "Период графика" }).getByRole("button", { name: "Год", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("keeps the light default and a usable persistent theme selector on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("./");

  const selector = page.getByRole("combobox", { name: "Тема оформления" });
  await expect(selector).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await selector.selectOption("sunset");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "sunset");
  await page.reload();
  await expect(page.getByRole("combobox", { name: "Тема оформления" })).toHaveValue("sunset");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "sunset");
});

test("keeps narrow mobile layouts usable and the active navigation item visible", async ({ page }) => {
  for (const width of [320, 360, 412]) {
    await page.setViewportSize({ width, height: 780 });
    await page.goto("./labs/documents/20000000-0000-0000-0000-000000000001");
    await expect(page.getByRole("heading", { name: "анализы.pdf" })).toBeVisible();
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(hasOverflow).toBe(false);
    const active = page.locator(".tabbar .active");
    const bounds = await active.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width + 1);
  }
});

test("keeps the new chart controls, pressure guide and correlation cards inside a narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  for (const path of ["./activity", "./recovery", "./pressure"]) {
    await page.goto(path);
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(hasOverflow).toBe(false);
  }
});

test("keeps a protected deep link through login", async ({ page }) => {
  let authenticated = false;
  await page.route("**/api/v1/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/auth/session") && !authenticated) {
      return route.fulfill({ status: 401, json: { detail: "authentication_required" } });
    }
    if (path.endsWith("/auth/login")) {
      expect(route.request().postDataJSON()).toEqual({ username: "amigo", password: "long-local-password" });
      authenticated = true;
      return route.fulfill({ json: session });
    }
    return route.fallback();
  });

  await page.goto("./labs");
  await expect(page.getByRole("heading", { name: "Вход в Amigo" })).toBeVisible();
  await page.getByLabel("Пароль").fill("long-local-password");
  await page.getByRole("button", { name: "Войти" }).click();
  await expect(page).toHaveURL(/\/amigo\/labs$/);
  await expect(page.getByRole("heading", { name: "Результаты анализов" })).toBeVisible();
});

test("shows laboratory summary and upload queue", async ({ page }) => {
  await page.goto("./labs");
  await expect(page.getByRole("heading", { name: "Результаты анализов" })).toBeVisible();
  await expect(page.getByRole("row").filter({ hasText: "Ферритин" })).toContainText("42 нг/мл");
  await expect(page.getByText("В референсе").first()).toBeVisible();

  await page.getByRole("link", { name: "Загрузить анализы" }).click();
  await expect(page.getByRole("heading", { name: "Загрузка и обработка" })).toBeVisible();
  await page.getByLabel("Выбрать файл").setInputFiles({
    name: "new-labs.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4 synthetic e2e fixture"),
  });
  await expect(page.getByRole("status")).toContainText("1 из 1 файлов приняты и поставлены в очередь");
  await expect(page.getByText("анализы.pdf")).toBeVisible();

  await page.locator("article.document-row").filter({ hasText: "анализы.pdf" }).getByRole("link", { name: "Результаты" }).click();
  await page.getByRole("button", { name: "Добавить показатель" }).click();
  const form = page.locator("form.add-result-form");
  await form.getByLabel("Показатель").fill("Трансферрин");
  await form.getByLabel("Число").fill("2.7");
  await form.getByLabel("Единица").fill("г/л");
  await form.getByLabel("Дата").fill("2026-08-28");
  await form.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByRole("button", { name: "Добавить показатель" })).toBeVisible();
});

test("downloads authenticated CSV and a laboratory original", async ({ page }) => {
  await page.goto("./");
  const csvLink = page.getByRole("link", { name: "Скачать CSV" });
  // Chromium's native download attribute bypasses Playwright request routing;
  // the production Content-Disposition header remains what names the file.
  await csvLink.evaluate((element) => element.removeAttribute("download"));
  const csvPromise = page.waitForEvent("download");
  await csvLink.click();
  const csv = await csvPromise;
  expect(csv.suggestedFilename()).toBe("amigo-weight.csv");

  await page.goto(`./labs/documents/${labDocument.id}`);
  const originalLink = page.getByRole("link", { name: "Скачать", exact: true });
  const originalPromise = page.waitForEvent("download");
  await originalLink.click();
  const original = await originalPromise;
  expect(original.suggestedFilename()).toBe("анализы.pdf");
});

test("revokes the session from the mobile profile", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("./profile");
  const logoutRequest = page.waitForRequest((request) => request.url().endsWith("/auth/logout"));
  await page.getByRole("button", { name: "Выйти из Amigo" }).click();
  expect((await logoutRequest).method()).toBe("POST");
  await expect(page.getByRole("heading", { name: "Вход в Amigo" })).toBeVisible();
});

test("separates laboratory history charts by unit", async ({ page }) => {
  await page.goto("./labs");
  await page.getByRole("link", { name: "Ферритин" }).click();

  await expect(page.getByRole("img", { name: "Динамика показателя в единицах нг/мл" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Динамика показателя в единицах мкмоль/л" })).toBeVisible();
});

test("opens the structured studies archive", async ({ page }) => {
  await page.goto("./studies");
  await expect(page.getByRole("heading", { name: "Исследования", exact: true })).toBeVisible();
  const row = page.locator("article.document-row").filter({ hasText: "МРТ коленного сустава" });
  await expect(row).toContainText("МРТ");
  await row.getByRole("link", { name: "Заключение" }).click();
  await expect(page.getByRole("heading", { name: "МРТ коленного сустава" })).toBeVisible();
  await expect(page.getByText("Значимых изменений не выявлено.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Посмотреть оригинал" })).toBeVisible();
});

test("edits privacy profile and renders the persistent assistant", async ({ page }) => {
  await page.goto("./profile");
  await expect(page.getByRole("heading", { name: "Профиль и приватность" })).toBeVisible();
  await expect(page.getByLabel("Дата рождения")).toHaveValue("1988-04-12");
  await expect(page.getByRole("checkbox")).toBeChecked();
  await page.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByRole("status")).toHaveText("Профиль сохранён.");

  await openSection(page, "Ассистент");
  await expect(page.getByRole("heading", { name: "Ассистент здоровья" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Актуальные рекомендации" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Создать задачу" })).toHaveCount(0);
  await page.getByPlaceholder("Задайте вопрос по вашим данным…").fill("Что с ферритином?");
  await page.getByRole("button", { name: "Отправить" }).click();
  await expect(page.getByText("Ферритин находится в референсе бланка.")).toBeVisible();
  const assistantMessage = page.locator("article.chat-message--assistant").filter({ hasText: "Ферритин находится" });
  await assistantMessage.getByRole("button", { name: "Ферритин" }).click();
  await expect(page.getByRole("dialog", { name: "Ферритин" })).toContainText("зафиксировано в момент анализа");
  await page.getByRole("button", { name: "Закрыть основание" }).click();
  await expect(page.getByText(/не предназначен для экстренной оценки/i)).toBeVisible();
});

test("opens immutable evidence without retired task actions", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("article.insight--recommendation")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Создать задачу" })).toHaveCount(0);
});

test("shows Xiaomi-only coverage without page overflow on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("./data-quality");
  await expect(page.getByRole("heading", { name: "Качество данных" })).toBeVisible();
  await expect(page.getByLabel("Состояние источников").getByText("Xiaomi Cloud")).toBeVisible();
  const steps = page.getByRole("row").filter({ hasText: "Шаги" });
  await expect(steps).toContainText("Только Xiaomi Cloud");
  await expect(page.getByText(/не подставляет шаги из Health Connect/i)).toBeVisible();
  const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(hasOverflow).toBe(false);
});

test("builds, downloads HTML and explicitly deletes a doctor package on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./reports/doctor");
  await expect(page.getByRole("heading", { name: "Пакет для врача" })).toBeVisible();
  await expect(page.getByLabel("AI-рекомендации")).toHaveCount(0);
  await page.getByRole("button", { name: "Сформировать preview и HTML" }).click();
  await expect(page.getByRole("heading", { name: "Preview пакета" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Шаги · Xiaomi Cloud" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Сон", exact: true })).toBeVisible();
  await expect(page.getByText("Ось Y — часы; подсказки — часы и минуты")).toBeVisible();
  const htmlLink = page.getByRole("link", { name: "Скачать HTML" });
  await htmlLink.evaluate((element) => element.removeAttribute("download"));
  const downloadPromise = page.waitForEvent("download");
  await htmlLink.click();
  expect((await downloadPromise).suggestedFilename()).toBe("amigo-doctor-report.html");

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Удалить пакет" }).click();
  await expect(page.getByRole("heading", { name: "Preview пакета" })).not.toBeVisible();
  const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(hasOverflow).toBe(false);
});

test("records daily waist and hip measurements", async ({ page }) => {
  await page.goto("./circumference");
  await expect(page.getByRole("heading", { name: "Обхваты тела" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "История обхватов" })).toBeVisible();
  await page.getByLabel("Талия, см").fill("95");
  await page.getByLabel("Бёдра, см").fill("107");
  await page.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByRole("status")).toHaveText("Измерение сохранено.");
});


test("overview compares actual and planned progress on equal tracks", async ({ page }) => {
  await page.route("**/api/v1/overview", (route) => route.fulfill({ json: { ...overview, weight: { ...overview.weight, latest_kg: 125.83, change_since_start_kg: -1.2, progress_pct: 2.4 } } }));
  await page.goto("./");
  const actual = page.getByRole("progressbar", { name: "Факт по последнему весу" });
  const planned = page.getByRole("progressbar", { name: "План на сегодня" });
  await expect(actual).toHaveAttribute("aria-valuenow", "2.4");
  await expect(page.getByText("−1,20 кг", { exact: true })).toBeVisible();
  await expect(page.getByText("2,4%", { exact: true })).toBeVisible();
  await expect(page.getByText("4,6%", { exact: true })).toBeVisible();
  await expect(planned).toHaveAttribute("aria-valuenow", "4.6");
  expect((await actual.boundingBox())!.width).toBe((await planned.boundingBox())!.width);
  await expect(page.getByRole("link", { name: "Сравнить анализы", exact: true })).toHaveCount(0);
});

test("overview preserves missing actual and stale measurement labels", async ({ page }) => {
  await page.route("**/api/v1/overview", (route) => route.fulfill({ json: { ...overview, weight: { ...overview.weight, latest_kg: null, latest_at: null, progress_pct: null, change_since_start_kg: null } } }));
  await page.goto("./");
  const actual = page.getByRole("progressbar", { name: "Факт по последнему весу" });
  await expect(actual).toHaveAttribute("aria-valuetext", "Нет данных");
  await expect(actual).not.toHaveAttribute("aria-valuenow");
  await expect(page.getByRole("progressbar", { name: "План на сегодня" })).toHaveAttribute("aria-valuenow", "4.6");
  await page.route("**/api/v1/overview", (route) => route.fulfill({ json: { ...overview, weight: { ...overview.weight, is_stale: true, latest_deviation_from_plan_kg: null } } }));
  await page.reload();
  await expect(page.getByText("Нужен свежий замер: последнему больше 14 дней")).toBeVisible();
});

test("pool history shows partial totals details and bounded pages", async ({ page }) => {
  await page.goto("./swimming");
  await expect(page.getByRole("heading", { name: "Бассейн", exact: true })).toBeVisible();
  await expect(page.getByText("Данные у 50 из 51 тренировок")).toBeVisible();
  await expect(page.getByText(/История загружена частично/)).toBeVisible();
  const first = page.locator(".swimming-session").first();
  await first.locator("summary").click();
  await expect(first).toContainText("Брасс");
  await expect(first).toContainText("2:30 / 100 м");
  await expect(first).toContainText("110 уд/мин");
  await expect(first.locator(".swimming-details > div").filter({ has: page.getByText("Дорожки", { exact: true }) })).toContainText("—");
  await expect(page.locator(".swimming-session")).toHaveCount(50);
  await page.getByRole("button", { name: "Более ранние" }).click();
  await expect(page.locator(".swimming-session")).toHaveCount(1);
  await expect(page.getByText("51–51 из 51")).toBeVisible();
  await page.getByRole("button", { name: "Более новые" }).click();
  await expect(page.locator(".swimming-session")).toHaveCount(50);
  await page.getByRole("group", { name: "Период графика" }).getByRole("button", { name: "Год", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Год", exact: true })).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

test("pool distinguishes missing from provider-confirmed empty history", async ({ page }) => {
  const empty = { ...swimmingSeries, points: [], sessions: [], next_offset: null, summary: { workouts: 0, duration_seconds: null, duration_seconds_count: 0, distance_meters: null, distance_meters_count: 0, kilocalories: null, kilocalories_count: 0 } };
  await page.route("**/api/v1/series/swimming?*", (route) => route.fulfill({ json: { ...empty, coverage: { ...empty.coverage, status: "missing" } } }));
  await page.goto("./swimming");
  await expect(page.getByText("История Xiaomi за этот период ещё не загружена.", { exact: false })).toBeVisible();
  await page.route("**/api/v1/series/swimming?*", (route) => route.fulfill({ json: { ...empty, coverage: { ...empty.coverage, status: "confirmed_empty" } } }));
  await page.reload();
  await expect(page.getByText("Тренировок в бассейне за этот период нет", { exact: true })).toBeVisible();
});

test("pool and overview remain readable in all themes on a narrow screen", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 780 });
  for (const path of ["./swimming", "./"]) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: "Сравнение анализов", exact: true })).toHaveCount(0);
    if (path === "./swimming") {
      await expect(page.getByRole("button", { name: "90 дней", exact: true })).toHaveAttribute("aria-pressed", "true");
      await page.locator(".swimming-session summary").first().click();
    } else {
      await expect(page.getByRole("progressbar", { name: "Факт по последнему весу" })).toBeVisible();
    }
    for (const theme of ["light", "dark", "ocean", "sunset"]) {
      await page.getByRole("combobox", { name: "Тема оформления" }).selectOption(theme);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
      if (path === "./swimming") {
        await expect(page.getByRole("img", { name: "Дистанция плавания в метрах по тренировкам" })).toBeVisible();
      } else {
        await expect(page.getByRole("img", { name: "График веса за последние 90 дней" }).locator("canvas").first()).toBeVisible();
      }
      await page.screenshot({ path: testInfo.outputPath(`${path === "./" ? "overview" : "pool"}-${theme}.png`), fullPage: true });
    }
  }
});


test("progress contains deviation BMI candles and the relocated history", async ({ page }) => {
  await page.goto("./progress");
  await expect(page.getByRole("heading", { name: "Отклонение от плана", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Индекс массы тела по дням", exact: true })).toBeVisible();
  const candleChart = page.getByRole("img", { name: /^Свечной график дневных изменений веса/ });
  await expect(candleChart.locator("canvas").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Дневные изменения веса" })).toBeVisible();
  await page.getByText("Показать дневные изменения (4)").click();
  const candleTable = page.getByRole("table", { name: "Дневные свечи веса по московскому времени" });
  await expect(candleTable).toContainText("−0,30 кг");
  await expect(candleTable).toContainText("+0,20 кг");
  await expect(candleTable).toContainText("−0,20 кг");

  await expect(page.getByRole("heading", { name: "Вся история веса", exact: true })).toBeVisible();
  await expect(page.locator(".main-nav").getByRole("link", { name: "Вся история", exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

test("old history link redirects to progress", async ({ page }) => {
  await page.goto("./history");
  await expect(page).toHaveURL(/progress#history$/);
  await expect(page.getByRole("heading", { name: "Вся история веса", exact: true })).toBeVisible();
});


test("recovery keeps charts visible when only hourly heart rate is available", async ({ page }) => {
  await page.route("**/api/v1/series/recovery?*", (route) => route.fulfill({ json: {
    daily: [],
    heart_rate_hourly: recoverySeries.heart_rate_hourly,
    summary: {},
    available_metrics: ["heart_rate"],
  } }));
  await page.goto("./recovery");
  await expect(page.getByRole("heading", { name: "Восстановление", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Пульс с часов" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Дневной пульс с часов" })).toHaveCount(0);
  await expect(page.getByText("Данных сна и восстановления пока нет")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Разбор сна за неделю" })).toHaveCount(0);
});

test("recovery shows daily watch heart rate independently from sleep and hourly samples", async ({ page }) => {
  await page.route("**/api/v1/series/recovery?*", (route) => route.fulfill({ json: {
    daily: [{ date: "2026-09-02", sleep_minutes: null, minimum_heart_rate_bpm: 53, average_heart_rate_bpm: 68, maximum_heart_rate_bpm: 104 }],
    heart_rate_hourly: [], summary: {}, available_metrics: ["heart_rate"],
  } }));
  await page.goto("./recovery");
  await expect(page.getByRole("heading", { name: "Дневной пульс с часов" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Сон", exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Пульс с часов", exact: true })).toHaveCount(0);
});

test("body model uses exact API weights and controls stay read-only", async ({ page }) => {
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const writes: string[] = [];
  page.on("request", (request) => { if (request.method() !== "GET") writes.push(request.url()); });
  await page.goto("./");
  const model = page.locator(".body-model");
  await expect(model).toBeVisible({ timeout: 20000 });
  await model.locator(".body-model__stage").scrollIntoViewIfNeeded();
  await expect(model.getByRole("button", { name: "Вращать модели" })).toHaveAttribute("aria-pressed", "false");
  await expect(model.locator("canvas")).toBeVisible({ timeout: 20000 });
  await expect(model.locator(".body-model__label")).toHaveCount(3);
  await expect(model).toContainText("127,03 кг");
  await expect(model).toContainText("125,5 кг");
  await expect(model).toContainText("76,5 кг");
  await expect(model).toContainText("01 сент. 2026");
  for (const view of ["Анфас", "Профиль", "Спина"]) {
    const button = model.getByRole("button", { name: view });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
  }
  for (const label of ["Крупно", "Худи", "Очки"]) {
    const button = model.getByRole("button", { name: label });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", label === "Худи" ? "false" : "true");
  }
  await model.getByRole("button", { name: "Вращать модели" }).click();
  await expect(model.getByRole("button", { name: "Остановить вращение" })).toHaveAttribute("aria-pressed", "true");
  expect(writes).toEqual([]);
});

test("body model leaves current slot empty without a Withings measurement", async ({ page }) => {
  test.setTimeout(60000);
  await page.route("**/api/v1/overview", (route) => route.fulfill({ json: {
    ...overview, weight: { ...overview.weight, latest_kg: null, latest_at: null },
  } }));
  await page.goto("./");
  await expect(page.locator(".body-model")).toBeVisible({ timeout: 20000 });
  await page.locator(".body-model__stage").scrollIntoViewIfNeeded();
  const current = page.locator(".body-model__label").nth(1);
  await expect(current).toContainText("Сейчас");
  await expect(current).toContainText("Нет замера");
  await expect(current).not.toContainText("127,03 кг");
});

test("body model responds to a refreshed real measurement", async ({ page }) => {
  test.setTimeout(60000);
  let latestKg = 125.5;
  await page.route("**/api/v1/overview", (route) => route.fulfill({ json: {
    ...overview, weight: { ...overview.weight, latest_kg: latestKg },
  } }));
  await page.goto("./");
  await expect(page.locator(".body-model")).toBeVisible({ timeout: 20000 });
  await page.locator(".body-model__stage").scrollIntoViewIfNeeded();
  const current = page.locator(".body-model__label").nth(1);
  await expect(current).toContainText("125,5 кг");
  latestKg = 124.75;
  await page.reload();
  await expect(page.locator(".body-model")).toBeVisible({ timeout: 20000 });
  await expect(current).toContainText("124,75 кг");
});

test("body model remains usable across themes and page visits", async ({ page }) => {
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const model = page.locator(".body-model");
  await expect(model).toBeVisible({ timeout: 20000 });
  await model.locator(".body-model__stage").scrollIntoViewIfNeeded();
  await expect(model.locator("canvas")).toBeVisible({ timeout: 20000 });
  for (const theme of ["dark", "ocean", "sunset", "light"]) {
    await page.getByRole("combobox", { name: "Тема оформления" }).selectOption(theme);
    await expect(model.locator("canvas")).toBeVisible({ timeout: 20000 });
  }
  await page.goto("./progress");
  await page.goto("./");
  await expect(page.locator(".body-model")).toBeVisible({ timeout: 20000 });
  await page.locator(".body-model__stage").scrollIntoViewIfNeeded();
  await expect(page.locator(".body-model canvas")).toBeVisible({ timeout: 20000 });
});

test("keeps a journal with one-tap self-assessment and notes", async ({ page }) => {
  await page.goto("./journal");
  await expect(page.getByRole("heading", { name: "Дневник", exact: true })).toBeVisible();
  await expect(page.getByText("Простуда")).toBeVisible();
  const checkin = page.waitForRequest((request) => request.url().includes("/checkins/") && request.method() === "PUT");
  await page.getByRole("button", { name: "Энергия 4 из 5" }).first().click();
  expect((await checkin).postDataJSON()).toEqual({ energy: 4, hunger: null, mood: null });
  await expect(page.getByRole("button", { name: "Энергия 4 из 5" }).first()).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".loading-popup")).toHaveCount(0);

  await page.getByText("Поездка", { exact: true }).click();
  await page.getByLabel("Текст").fill("Командировка, другой режим");
  const created = page.waitForRequest((request) => request.url().endsWith("/notes") && request.method() === "POST");
  await page.getByRole("button", { name: "Добавить" }).click();
  expect((await created).postDataJSON()).toMatchObject({ category: "travel", text: "Командировка, другой режим" });
  await expect(page.getByText("Командировка, другой режим")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Самочувствие и данные" })).toBeVisible();
  await expect(page.getByText("21 дней с обоими значениями")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

test("shows milestones and the regularity calendar on progress", async ({ page }) => {
  await page.goto("./progress");
  await expect(page.getByRole("heading", { name: "Вехи программы" })).toBeVisible();
  await expect(page.getByText("ИМТ ниже 40")).toBeVisible();
  await expect(page.getByText("−0,90 кг")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Календарь программы" })).toBeVisible();
  await expect(page.getByRole("grid", { name: "Календарь замеров веса относительно плана" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

test("groups navigation and reaches every section from the mobile sheet", async ({ page, isMobile }) => {
  await page.goto("./");
  if (isMobile) {
    await page.setViewportSize({ width: 360, height: 540 });
    await page.locator(".tabbar").getByRole("button", { name: "Ещё" }).click();
    const sheet = page.getByRole("dialog", { name: "Все разделы" });
    await expect(sheet.getByText("Медицина")).toBeVisible();
    const qualityLink = sheet.getByRole("link", { name: "Качество данных" });
    await qualityLink.scrollIntoViewIfNeeded();
    await expect(qualityLink).toBeVisible();
    const bodyMetrics = await page.evaluate(() => {
      const sheetEl = document.getElementById("nav-sheet");
      const body = document.querySelector(".nav-sheet__body");
      const link = document.querySelector(".sheet-nav__extra");
      const sr = sheetEl?.getBoundingClientRect();
      const br = body?.getBoundingClientRect();
      const lr = link?.getBoundingClientRect();
      return {
        portaled: sheetEl?.parentElement?.parentElement === document.body,
        sheetHeight: sr?.height ?? 0,
        sheetInsideViewport: Boolean(sr && sr.top >= 0 && sr.bottom <= window.innerHeight + 1),
        canScroll: Boolean(body && body.scrollHeight >= body.clientHeight),
        inView: Boolean(br && lr && lr.bottom <= br.bottom + 2 && lr.top >= br.top - 2),
        overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      };
    });
    expect(bodyMetrics.portaled).toBe(true);
    expect(bodyMetrics.sheetHeight).toBeGreaterThan(200);
    expect(bodyMetrics.sheetInsideViewport).toBe(true);
    expect(bodyMetrics.inView).toBe(true);
    expect(bodyMetrics.overflowX).toBe(false);
    await qualityLink.click();
    await expect(sheet).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Качество данных" })).toBeVisible();
  } else {
    await expect(page.locator(".main-nav").getByText("Активность и сердце")).toBeVisible();
    await expect(page.locator(".main-nav").getByRole("link", { name: "Качество данных" })).toHaveCount(0);
    await page.getByRole("link", { name: /Качество данных/ }).first().click();
    await expect(page.getByRole("heading", { name: "Качество данных" })).toBeVisible();
  }
  await expect(page.getByRole("button", { name: "Выйти", exact: true })).toHaveCount(0);
});

test("supports lab/study evidence anchors, split-view and journal search", async ({ page, isMobile }) => {
  await page.goto(`./labs/documents/${labDocument.id}#result-${labResult.id}`);
  const row = page.locator(`#result-${labResult.id}`);
  await expect(row).toBeVisible();
  await expect(row).toHaveClass(/is-highlighted/);
  if (!isMobile) {
    await page.getByRole("button", { name: "Сверка рядом" }).click();
    await expect(page.locator(".lab-split-view__viewer iframe")).toBeVisible();
  }

  await page.goto(`./studies/${studyDocument.id}#finding-0`);
  await expect(page.locator("#finding-0")).toHaveClass(/is-highlighted/);

  await page.goto("./journal");
  await page.getByLabel("Поиск по заметкам").fill("Простуда");
  await expect(page.getByText("Простуда")).toBeVisible();
  await page.getByLabel("Поиск по заметкам").fill("несуществующий-запрос");
  await expect(page.getByText("По фильтру ничего не найдено")).toBeVisible();
});
