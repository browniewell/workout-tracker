import { eachDayOfInterval, format, parseISO } from "date-fns";
import type { Db } from "./client";
import type { DayLog } from "../../core/dayLog";
import { dayMarkers, workouts } from "./schema";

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
  const days = eachDayOfInterval({
    start: parseISO(startDate),
    end: parseISO(endDate),
  });

  return days.map((day) => format(day, "yyyy-MM-dd"));
}

export { loadDayLogs };
