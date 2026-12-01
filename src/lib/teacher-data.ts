export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
export type Day = (typeof DAYS)[number];
export const DAY_NAMES: Record<Day, string> = {
  Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday",
};
export const TEACHING_GROUPS = [
  { id: "11a", subject: "World Literature", group: "Grade 11 · 11A", students: 28, room: "Room 108", color: "brand", topic: "The modern novel", lesson: "Narrative voice and perspective", meetings: "Mon, Wed, Fri" },
  { id: "11b", subject: "World Literature", group: "Grade 11 · 11B", students: 26, room: "Room 108", color: "mint", topic: "Poetry and identity", lesson: "Close reading: imagery and metaphor", meetings: "Mon, Tue, Thu" },
  { id: "10a", subject: "English Language", group: "Grade 10 · 10A", students: 30, room: "Room 112", color: "amber", topic: "Persuasive writing", lesson: "Building a compelling argument", meetings: "Tue, Wed, Fri" },
  { id: "club", subject: "Robotics Club", group: "After-school activity", students: 18, room: "Lab 4", color: "rose", topic: "Team project", lesson: "Prototype review and testing", meetings: "Wed, Thu" },
] as const;
export type TeachingGroup = (typeof TEACHING_GROUPS)[number];
export type Session = { groupId: TeachingGroup["id"]; start: string; end: string };
export const SCHEDULE: Record<Day, Session[]> = {
  Mon: [{ groupId: "11a", start: "08:00", end: "08:50" }, { groupId: "11b", start: "10:15", end: "11:20" }],
  Tue: [{ groupId: "11b", start: "08:00", end: "08:50" }, { groupId: "10a", start: "13:00", end: "13:50" }],
  Wed: [{ groupId: "11a", start: "09:00", end: "09:50" }, { groupId: "10a", start: "10:15", end: "11:20" }, { groupId: "club", start: "16:45", end: "17:30" }],
  Thu: [{ groupId: "11b", start: "08:30", end: "09:20" }, { groupId: "club", start: "16:45", end: "17:30" }],
  Fri: [{ groupId: "10a", start: "08:00", end: "08:50" }, { groupId: "11a", start: "10:15", end: "11:20" }],
  Sat: [],
};
export function getGroup(id: Session["groupId"]) {
  return TEACHING_GROUPS.find((group) => group.id === id);
}
export const COLOR_BAR: Record<TeachingGroup["color"], string> = {
  brand: "bg-brand", mint: "bg-mint", amber: "bg-amber", rose: "bg-rose",
};