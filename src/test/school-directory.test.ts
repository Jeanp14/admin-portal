import { describe, expect, it } from "vitest";
import { createPerson } from "@/lib/school-directory";

describe("Directory creation", () => {
  it("creates a student with grade assignment", () => {
    expect(createPerson("student", "Alex Green", "alex@school.edu", "Grade 10", [])).toMatchObject({ kind: "student", name: "Alex Green", assignment: "Grade 10" });
  });
  it("creates a teacher with a subject", () => {
    expect(createPerson("teacher", "Sam Lee", "sam@school.edu", "Physics", [])).toMatchObject({ kind: "teacher", name: "Sam Lee", assignment: "Physics" });
  });
  it("rejects duplicate emails regardless of case", () => {
    const student = createPerson("student", "Alex Green", "alex@school.edu", "Grade 10", []);
    expect(() => createPerson("teacher", "Sam Lee", "ALEX@school.edu", "Physics", [student])).toThrow("already in the directory");
  });
  it("rejects missing required details", () => {
    expect(() => createPerson("student", "  ", "alex@school.edu", "Grade 10", [])).toThrow("required fields");
  });
  it("rejects invalid emails", () => {
    expect(() => createPerson("teacher", "Sam Lee", "invalid", "Physics", [])).toThrow("valid email");
  });
});