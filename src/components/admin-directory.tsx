import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  GraduationCap,
  Users,
  BookOpen,
  Plus,
  Search,
  ArrowUpRight,
  Check,
  UserRound,
  ShieldCheck,
  CalendarDays,
  Clock3,
  MapPin,
  LibraryBig,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { createPerson, type PersonKind, type SchoolPerson } from "@/lib/school-directory";
import {
  createCourse,
  scheduleCourse,
  SCHOOL_DAYS,
  type Course,
  type ScheduledClass,
  type SchoolDay,
} from "@/lib/school-courses";
import { cn } from "@/lib/utils";

const INITIAL_PEOPLE: SchoolPerson[] = [
  { id: "student-maya", kind: "student", name: "Maya Anderson", email: "maya.anderson@northgate.edu", assignment: "Grade 11 · Homeroom 11B" },
  { id: "teacher-okafor", kind: "teacher", name: "Ms. Okafor", email: "okafor@northgate.edu", assignment: "World Literature" },
  { id: "teacher-reyes", kind: "teacher", name: "Mr. Reyes", email: "reyes@northgate.edu", assignment: "Mathematics" },
  { id: "teacher-vance", kind: "teacher", name: "Dr. Elena Vance", email: "elena.vance@northgate.edu", assignment: "Chemistry" },
];

const INITIAL_COURSES: Course[] = [
  { id: "course-calculus", name: "Calculus II", code: "MATH201", department: "Mathematics" },
  { id: "course-literature", name: "World Literature", code: "ENG210", department: "English" },
  { id: "course-chemistry", name: "Advanced Chemistry", code: "CHEM220", department: "Science" },
];

const INITIAL_CLASSES: ScheduledClass[] = [
  { id: "class-mon-calculus", courseId: "course-calculus", teacherId: "teacher-reyes", day: "Monday", start: "08:00", end: "08:50", room: "Room 302" },
  { id: "class-mon-literature", courseId: "course-literature", teacherId: "teacher-okafor", day: "Monday", start: "09:00", end: "09:50", room: "Room 108" },
  { id: "class-mon-chemistry", courseId: "course-chemistry", teacherId: "teacher-vance", day: "Monday", start: "10:15", end: "11:20", room: "Room 214" },
  { id: "class-tue-literature", courseId: "course-literature", teacherId: "teacher-okafor", day: "Tuesday", start: "08:00", end: "08:50", room: "Room 108" },
  { id: "class-tue-calculus", courseId: "course-calculus", teacherId: "teacher-reyes", day: "Tuesday", start: "09:00", end: "09:50", room: "Room 302" },
  { id: "class-wed-chemistry", courseId: "course-chemistry", teacherId: "teacher-vance", day: "Wednesday", start: "08:00", end: "08:50", room: "Room 214" },
  { id: "class-wed-calculus", courseId: "course-calculus", teacherId: "teacher-reyes", day: "Wednesday", start: "09:00", end: "09:50", room: "Room 302" },
  { id: "class-thu-literature", courseId: "course-literature", teacherId: "teacher-okafor", day: "Thursday", start: "08:30", end: "09:20", room: "Room 108" },
  { id: "class-thu-chemistry", courseId: "course-chemistry", teacherId: "teacher-vance", day: "Thursday", start: "10:15", end: "11:20", room: "Room 214" },
  { id: "class-fri-calculus", courseId: "course-calculus", teacherId: "teacher-reyes", day: "Friday", start: "08:00", end: "08:50", room: "Room 302" },
  { id: "class-fri-literature", courseId: "course-literature", teacherId: "teacher-okafor", day: "Friday", start: "10:15", end: "11:20", room: "Room 108" },
];

const HOURS = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];
type AdminView = "directory" | "courses" | "schedule";
type AdminDialog = PersonKind | "course" | "schedule" | "edit-schedule" | null;

const selectClassName = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function AdminDirectory() {
  const [people, setPeople] = useState(INITIAL_PEOPLE);
  const [courses, setCourses] = useState(INITIAL_COURSES);
  const [classes, setClasses] = useState(INITIAL_CLASSES);
  const [view, setView] = useState<AdminView>("directory");
  const [kind, setKind] = useState<PersonKind>("student");
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<AdminDialog>(null);
  const [preferredCourseId, setPreferredCourseId] = useState("");
  const [editingClassId, setEditingClassId] = useState<string | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const teachers = people.filter((person) => person.kind === "teacher");
  const students = people.filter((person) => person.kind === "student").length;
  const visible = people.filter((person) => person.kind === kind && `${person.name} ${person.email} ${person.assignment}`.toLowerCase().includes(search.toLowerCase()));

  function openDialog(next: Exclude<AdminDialog, null>, courseId = "") {
    setError("");
    setPreferredCourseId(courseId);
    setDialog(next);
  }

  function openScheduleEdit(item: ScheduledClass) {
    setError("");
    setEditingClassId(item.id);
    setDialog("edit-schedule");
  }

  function changeView(next: AdminView) {
    setView(next);
    setNotice("");
    setSearch("");
  }

  function submitDirectory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (dialog !== "student" && dialog !== "teacher") return;
    const data = new FormData(event.currentTarget);
    try {
      const person = createPerson(dialog, String(data.get("name") ?? ""), String(data.get("email") ?? ""), String(data.get("assignment") ?? ""), people);
      setPeople((previous) => [...previous, person]);
      setKind(dialog);
      setSearch("");
      setNotice(`${person.name} added to the preview directory.`);
      setDialog(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to add this person.");
    }
  }

  function submitCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const course = createCourse(String(data.get("name") ?? ""), String(data.get("code") ?? ""), String(data.get("department") ?? ""), courses);
      setCourses((previous) => [...previous, course]);
      setPreferredCourseId(course.id);
      setNotice(`${course.name} created. Add it to the weekly schedule when you're ready.`);
      setDialog(null);
      setView("courses");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create this course.");
    }
  }

  function submitSchedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const scheduled = scheduleCourse(
        {
          courseId: String(data.get("courseId") ?? ""),
          teacherId: String(data.get("teacherId") ?? ""),
          day: String(data.get("day") ?? "") as SchoolDay,
          start: String(data.get("start") ?? ""),
          end: String(data.get("end") ?? ""),
          room: String(data.get("room") ?? ""),
        },
        courses,
        people,
        classes,
      );
      setClasses((previous) => [...previous, scheduled]);
      const course = courses.find((item) => item.id === scheduled.courseId);
      setNotice(`${course?.name ?? "Course"} scheduled for ${scheduled.day} at ${scheduled.start}.`);
      setDialog(null);
      setView("schedule");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to schedule this class.");
    }
  }

  function submitScheduleEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const current = classes.find((item) => item.id === editingClassId);
    if (!current) return;
    try {
      const updated = scheduleCourse(
        {
          courseId: String(data.get("courseId") ?? ""),
          teacherId: String(data.get("teacherId") ?? ""),
          day: String(data.get("day") ?? "") as SchoolDay,
          start: String(data.get("start") ?? ""),
          end: String(data.get("end") ?? ""),
          room: String(data.get("room") ?? ""),
        },
        courses,
        people,
        classes.filter((item) => item.id !== current.id),
      );
      setClasses((previous) => previous.map((item) => item.id === current.id ? { ...updated, id: current.id } : item));
      const course = courses.find((item) => item.id === updated.courseId);
      setNotice(`${course?.name ?? "Class"} updated for ${updated.day} at ${updated.start}.`);
      setDialog(null);
      setEditingClassId(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update this class.");
    }
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3"><GraduationCap className="size-8 text-mint" /><div><p className="font-bold">Northgate Academy</p><p className="text-xs text-muted-foreground">School administration</p></div></div>
          <Button asChild variant="outline" size="sm"><Link to="/student">Student portal <ArrowUpRight /></Link></Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        <nav aria-label="Administrator sections" className="mb-10 flex w-full gap-1 overflow-x-auto border-b border-border sm:w-auto">
          {([
            ["directory", "Directory", Users],
            ["courses", "Courses", LibraryBig],
            ["schedule", "School schedule", CalendarDays],
          ] as const).map(([value, label, Icon]) => (
            <button key={value} onClick={() => changeView(value)} className={cn("flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors", view === value ? "border-mint text-mint" : "border-transparent text-muted-foreground hover:text-foreground")}>
              <Icon className="size-4" />{label}
            </button>
          ))}
        </nav>

        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-mint"><ShieldCheck className="size-4" /> ADMINISTRATOR</div>
            <h1 className="text-3xl font-extrabold sm:text-4xl">{view === "directory" ? "School directory" : view === "courses" ? "Course catalog" : "General school schedule"}</h1>
            <p className="mt-3 text-sm text-muted-foreground">{view === "directory" ? "Students and teachers · Northgate Academy" : view === "courses" ? "Create courses, then place them on the weekly timetable." : "Weekly classes, rooms, and teacher assignments · Monday to Friday"}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {view === "directory" ? <><Button variant="outline" onClick={() => openDialog("teacher")}><Plus /> Add teacher</Button><Button className="bg-mint text-background hover:bg-mint/90" onClick={() => openDialog("student")}><Plus /> Add student</Button></> : <><Button variant="outline" onClick={() => openDialog("course")}><Plus /> Create course</Button><Button className="bg-mint text-background hover:bg-mint/90" onClick={() => openDialog("schedule")}><CalendarDays /> Schedule class</Button></>}
          </div>
        </div>

        <div className="mb-8 border-l-2 border-amber bg-amber/5 px-4 py-3 text-sm text-muted-foreground"><span className="font-semibold text-amber">Preview only.</span> Sample records and new entries are not saved and reset when this page reloads.</div>
        {notice && <p role="status" className="mb-5 flex items-start gap-2 text-sm text-mint"><Check className="mt-0.5 size-4 shrink-0" />{notice}</p>}

        {view === "directory" && <>
          <div className="mb-10 grid grid-cols-2 gap-5 border-y border-border py-6">
            <div className="flex items-center gap-4"><Users className="size-6 shrink-0 text-mint" /><div><p className="text-3xl font-bold">{students}</p><p className="mt-1 text-xs text-muted-foreground">Students</p></div></div>
            <div className="flex items-center gap-4 border-l border-border pl-5"><BookOpen className="size-6 shrink-0 text-amber" /><div><p className="text-3xl font-bold">{teachers.length}</p><p className="mt-1 text-xs text-muted-foreground">Teachers</p></div></div>
          </div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-2" role="tablist" aria-label="Directory">
              {(["student", "teacher"] as const).map((value) => <Button key={value} role="tab" aria-selected={kind === value} variant={kind === value ? "secondary" : "ghost"} onClick={() => { setKind(value); setSearch(""); }} className={cn(kind === value && "text-mint")}>{value === "student" ? "Students" : "Teachers"}<span className="text-muted-foreground">{value === "student" ? students : teachers.length}</span></Button>)}
            </div>
            <div className="relative w-full sm:w-72"><Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" /><Input aria-label="Search directory" placeholder={`Search ${kind === "student" ? "students" : "teachers"}…`} value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" /></div>
          </div>
          <section aria-label={kind === "student" ? "Students directory" : "Teachers directory"}>
            <div className="hidden grid-cols-[1.2fr_1fr_1fr] gap-4 border-b border-border px-3 py-3 text-xs font-semibold text-muted-foreground md:grid"><span>Name</span><span>Email</span><span>{kind === "student" ? "Grade / homeroom" : "Subject / department"}</span></div>
            {visible.map((person) => <div key={person.id} className="grid items-center gap-2 border-b border-border px-3 py-5 md:grid-cols-[1.2fr_1fr_1fr] md:gap-4"><div className="flex min-w-0 items-center gap-3"><div className={cn("grid size-10 shrink-0 place-items-center rounded-lg", kind === "student" ? "bg-mint/10 text-mint" : "bg-amber/10 text-amber")}><UserRound className="size-5" /></div><p className="min-w-0 break-words text-sm font-semibold">{person.name}</p></div><p className="break-all text-sm text-muted-foreground max-md:pl-13">{person.email}</p><p className="break-words text-sm text-muted-foreground max-md:pl-13">{person.assignment}</p></div>)}
            {visible.length === 0 && <div className="border-y border-border py-14 text-center"><Users className="mx-auto mb-3 size-8 text-muted-foreground" /><h2 className="font-semibold">{search ? "No matching records" : `No ${kind === "student" ? "students" : "teachers"} yet`}</h2>{search ? <Button variant="ghost" className="mt-3" onClick={() => setSearch("")}>Clear search</Button> : <Button variant="outline" className="mt-3" onClick={() => openDialog(kind)}><Plus />Add {kind}</Button>}</div>}
            <p className="mt-4 text-xs text-muted-foreground">{visible.length} {visible.length === 1 ? "record" : "records"}</p>
          </section>
        </>}

        {view === "courses" && <section aria-label="Course catalog">
          <div className="mb-5 flex items-center justify-between gap-4 border-b border-border pb-3"><h2 className="text-sm font-semibold">All courses</h2><p className="text-xs text-muted-foreground">{courses.length} {courses.length === 1 ? "course" : "courses"}</p></div>
          <div className="grid gap-4 md:grid-cols-2">
            {courses.map((course) => {
              const courseClasses = classes.filter((item) => item.courseId === course.id);
              const assignedTeachers = teachers.filter((teacher) => courseClasses.some((item) => item.teacherId === teacher.id));
              return <article key={course.id} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold tracking-wider text-mint">{course.code}</p><h3 className="mt-2 text-lg font-bold">{course.name}</h3><p className="mt-1 text-sm text-muted-foreground">{course.department}</p></div><div className="grid size-10 shrink-0 place-items-center rounded-lg bg-mint/10 text-mint"><BookOpen className="size-5" /></div></div>
                <div className="my-5 border-t border-border" />
                <div className="grid grid-cols-2 gap-4 text-sm"><div><p className="text-xs text-muted-foreground">Weekly meetings</p><p className="mt-1 font-semibold">{courseClasses.length}</p></div><div><p className="text-xs text-muted-foreground">Assigned teachers</p><p className="mt-1 truncate font-semibold">{assignedTeachers.length ? assignedTeachers.map((teacher) => teacher.name).join(", ") : "Not assigned"}</p></div></div>
                <Button variant="outline" size="sm" className="mt-5 w-full" onClick={() => openDialog("schedule", course.id)}><CalendarDays /> Add to schedule</Button>
              </article>;
            })}
          </div>
        </section>}

        {view === "schedule" && <section aria-label="Weekly school timetable">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-sm font-semibold">Weekly timetable</h2><p className="mt-1 text-xs text-muted-foreground">{classes.length} scheduled {classes.length === 1 ? "class" : "classes"} · Repeats every week</p></div><p className="text-xs text-muted-foreground">Parallel classes allowed · teacher and room clashes checked</p></div>
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <div className="min-w-[920px]">
              <div className="grid grid-cols-[4rem_repeat(5,minmax(0,1fr))] border-b border-border bg-secondary/50">
                <div className="p-3" />
                {SCHOOL_DAYS.map((day) => <div key={day} className="border-l border-border p-3 text-center text-xs font-semibold">{day}<span className="mt-1 block text-[10px] font-normal text-muted-foreground">{classes.filter((item) => item.day === day).length} classes</span></div>)}
              </div>
              {HOURS.map((hour) => <div key={hour} className="grid grid-cols-[4rem_repeat(5,minmax(0,1fr))] border-b border-border last:border-b-0">
                <div className="p-3 text-xs font-medium text-muted-foreground">{hour}</div>
                {SCHOOL_DAYS.map((day) => {
                  const cellClasses = classes.filter((item) => item.day === day && item.start.slice(0, 2) === hour.slice(0, 2)).sort((a, b) => a.start.localeCompare(b.start));
                  return <div key={`${day}-${hour}`} className="min-h-24 space-y-2 border-l border-border p-2">
                    {cellClasses.map((item) => {
                      const course = courses.find((entry) => entry.id === item.courseId);
                      const teacher = people.find((entry) => entry.id === item.teacherId);
                      return <button key={item.id} type="button" onClick={() => openScheduleEdit(item)} aria-label={`Edit ${course?.name ?? "unknown course"} on ${item.day}`} className="block w-full rounded-lg border border-mint/25 bg-mint/10 p-2.5 text-left transition-colors hover:border-mint/60 hover:bg-mint/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint">
                        <span className="block text-xs font-bold text-mint">{course?.name ?? "Unknown course"}</span>
                        <span className="mt-1 block text-[10px] text-muted-foreground">{course?.code}</span>
                        <span className="mt-2 block space-y-1 text-[10px] text-foreground/80"><span className="flex items-center gap-1"><Clock3 className="size-3 shrink-0 text-mint" />{item.start}–{item.end}</span><span className="flex items-center gap-1"><UserRound className="size-3 shrink-0 text-mint" />{teacher?.name ?? "Unassigned"}</span><span className="flex items-center gap-1"><MapPin className="size-3 shrink-0 text-mint" />{item.room}</span></span>
                      </button>;
                    })}
                  </div>;
                })}
              </div>)}
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground md:hidden">Swipe across the timetable to see the full week.</p>
        </section>}
      </main>

      <Dialog open={selectedCourseId !== null} onOpenChange={(open) => { if (!open) setSelectedCourseId(null); }}>
        <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
          {(() => {
            const course = courses.find((entry) => entry.id === selectedCourseId);
            const meetings = classes.filter((item) => item.courseId === selectedCourseId).sort((a, b) => SCHOOL_DAYS.indexOf(a.day) - SCHOOL_DAYS.indexOf(b.day) || a.start.localeCompare(b.start));
            return <><DialogHeader><DialogTitle>{course?.name ?? "Course details"}</DialogTitle><DialogDescription>{course ? `${course.code} · ${course.department}` : "Course information"}</DialogDescription></DialogHeader>
              <div className="space-y-3">{meetings.length ? meetings.map((meeting) => {
                const teacher = people.find((person) => person.id === meeting.teacherId);
                return <div key={meeting.id} className="rounded-lg border border-border p-3"><p className="font-semibold">{meeting.day}</p><p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground"><Clock3 className="size-4" />{meeting.start}–{meeting.end}</p><p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground"><UserRound className="size-4" />{teacher?.name ?? "Unassigned"}</p><p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4" />{meeting.room}</p></div>;
              }) : <p className="text-sm text-muted-foreground">No meetings are scheduled for this course yet.</p>}</div>
            </>;
          })()}
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "student" || dialog === "teacher"} onOpenChange={(open) => { if (!open) setDialog(null); }}>
        <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
          <DialogHeader><DialogTitle>Add {dialog}</DialogTitle><DialogDescription>Preview entry · not saved after reloading.</DialogDescription></DialogHeader>
          <form onSubmit={submitDirectory} className="space-y-5">
            <div className="space-y-2"><label htmlFor="person-name" className="text-sm font-medium">Full name</label><Input id="person-name" name="name" required maxLength={100} autoComplete="name" placeholder={dialog === "student" ? "Student's full name" : "Teacher's full name"} /></div>
            <div className="space-y-2"><label htmlFor="person-email" className="text-sm font-medium">Email address</label><Input id="person-email" name="email" type="email" required maxLength={254} autoComplete="email" placeholder="name@northgate.edu" /></div>
            <div className="space-y-2"><label htmlFor="person-assignment" className="text-sm font-medium">{dialog === "student" ? "Grade / homeroom" : "Subject / department"}</label><Input id="person-assignment" name="assignment" required maxLength={100} placeholder={dialog === "student" ? "e.g. Grade 11 · Homeroom 11B" : "e.g. Mathematics"} /></div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <div className="flex justify-end gap-2 border-t border-border pt-4"><Button type="button" variant="ghost" onClick={() => setDialog(null)}>Cancel</Button><Button type="submit" className="bg-mint text-background hover:bg-mint/90"><Plus />Add {dialog}</Button></div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "course"} onOpenChange={(open) => { if (!open) setDialog(null); }}>
        <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
          <DialogHeader><DialogTitle>Create a course</DialogTitle><DialogDescription>Add a course to the preview catalog, then schedule its weekly meetings.</DialogDescription></DialogHeader>
          <form onSubmit={submitCourse} className="space-y-5">
            <div className="space-y-2"><label htmlFor="course-name" className="text-sm font-medium">Course name</label><Input id="course-name" name="name" required maxLength={100} placeholder="e.g. Biology I" /></div>
            <div className="space-y-2"><label htmlFor="course-code" className="text-sm font-medium">Course code</label><Input id="course-code" name="code" required maxLength={20} placeholder="e.g. BIO101" /></div>
            <div className="space-y-2"><label htmlFor="course-department" className="text-sm font-medium">Department</label><Input id="course-department" name="department" required maxLength={100} placeholder="e.g. Science" /></div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <div className="flex justify-end gap-2 border-t border-border pt-4"><Button type="button" variant="ghost" onClick={() => setDialog(null)}>Cancel</Button><Button type="submit" className="bg-mint text-background hover:bg-mint/90"><Plus />Create course</Button></div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "schedule"} onOpenChange={(open) => { if (!open) setDialog(null); }}>
        <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
          <DialogHeader><DialogTitle>Schedule a class</DialogTitle><DialogDescription>Choose a course, assign a teacher, and set its repeating weekly time. Multiple courses can share a time slot when their teachers and rooms differ.</DialogDescription></DialogHeader>
          <form key={preferredCourseId || "new"} onSubmit={submitSchedule} className="space-y-5">
            <div className="space-y-2"><label htmlFor="schedule-course" className="text-sm font-medium">Course</label><select id="schedule-course" name="courseId" required defaultValue={preferredCourseId} className={selectClassName}><option value="" disabled>Select a course</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.code} · {course.name}</option>)}</select></div>
            <div className="space-y-2"><label htmlFor="schedule-teacher" className="text-sm font-medium">Assigned teacher</label><select id="schedule-teacher" name="teacherId" required defaultValue="" className={selectClassName}><option value="" disabled>Select a teacher</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name} · {teacher.assignment}</option>)}</select></div>
            <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><label htmlFor="schedule-day" className="text-sm font-medium">Day</label><select id="schedule-day" name="day" required defaultValue="Monday" className={selectClassName}>{SCHOOL_DAYS.map((day) => <option key={day} value={day}>{day}</option>)}</select></div><div className="space-y-2"><label htmlFor="schedule-room" className="text-sm font-medium">Room</label><Input id="schedule-room" name="room" required maxLength={100} placeholder="e.g. Lab 1" /></div></div>
            <div className="grid grid-cols-2 gap-4"><div className="space-y-2"><label htmlFor="schedule-start" className="text-sm font-medium">Starts</label><Input id="schedule-start" name="start" type="time" required defaultValue="08:00" /></div><div className="space-y-2"><label htmlFor="schedule-end" className="text-sm font-medium">Ends</label><Input id="schedule-end" name="end" type="time" required defaultValue="08:50" /></div></div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <div className="flex justify-end gap-2 border-t border-border pt-4"><Button type="button" variant="ghost" onClick={() => setDialog(null)}>Cancel</Button><Button type="submit" className="bg-mint text-background hover:bg-mint/90"><CalendarDays />Add to schedule</Button></div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "edit-schedule"} onOpenChange={(open) => { if (!open) { setDialog(null); setEditingClassId(null); } }}>
        <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
          {(() => {
            const meeting = classes.find((item) => item.id === editingClassId);
            if (!meeting) return null;
            return <>
              <DialogHeader><DialogTitle>Modify scheduled class</DialogTitle><DialogDescription>Changes are preview only and reset when this page reloads.</DialogDescription></DialogHeader>
              <form key={meeting.id} onSubmit={submitScheduleEdit} className="space-y-5">
                <div className="space-y-2"><label htmlFor="edit-schedule-course" className="text-sm font-medium">Course</label><select id="edit-schedule-course" name="courseId" required defaultValue={meeting.courseId} className={selectClassName}><option value="" disabled>Select a course</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.code} · {course.name}</option>)}</select></div>
                <div className="space-y-2"><label htmlFor="edit-schedule-teacher" className="text-sm font-medium">Assigned teacher</label><select id="edit-schedule-teacher" name="teacherId" required defaultValue={meeting.teacherId} className={selectClassName}><option value="" disabled>Select a teacher</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name} · {teacher.assignment}</option>)}</select></div>
                <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><label htmlFor="edit-schedule-day" className="text-sm font-medium">Day</label><select id="edit-schedule-day" name="day" required defaultValue={meeting.day} className={selectClassName}>{SCHOOL_DAYS.map((day) => <option key={day} value={day}>{day}</option>)}</select></div><div className="space-y-2"><label htmlFor="edit-schedule-room" className="text-sm font-medium">Room</label><Input id="edit-schedule-room" name="room" required maxLength={100} defaultValue={meeting.room} /></div></div>
                <div className="grid grid-cols-2 gap-4"><div className="space-y-2"><label htmlFor="edit-schedule-start" className="text-sm font-medium">Starts</label><Input id="edit-schedule-start" name="start" type="time" required defaultValue={meeting.start} /></div><div className="space-y-2"><label htmlFor="edit-schedule-end" className="text-sm font-medium">Ends</label><Input id="edit-schedule-end" name="end" type="time" required defaultValue={meeting.end} /></div></div>
                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                <div className="flex justify-end gap-2 border-t border-border pt-4"><Button type="button" variant="ghost" onClick={() => { setDialog(null); setEditingClassId(null); }}>Cancel</Button><Button type="submit" className="bg-mint text-background hover:bg-mint/90">Save changes</Button></div>
              </form>
            </>;
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
