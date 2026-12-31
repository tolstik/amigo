import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { AuthSession, Overview } from "../api/types";
import type { OverviewContext } from "../App";
import { ThemeProvider } from "../theme/ThemeProvider";
import { AppLayout } from "./AppLayout";

const session: AuthSession = {
  authenticated: true,
  username: "amigo",
  expires_at: "2027-01-01T00:00:00Z",
};

const overviewData: Overview = {
  generatedAt: "2026-12-31T12:00:00Z",
  plan: {
    startDate: "2026-08-15",
    startWeightKg: 127.03,
    targetWeightKg: 76.5,
    targetDate: "2027-09-04",
    plannedTodayKg: 109.0,
    progressTodayPct: 35.6,
  },
  maintenance: {
    phase: "loss",
    targetReachedOn: null,
    bandLowKg: 75,
    bandHighKg: 78,
    bandStatus: null,
  },
  plateau: {
    active: false,
    windowDays: 14,
    thresholdKg: 0.2,
    changeKg: -0.5,
    from: null,
    to: null,
    reason: null,
  },
  weight: {
    latestKg: 110.2,
    latestAt: "2026-12-28T05:00:00Z",
    smoothed7dKg: 110.5,
    changeSinceStartKg: -16.83,
    deviationFromPlanKg: 1.2,
    latestDeviationFromPlanKg: 1.2,
    isStale: false,
    progressPct: 33.3,
    trend28dKg: -2.1,
    trend42dKg: -3.4,
    forecastDate: "2027-08-10",
    measurementDays30d: 16,
  },
  pressure: {
    latestSystolic: 122,
    latestDiastolic: 78,
    latestPulse: 64,
    latestAt: "2026-11-01T07:00:00Z",
    avg7dSystolic: null,
    avg7dDiastolic: null,
    avg30dSystolic: null,
    avg30dDiastolic: null,
  },
  composition: {
    fatPct: 29.1,
    fatMassKg: 32.0,
    leanMassKg: 78.2,
    measuredAt: "2026-12-25T07:28:00Z",
  },
  sync: {
    status: "ok",
    lastSuccessAt: "2026-12-31T16:00:00Z",
    nextSyncAt: null,
    source: "Withings Cloud",
  },
  insights: [],
};

const overview: OverviewContext = {
  data: overviewData,
  error: null,
  loading: false,
  refreshing: false,
  reload: () => {},
};

describe("AppLayout mobile navigation sheet", () => {
  it("portals the sheet to document.body with explicit pixel bounds and closes on extra link or backdrop click", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <MemoryRouter initialEntries={["/data-quality"]}>
          <Routes>
            <Route element={<AppLayout overview={overview} session={session} onLogout={() => {}} />}>
              <Route path="/data-quality" element={<div>Качество данных контент</div>} />
              <Route path="*" element={<div>Другая страница</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </ThemeProvider>,
    );

    const moreButton = screen.getByRole("button", { name: "Ещё" });
    await user.click(moreButton);
    const dialog = screen.getByRole("dialog", { name: "Все разделы" });
    expect(dialog).toBeInTheDocument();
    expect(dialog.parentElement?.parentElement).toBe(document.body);
    expect(dialog.style.maxHeight).toMatch(/^\d+px$/);
    const body = dialog.querySelector<HTMLElement>(".nav-sheet__body");
    expect(body).not.toBeNull();
    expect(body!.style.maxHeight).toMatch(/^\d+px$/);
    expect(document.documentElement.classList.contains("sheet-open")).toBe(false);

    // Clicking «Качество данных» even when already on /data-quality closes the sheet.
    const qualityLink = dialog.querySelector<HTMLAnchorElement>(".sheet-nav__extra");
    expect(qualityLink).not.toBeNull();
    await user.click(qualityLink!);
    expect(screen.queryByRole("dialog", { name: "Все разделы" })).toBeNull();

    // Reopening and clicking backdrop closes the sheet.
    await user.click(moreButton);
    const reopened = screen.getByRole("dialog", { name: "Все разделы" });
    await user.click(reopened.parentElement!);
    expect(screen.queryByRole("dialog", { name: "Все разделы" })).toBeNull();
  });
});
