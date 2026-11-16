import { z } from "zod";
import { TEACHING_GROUPS } from "@/lib/teacher-data";

export const WORK_TYPES = ["Homework", "Test", "Evaluation"] as const;
export const classWorkSchema = z.object({
  groupId: z.string().refine((id) => TEACHING_GROUPS.some((group) => group.id === id), "Choose a class."),
  type: z.enum(WORK_TYPES),
  title: z.string().trim().min(1, "Enter a title."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.").refine((value) => {
    const parsed = new Date(`${value}T12:00:00Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, "Choose a valid date."),
  instructions: z.string().trim(),
});
export type ClassWork = z.infer<typeof classWorkSchema> & { id: string };

export function workForClass(entries: ClassWork[], groupId: string) {
  return entries.filter((entry) => entry.groupId === groupId).sort((a, b) => a.date.localeCompare(b.date));
}

export function formatWorkDate(date: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
}