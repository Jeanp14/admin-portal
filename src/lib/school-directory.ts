export type PersonKind = "student" | "teacher";
export type SchoolPerson = {
  id: string;
  kind: PersonKind;
  name: string;
  email: string;
  assignment: string;
};

export function createPerson(kind: PersonKind, name: string, email: string, assignment: string, people: SchoolPerson[]): SchoolPerson {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  const cleanAssignment = assignment.trim();
  if (!cleanName || !cleanAssignment) throw new Error("Complete all required fields.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error("Enter a valid email address.");
  if (people.some((person) => person.email.toLowerCase() === cleanEmail)) throw new Error("This email is already in the directory.");
  return { id: crypto.randomUUID(), kind, name: cleanName, email: cleanEmail, assignment: cleanAssignment };
}