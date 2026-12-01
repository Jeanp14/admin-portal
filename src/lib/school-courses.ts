import type { SchoolPerson } from "@/lib/school-directory";

export const SCHOOL_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const;
export type SchoolDay = (typeof SCHOOL_DAYS)[number];

export type Course = {
  id: string;
  name: string;
  code: string;
  department: string;
};

export type ScheduledClass = {
  id: string;
  courseId: string;
  teacherId: string;
  day: SchoolDay;
  start: string;
  end: string;
  room: string;
};

export type ScheduleClassInput = Omit<ScheduledClass, "id">;

export function createCourse(name: string, code: string, department: string, courses: Course[]): Course {
  const cleanName = name.trim();
  const cleanCode = code.trim().toUpperCase();
  const cleanDepartment = department.trim();
  if (!cleanName || !cleanCode || !cleanDepartment) throw new Error("Complete all required course fields.");
  if (courses.some((course) => course.code.toUpperCase() === cleanCode)) {
    throw new Error("This course code is already in the catalog.");
  }
  return { id: crypto.randomUUID(), name: cleanName, code: cleanCode, department: cleanDepartment };
}

function minutes(time: string): number {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error("Enter valid start and end times.");
  const [hours = 0, mins = 0] = time.split(":").map(Number);
  return hours * 60 + mins;
}

export function scheduleCourse(
  input: ScheduleClassInput,
  courses: Course[],
  people: SchoolPerson[],
  classes: ScheduledClass[],
): ScheduledClass {
  const course = courses.find((item) => item.id === input.courseId);
  const teacher = people.find((person) => person.id === input.teacherId && person.kind === "teacher");
  const cleanRoom = input.room.trim();
  if (!course) throw new Error("Choose a course from the catalog.");
  if (!teacher) throw new Error("Choose a teacher for this class.");
  if (!SCHOOL_DAYS.includes(input.day)) throw new Error("Choose a school day.");
  if (!cleanRoom) throw new Error("Enter a room for this class.");
  const start = minutes(input.start);
  const end = minutes(input.end);
  if (end <= start) throw new Error("The end time must be after the start time.");

  const overlapping = classes.filter(
    (item) => item.day === input.day && start < minutes(item.end) && end > minutes(item.start),
  );
  if (overlapping.some((item) => item.teacherId === input.teacherId)) {
    throw new Error(`${teacher.name} already has a class at this time.`);
  }
  if (overlapping.some((item) => item.room.trim().toLowerCase() === cleanRoom.toLowerCase())) {
    throw new Error(`${cleanRoom} is already booked at this time.`);
  }

  return { ...input, id: crypto.randomUUID(), room: cleanRoom };
}
