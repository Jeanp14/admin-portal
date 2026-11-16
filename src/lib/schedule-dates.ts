import { addDays, addWeeks, format, isSameDay, startOfWeek } from "date-fns";
import { DAYS, type Day } from "@/lib/teacher-data";

export function teachingDay(date: Date): Day {
  return DAYS[(date.getDay() + 6) % 7] ?? "Mon";
}

export function scheduleWeek(today: Date, offset = 0): Date[] {
  const monday = startOfWeek(addWeeks(today, offset), { weekStartsOn: 1 });
  return DAYS.map((_, index) => addDays(monday, index));
}

export function weekLabel(dates: Date[]): string {
  const first = dates[0];
  const last = dates[4];
  if (!first || !last) return "";
  return `${format(first, "MMM d, yyyy")} – ${format(last, "MMM d, yyyy")}`;
}

export function isToday(date: Date | undefined, today: Date | undefined): boolean {
  return Boolean(date && today && isSameDay(date, today));
}