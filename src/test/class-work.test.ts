import { describe, expect, it } from "vitest";
import { classWorkSchema, workForClass } from "@/lib/class-work";

describe("Dated class work", () => {
  for (const type of ["Homework", "Test", "Evaluation"]) {
    it(`allows a teacher to add ${type.toLowerCase()} for a class on a specific date`, () => {
      const result = classWorkSchema.parse({ groupId: "11a", type, title: "Narrative voice", date: "2026-11-20", instructions: "Read chapter 4" });
      expect(result).toEqual({ groupId: "11a", type, title: "Narrative voice", date: "2026-11-20", instructions: "Read chapter 4" });
    });
  }
  it("rejects missing or invalid dates", () => {
    for (const date of ["", "2026-02-30", "not-a-date"]) {
      expect(classWorkSchema.safeParse({ groupId: "11a", type: "Test", title: "Test", date, instructions: "" }).success).toBe(false);
    }
  });
  it("keeps work attached to its class and sorted by date", () => {
    const base = { type: "Homework" as const, title: "Essay", instructions: "" };
    const entries = [
      { ...base, id: "later", groupId: "11a", date: "2026-11-24" },
      { ...base, id: "other", groupId: "11b", date: "2026-11-18" },
      { ...base, id: "earlier", groupId: "11a", date: "2026-11-20" },
    ];
    expect(workForClass(entries, "11a").map((entry) => entry.id)).toEqual(["earlier", "later"]);
  });
});