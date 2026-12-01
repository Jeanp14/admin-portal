import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { BookOpen, CalendarDays, ChevronLeft, ChevronRight, Clock3, GraduationCap, MapPin, UserRound, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { ClassWorkSection } from "@/components/class-work";
import type { ClassWork } from "@/lib/class-work";
import { COLOR_BAR, DAYS, DAY_NAMES, getGroup, SCHEDULE, TEACHING_GROUPS, type Day, type TeachingGroup } from "@/lib/teacher-data";
import { isToday, scheduleWeek, teachingDay, weekLabel } from "@/lib/schedule-dates";

export const Route = createFileRoute("/teacher")({
  head: () => ({ meta: [
    { title: "Teacher Portal — Northgate Academy" },
    { name: "description", content: "Teaching schedules, weekly timetables, class groups, and staff profile at Northgate Academy." },
    { property: "og:title", content: "Teacher Portal — Northgate Academy" },
    { property: "og:description", content: "Your teaching schedule, class groups, and staff profile at Northgate Academy." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: TeacherPortal,
});

const HOURS = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
const NAV = [
  { label: "Schedule", icon: CalendarDays },
  { label: "Classes", icon: BookOpen },
  { label: "Profile", icon: UserRound },
] as const;
type Tab = (typeof NAV)[number]["label"];

function TeacherPortal() {
  const [tab, setTab] = useState<Tab>("Schedule");
  const [day, setDay] = useState<Day>("Mon");
  const [today, setToday] = useState<Date>();
  const [weekOffset, setWeekOffset] = useState(0);
  const [view, setView] = useState<"day" | "week">("day");
  const [selectedGroup, setSelectedGroup] = useState<TeachingGroup>();
  const [classWork, setClassWork] = useState<ClassWork[]>([]);
  useEffect(() => {
    const now = new Date();
    setToday(now);
    setDay(teachingDay(now));
    const timer = window.setInterval(() => setToday(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const weekDates = today ? scheduleWeek(today, weekOffset) : [];
  const selectedDate = weekDates[DAYS.indexOf(day)];
  const classes = SCHEDULE[day];
  const teachingMinutes = classes.reduce((total, session) => {
    const minutes = (time: string) => { const [h = 0, m = 0] = time.split(":").map(Number); return h * 60 + m; };
    return total + minutes(session.end) - minutes(session.start);
  }, 0);

  return (
    <div className="min-h-screen bg-background font-sans text-foreground antialiased">
      <main className="mx-auto max-w-3xl px-4 pt-6 pb-28 sm:px-8 sm:pt-10">
        <Button asChild variant="ghost" size="sm" className="mb-4"><Link to="/">← Administration</Link></Button>
        <header className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-foreground/50">Northgate Academy <span className="mx-1 text-foreground/25">/</span> Staff</p>
            <h1 className="mt-2 text-2xl font-extrabold">{tab === "Schedule" ? "Teaching Schedule" : tab === "Classes" ? "My Classes" : "Teacher Profile"}</h1>
            <p className="mt-1 text-xs text-foreground/55">Welcome, Ms. Okafor</p>
          </div>
          <div className="grid size-11 shrink-0 place-items-center rounded-full border border-mint/30 bg-mint/15 text-sm font-bold text-mint">OK</div>
        </header>
        <div className="mb-5 flex items-center gap-2 text-[10px] text-foreground/45"><GraduationCap className="size-3.5" /> Teacher portal <span className="ml-auto rounded-full border border-foreground/10 px-2 py-1">Sample data</span></div>

        {tab === "Schedule" && <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-foreground/65" aria-live="polite">{weekLabel(weekDates)}</p>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" aria-label="Previous week" title="Previous week" onClick={() => setWeekOffset((offset) => offset - 1)}><ChevronLeft /></Button>
              <Button variant="ghost" size="sm" onClick={() => { setWeekOffset(0); if (today) setDay(teachingDay(today)); }}>Today</Button>
              <Button variant="ghost" size="icon" aria-label="Next week" title="Next week" onClick={() => setWeekOffset((offset) => offset + 1)}><ChevronRight /></Button>
            </div>
          </div>
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto no-scrollbar" aria-label="Teaching day">
              {DAYS.map((d, index) => <Button key={d} variant="ghost" size="sm" aria-pressed={day === d && view === "day"} aria-current={isToday(weekDates[index], today) ? "date" : undefined} onClick={() => { setDay(d); setView("day"); }} className={cn("h-12 shrink-0 flex-col gap-0.5 rounded-full px-2.5", day === d && view === "day" ? "bg-foreground text-background hover:bg-foreground/90 hover:text-background" : "bg-foreground/5 text-foreground/55")}><span>{d}</span><span className="text-[10px]">{weekDates[index] ? format(weekDates[index], "d") : "–"}</span></Button>)}
            </div>
            <Button variant="ghost" size="sm" aria-pressed={view === "week"} onClick={() => setView(view === "week" ? "day" : "week")} className={cn("rounded-full", view === "week" ? "bg-foreground text-background hover:bg-foreground/90 hover:text-background" : "bg-foreground/5 text-foreground/55")}><CalendarDays /> Week</Button>
          </div>
          {view === "week" ? <>
            <h2 className="mb-3 text-sm font-bold">Weekly timetable</h2>
            <div className="overflow-x-auto rounded-lg border border-border bg-card">
              <div className="grid min-w-[580px] grid-cols-[3rem_repeat(5,minmax(0,1fr))] gap-1 p-3">
                <div />
                {DAYS.slice(0, 5).map((d, index) => <div key={d} aria-current={isToday(weekDates[index], today) ? "date" : undefined} className={cn("rounded-md py-2 text-center text-xs font-semibold", isToday(weekDates[index], today) ? "bg-foreground text-background" : "text-foreground/55")}><span className="block">{d}</span><span className="mt-1 block text-[10px]">{weekDates[index] ? format(weekDates[index], "MMM d") : "–"}</span>{isToday(weekDates[index], today) && <span className="mt-1 block text-[9px]">Today</span>}</div>)}
                {HOURS.map((hour) => <div key={hour} className="contents">
                  <div className="pt-2 text-[10px] text-foreground/45">{hour}</div>
                  {DAYS.slice(0, 5).map((d) => {
                    const sessions = SCHEDULE[d].filter((s) => s.start.slice(0, 2) === hour.slice(0, 2));
                    return <div key={d + hour} className="min-h-14 rounded-md border border-border bg-foreground/5">
                      {sessions.map((s) => { const group = getGroup(s.groupId); return group ? <Button key={s.start} variant="ghost" onClick={() => setSelectedGroup(group)} className="h-auto w-full flex-col items-start gap-1 whitespace-normal p-2 text-left"><span className={cn("h-0.5 w-5 rounded-full", COLOR_BAR[group.color])} /><span className="text-[10px] leading-snug font-bold">{group.subject}</span><span className="text-[9px] text-foreground/55">{group.group}</span><span className="text-[9px] text-foreground/45">{s.start}–{s.end}</span></Button> : null; })}
                    </div>;
                  })}
                </div>)}
              </div>
            </div>
          </> : <>
            <div className="mb-6 grid grid-cols-2 gap-3">
              <div className="glass-card p-4"><p className="text-[10px] font-semibold text-foreground/50">{DAY_NAMES[day]} · Sessions</p><p className="mt-2 text-2xl font-extrabold">{classes.length}</p></div>
              <div className="glass-card p-4"><p className="text-[10px] font-semibold text-foreground/50">Teaching time</p><p className="mt-2 text-2xl font-extrabold">{Math.floor(teachingMinutes / 60)}<span className="mr-1 text-xs font-medium text-foreground/50">h</span> {teachingMinutes % 60}<span className="text-xs font-medium text-foreground/50">m</span></p></div>
            </div>
            <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-bold">{selectedDate ? format(selectedDate, "EEEE, MMM d") : DAY_NAMES[day]} · Timetable</h2><Clock3 className="size-4 text-foreground/40" /></div>
            {classes.length === 0 ? <div className="py-12 text-center"><CalendarDays className="mx-auto mb-3 size-8 text-mint" /><p className="font-bold">No teaching scheduled</p><p className="mt-2 text-sm text-foreground/50">Enjoy your {DAY_NAMES[day]}.</p></div> : <div className="space-y-3">
              {classes.map((session) => { const group = getGroup(session.groupId); return group ? <div key={session.start} className="glass-card flex gap-3 p-4">
                <div className={cn("w-1 shrink-0 rounded-full", COLOR_BAR[group.color])} />
                <div className="min-w-0 flex-1">
                  <p className="mb-2 text-[11px] font-semibold text-foreground/50">{session.start} — {session.end}</p>
                  <h3 className="text-base font-bold">{group.subject}</h3><p className="mt-1 text-xs text-foreground/65">{group.group}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-foreground/50"><span className="flex items-center gap-1"><MapPin className="size-3" />{group.room}</span><span className="flex items-center gap-1"><Users className="size-3" />{group.students} students</span></div>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3"><p className="text-xs text-foreground/55">{group.topic}</p><Button variant="ghost" size="sm" onClick={() => setSelectedGroup(group)} className="shrink-0 text-mint">Class details <ChevronRight /></Button></div>
                </div>
              </div> : null; })}
            </div>}
          </>}
        </>}

        {tab === "Classes" && <>
          <p className="mb-4 text-sm text-foreground/55">3 teaching groups · 1 activity</p>
          <div className="grid gap-3 sm:grid-cols-2">{TEACHING_GROUPS.map((group) => <div key={group.id} className="glass-card p-4"><span className={cn("mb-3 block h-1 w-7 rounded-full", COLOR_BAR[group.color])} /><h2 className="font-bold">{group.subject}</h2><p className="mt-1 text-xs text-foreground/60">{group.group}</p><p className="mt-3 text-xs text-foreground/45">{group.students} students · {group.room}</p><div className="mt-4 flex items-center justify-between gap-2"><span className="text-[11px] text-foreground/45">{group.meetings}</span><Button variant="ghost" size="sm" onClick={() => setSelectedGroup(group)} className="text-mint">View class <ChevronRight /></Button></div></div>)}</div>
        </>}

        {tab === "Profile" && <>
          <section className="border-b border-border pb-6 text-center"><div className="mx-auto grid size-20 place-items-center rounded-full border border-mint/40 bg-mint/15 text-xl font-extrabold text-mint">OK</div><h2 className="mt-3 text-xl font-extrabold">Ms. Okafor</h2><p className="mt-1 text-sm text-foreground/55">English & Literature Teacher</p><span className="mt-3 inline-block rounded-full bg-mint/10 px-3 py-1 text-[11px] font-semibold text-mint">Faculty · Northgate Academy</span></section>
          <dl className="mt-2 divide-y divide-border">{[
            ["Department", "English & Humanities"], ["Teaching groups", "Grade 10 & Grade 11"], ["Classroom", "Room 108"], ["Homeroom", "11B"], ["Activity", "Robotics Club"],
          ].map(([label, value]) => <div key={label} className="flex justify-between gap-4 py-4"><dt className="text-xs text-foreground/50">{label}</dt><dd className="text-right text-sm font-semibold">{value}</dd></div>)}</dl>
        </>}
      </main>

      <nav aria-label="Teacher portal" className="fixed bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-1 rounded-full border border-border bg-popover p-1.5 shadow-lg">
        {NAV.map(({ label, icon: Icon }) => <Button key={label} variant="ghost" size="sm" aria-pressed={tab === label} onClick={() => setTab(label)} className={cn("h-10 rounded-full px-3", tab === label ? "bg-foreground text-background hover:bg-foreground/90 hover:text-background" : "text-foreground/55")}><Icon />{label}</Button>)}
      </nav>
      <Dialog open={Boolean(selectedGroup)} onOpenChange={(open) => { if (!open) setSelectedGroup(undefined); }}>
        <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
          <DialogHeader><DialogTitle className="pr-5">{selectedGroup?.subject}</DialogTitle><DialogDescription>{selectedGroup?.group}</DialogDescription></DialogHeader>
          {selectedGroup && <><div className="flex gap-4 text-sm text-foreground/65"><span>{selectedGroup.room}</span><span>{selectedGroup.students} students</span></div><div className="border-t border-border pt-4"><h3 className="text-xs font-semibold text-foreground/50">Lesson focus</h3><p className="mt-2 text-sm font-semibold">{selectedGroup.lesson}</p></div><div className="border-t border-border pt-4"><h3 className="mb-3 text-xs font-semibold text-foreground/50">Weekly sessions</h3><div className="space-y-2">{DAYS.flatMap((d) => SCHEDULE[d].filter((s) => s.groupId === selectedGroup.id).map((s) => <div key={d + s.start} className="flex justify-between gap-3 text-sm"><span>{DAY_NAMES[d]}</span><span className="text-foreground/65">{s.start} — {s.end}</span></div>))}</div></div></>}
          {selectedGroup && <ClassWorkSection key={selectedGroup.id} group={selectedGroup} entries={classWork} onAdd={(entry) => setClassWork((previous) => [...previous, entry])} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
