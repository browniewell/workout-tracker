import { describe, it, expect } from "vitest";
import { createTestDb } from "../server/db/testDb";
import { loadDayLogs, type DayLog, type Workout } from "./dayLog";
import { addWorkout } from "../server/db/workouts";
import { setMarker } from "../server/db/dayMarkers";
import { workouts } from "../server/db/schema";

const baseLift: Workout = { type: "lift", durationMins: 20 };
const today = "2026-11-19";
const yesterday = "2026-11-18";
const expectedBaseLiftDayLog: DayLog = {
  workouts: [
    {
      ...baseLift,
      miles: undefined,
      steps: undefined,
      volumeLbs: undefined,
    },
  ],
  date: today,
  marker: undefined,
};

describe("day log loading", () => {
  // Includes date-only dayLog for first day and dayLog for workout added
  it("Loads day logs", async () => {
    const db = createTestDb();
    await addWorkout(db, baseLift, today);
    expect(await loadDayLogs(db, yesterday, today)).toEqual([
      { date: yesterday, workouts: [], marker: undefined },
      expectedBaseLiftDayLog,
    ]);
  });
  it("Handles day markers", async () => {
    const db = createTestDb();
    await setMarker(db, yesterday, "rest");
    await addWorkout(db, baseLift, today);
    expect(await loadDayLogs(db, yesterday, today)).toEqual([
      { date: yesterday, workouts: [], marker: "rest" },
      expectedBaseLiftDayLog,
    ]);
  });
  it("Logged workouts do not override day markers", async () => {
    const db = createTestDb();
    await setMarker(db, yesterday, "rest");
    await addWorkout(db, baseLift, today);
    await addWorkout(db, baseLift, yesterday);
    expect(await loadDayLogs(db, yesterday, today)).toEqual([
      { ...expectedBaseLiftDayLog, date: yesterday, marker: "rest" },
      expectedBaseLiftDayLog,
    ]);
  });
  it("Doesn't load daylogs before start date", async () => {
    const db = createTestDb();
    await addWorkout(db, baseLift, today);
    await addWorkout(db, baseLift, yesterday);
    await addWorkout(db, baseLift, "2026-01-01");
    expect((await db.select().from(workouts)).length).toEqual(3);
    expect(await loadDayLogs(db, yesterday, today)).toEqual([
      { ...expectedBaseLiftDayLog, date: yesterday },
      expectedBaseLiftDayLog,
    ]);
  });
  it("Loads multiple workouts on the same day", async () => {
    const db = createTestDb();
    await addWorkout(db, baseLift, today);
    await addWorkout(db, baseLift, today);
    expect(await loadDayLogs(db, today, today)).toEqual([
      {
        ...expectedBaseLiftDayLog,
        workouts: [
          {
            ...baseLift,
            miles: undefined,
            steps: undefined,
            volumeLbs: undefined,
          },
          {
            ...baseLift,
            miles: undefined,
            steps: undefined,
            volumeLbs: undefined,
          },
        ],
      },
    ]);
  });
});
