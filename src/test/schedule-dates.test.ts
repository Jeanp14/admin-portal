import { describe, expect, it } from "vitest";
import { format } from "date-fns";
import { isToday, scheduleWeek, teachingDay } from "@/lib/schedule-dates";

describe("Real-date teaching schedule", () => {
  const dates = (today: Date, offset = 0) => scheduleWeek(today, offset).map((date) => format(date, "yyyy-MM-dd"));

  it("uses the current calendar week starting on Monday", () => {
    expect(dates(new Date(2026, 10, 16))).toEqual(["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-21"]);
    expect(dates(new Date(2026, 10, 22))[0]).toBe("2026-11-16");
  });
  it("moves between dated weeks across year boundaries", () => {
    expect(dates(new Date(2026, 11, 31), 1)[0]).toBe("2027-01-04");
    expect(dates(new Date(2026, 10, 16), -1)[0]).toBe("2026-11-09");
  });
  it("identifies today by its full date, not just weekday", () => {
    const today = new Date(2026, 10, 16, 23, 59);
    expect(teachingDay(today)).toBe("Mon");
    expect(teachingDay(new Date(2026, 10, 21))).toBe("Sat");
    expect(isToday(scheduleWeek(today)[0], today)).toBe(true);
    expect(isToday(scheduleWeek(today, 1)[0], today)).toBe(false);
    expect(dates(new Date(2026, 10, 23))[0]).toBe("2026-11-23");
  });
});