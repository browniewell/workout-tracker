import type { Db } from "../server/db/client";
import { dayMarkers, workouts } from "../server/db/schema";

type DayLog = {
  date: string;
  workouts?: Workout[];
  marker?: "rest" | "sick";
};

type Workout = {
  type: "lift" | "ride" | "walk" | "other";
  durationMins: number;
  miles?: number;
  steps?: number;
  volumeLbs?: number;
};

type WorkoutSettings = {
  minWalkDurationMins: number;
  startDate: string;
};

async function loadDayLogs(db: Db, startDate: string, today: string) {
  const dayLogs: DayLog[] = [];
  const days = getDaysBetween(startDate, today);
  const allWorkouts = await db.select().from(workouts);
  const allMarkers = await db.select().from(dayMarkers);

  for (const day of days) {
    const matchingWorkouts = allWorkouts.filter((d) => d.date === day);
    const matchingMarker = allMarkers.find((d) => d.date === day)?.type;

    dayLogs.push({
      date: day,
      workouts: matchingWorkouts.map(
        ({ type, durationMins, miles, steps, volumeLbs }) => ({
          type,
          durationMins,
          miles: miles ?? undefined,
          steps: steps ?? undefined,
          volumeLbs: volumeLbs ?? undefined,
        }),
      ),
      marker: matchingMarker,
    });
  }
  return dayLogs;
}

function getDaysBetween(startDate: string, endDate: string) {
  // Source - https://stackoverflow.com/a/51927244
  // Posted by duncanhall, modified by community. See post 'Timeline' for change history
  // Retrieved 2026-11-20, License - CC BY-SA 4.0

  const MS_PER_DAY: number = 1000 * 60 * 60 * 24;
  const start: number = new Date(startDate).getTime();
  const end: number = new Date(endDate).getTime();
  const daysBetweenDates: number = Math.ceil((end - start) / MS_PER_DAY);

  // The days array will contain a Date object for each day between dates (inclusive)
  const days: string[] = Array.from(
    new Array(daysBetweenDates + 1),
    (_v, i) => new Date(start + i * MS_PER_DAY).toISOString().split("T")[0]!,
  );
  return days;
}

export type { DayLog, Workout, WorkoutSettings };
export { loadDayLogs };
