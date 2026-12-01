import { describe, expect, it } from "vitest";
import { createCourse, scheduleCourse, type Course, type ScheduledClass } from "@/lib/school-courses";
import type { SchoolPerson } from "@/lib/school-directory";

const course: Course = { id: "course-bio", name: "Biology", code: "BIO101", department: "Science" };
const teacher: SchoolPerson = {
  id: "teacher-vance",
  kind: "teacher",
  name: "Dr. Elena Vance",
  email: "elena.vance@northgate.edu",
  assignment: "Science",
};
const existing: ScheduledClass = {
  id: "class-1",
  courseId: course.id,
  teacherId: teacher.id,
  day: "Monday",
  start: "09:00",
  end: "10:00",
  room: "Lab 1",
};
const input = {
  courseId: course.id,
  teacherId: teacher.id,
  day: "Monday" as const,
  start: "10:00",
  end: "11:00",
  room: "Lab 1",
};

describe("Course catalog", () => {
  it("creates a course and normalizes its code", () => {
    expect(createCourse(" Biology ", " bio101 ", " Science ", [])).toMatchObject({
      name: "Biology",
      code: "BIO101",
      department: "Science",
    });
  });

  it("rejects a duplicate course code regardless of case", () => {
    expect(() => createCourse("Biology", "bio101", "Science", [course])).toThrow("already in the catalog");
  });
});

describe("Course scheduling", () => {
  it("assigns a teacher and room to a weekly course meeting", () => {
    expect(scheduleCourse(input, [course], [teacher], [existing])).toMatchObject(input);
  });

  it("allows multiple courses at the same time with different teachers and rooms", () => {
    const otherCourse: Course = { id: "course-physics", name: "Physics", code: "PHY101", department: "Science" };
    const otherTeacher = { ...teacher, id: "teacher-other", name: "Mr. Reyes" };
    const simultaneous = {
      ...input,
      courseId: otherCourse.id,
      teacherId: otherTeacher.id,
      start: "09:00",
      end: "10:00",
      room: "Lab 2",
    };

    expect(scheduleCourse(simultaneous, [course, otherCourse], [teacher, otherTeacher], [existing])).toMatchObject(
      simultaneous,
    );
  });

  it("rejects an end time before the start time", () => {
    expect(() => scheduleCourse({ ...input, start: "11:00", end: "10:00" }, [course], [teacher], [])).toThrow(
      "end time must be after",
    );
  });

  it("prevents overlapping classes for the same teacher", () => {
    expect(() =>
      scheduleCourse({ ...input, start: "09:30", end: "10:30", room: "Lab 2" }, [course], [teacher], [existing]),
    ).toThrow("Dr. Elena Vance already has a class");
  });

  it("prevents overlapping classes in the same room", () => {
    const otherTeacher = { ...teacher, id: "teacher-other", name: "Mr. Reyes" };
    expect(() =>
      scheduleCourse({ ...input, teacherId: otherTeacher.id, start: "09:30", end: "10:30" }, [course], [teacher, otherTeacher], [existing]),
    ).toThrow("Lab 1 is already booked");
  });

  it("allows back-to-back classes in the same room", () => {
    expect(() => scheduleCourse(input, [course], [teacher], [existing])).not.toThrow();
  });
});
