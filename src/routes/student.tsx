import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/student")({
  head: () => ({
    meta: [
      { title: "My Schedule — Northgate Academy" },
      {
        name: "description",
        content:
          "Your weekly class schedule at Northgate Academy: today's classes, rooms, teachers, and what's up next.",
      },
      { property: "og:title", content: "My Schedule — Northgate Academy" },
      {
        property: "og:description",
        content:
          "Your weekly class schedule at Northgate Academy: today's classes, rooms, teachers, and what's up next.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SchedulePage,
});

type ClassSession = {
  subject: string;
  teacher: string;
  room: string;
  start: string;
  end: string;
  color: "mint" | "amber" | "rose" | "brand" | "violet";
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
type Day = (typeof DAYS)[number];

const SCHEDULE: Record<Day, ClassSession[]> = {
  Mon: [
    { subject: "Calculus II", teacher: "Mr. Reyes", room: "Room 302", start: "08:00", end: "08:50", color: "mint" },
    { subject: "World Literature", teacher: "Ms. Okafor", room: "Room 108", start: "09:00", end: "09:50", color: "brand" },
    { subject: "Advanced Chemistry", teacher: "Dr. Elena Vance", room: "Room 214", start: "10:15", end: "11:20", color: "violet" },
    { subject: "Physical Education", teacher: "Coach Diaz", room: "Main Gym", start: "13:00", end: "13:50", color: "amber" },
  ],
  Tue: [
    { subject: "World Literature", teacher: "Ms. Okafor", room: "Room 108", start: "08:00", end: "08:50", color: "brand" },
    { subject: "Calculus II", teacher: "Mr. Reyes", room: "Room 302", start: "09:00", end: "09:50", color: "mint" },
    { subject: "Art History", teacher: "Ms. Laurent", room: "Room 210", start: "10:15", end: "11:20", color: "rose" },
  ],
  Wed: [
    { subject: "Advanced Chemistry", teacher: "Dr. Elena Vance", room: "Room 214", start: "08:00", end: "08:50", color: "violet" },
    { subject: "Calculus II", teacher: "Mr. Reyes", room: "Room 302", start: "09:00", end: "09:50", color: "mint" },
    { subject: "Computer Science", teacher: "Mr. Ito", room: "Lab 2", start: "10:15", end: "11:20", color: "brand" },
    { subject: "Robotics Club", teacher: "Ms. Okafor", room: "Lab 4", start: "16:45", end: "17:30", color: "rose" },
  ],
  Thu: [
    { subject: "World Literature", teacher: "Ms. Okafor", room: "Room 108", start: "08:30", end: "09:20", color: "brand" },
    { subject: "Advanced Chemistry", teacher: "Dr. Elena Vance", room: "Room 214", start: "10:15", end: "11:20", color: "violet" },
    { subject: "Calculus II", teacher: "Mr. Reyes", room: "Room 302", start: "13:00", end: "13:50", color: "mint" },
    { subject: "Varsity Basketball", teacher: "Coach Diaz", room: "Main Gym", start: "15:30", end: "16:30", color: "amber" },
    { subject: "Robotics Club", teacher: "Ms. Okafor", room: "Lab 4", start: "16:45", end: "17:30", color: "rose" },
  ],
  Fri: [
    { subject: "Calculus II", teacher: "Mr. Reyes", room: "Room 302", start: "08:00", end: "08:50", color: "mint" },
    { subject: "Art History", teacher: "Ms. Laurent", room: "Room 210", start: "09:00", end: "09:50", color: "rose" },
    { subject: "World Literature", teacher: "Ms. Okafor", room: "Room 108", start: "10:15", end: "11:20", color: "brand" },
  ],
  Sat: [],
};

const COLOR_BAR: Record<ClassSession["color"], string> = {
  mint: "bg-mint/70",
  amber: "bg-amber/70",
  rose: "bg-rose/70",
  brand: "bg-brand/70",
  violet: "bg-violet/70",
};

const GREETINGS: Record<Day, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
};

const HOURS = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;

function weekCell(day: Day, hour: string): ClassSession | undefined {
  return SCHEDULE[day].find((c) => c.start.slice(0, 2) === hour.slice(0, 2));
}

function WeekGrid({ today }: { today: Day }) {
  return (
    <div className="glass-card-strong overflow-hidden p-3">
      <div className="grid grid-cols-[3rem_repeat(5,1fr)] gap-1">
        <div />
        {WEEK_DAYS.map((d) => (
          <div
            key={d}
            className={cn(
              "rounded-lg py-1.5 text-center text-[10px] font-semibold uppercase tracking-wide",
              d === today ? "bg-foreground text-background" : "text-foreground/55",
            )}
          >
            {d}
          </div>
        ))}
        {HOURS.map((h) => (
          <div key={h} className="contents">
            <div className="flex items-start justify-end pr-1.5 pt-1 text-[9px] font-medium text-foreground/40">
              {h}
            </div>
            {WEEK_DAYS.map((d) => {
              const c = weekCell(d, h);
              return (
                <div
                  key={d + h}
                  className={cn(
                    "min-h-11 rounded-lg border border-foreground/8 p-1",
                    c ? "bg-foreground/8" : "bg-foreground/[0.03]",
                  )}
                >
                  {c && (
                    <>
                      <div className={cn("mb-0.5 h-0.5 w-4 rounded-full", COLOR_BAR[c.color])} />
                      <p className="text-[9px] leading-tight font-bold">{c.subject}</p>
                      <p className="text-[8px] leading-tight text-foreground/50">{c.room}</p>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function SchedulePage() {
  const [day, setDay] = useState<Day>("Thu");
  const [view, setView] = useState<"day" | "week">("day");
  const [tab, setTab] = useState<"Schedule" | "Profile">("Schedule");
  const classes = SCHEDULE[day];
  const current = classes[1];
  const upNext = classes[2];

  return (
    <div className="min-h-screen bg-background font-sans text-foreground antialiased">
      <div className="ambient-glow pointer-events-none fixed inset-0 -z-10" />
      <div className="mx-auto max-w-md px-4 pt-6 pb-28">
        <Button asChild variant="ghost" size="sm" className="mb-4"><Link to="/">← Administration</Link></Button>
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-foreground/45">
              Northgate Academy
            </p>
            <h1 className="mt-1 text-2xl leading-tight font-extrabold">My Schedule</h1>
            <p className="mt-1 text-xs text-foreground/50">
              Good morning, Maya · {GREETINGS[day]}
            </p>
          </div>
          <div className="relative size-11 shrink-0">
            <div className="absolute inset-0 rounded-full border border-foreground/15 bg-foreground/5" />
            <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-brand/80 border-r-brand/40" />
            <div className="absolute inset-[6px] grid place-items-center rounded-full bg-mint/15 outline-1 -outline-offset-1 outline-foreground/5">
              <span className="text-[10px] font-bold text-foreground/70">MA</span>
            </div>
          </div>
        </div>

        {tab === "Profile" ? <ProfileView /> : <>
        {/* Day pills + view toggle */}
        <div className="mb-5 flex items-center gap-2">
          <div className="no-scrollbar -mx-4 flex flex-1 gap-1.5 overflow-x-auto px-4">
            {DAYS.map((d) => (
              <button
                key={d}
                onClick={() => {
                  setDay(d);
                  setView("day");
                }}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  d === day && view === "day"
                    ? "bg-foreground text-background shadow-sm"
                    : "bg-foreground/8 text-foreground/55 hover:bg-foreground/12",
                )}
              >
                {d}
              </button>
            ))}
          </div>
          <button
            onClick={() => setView(view === "week" ? "day" : "week")}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
              view === "week"
                ? "bg-foreground text-background shadow-sm"
                : "bg-foreground/8 text-foreground/55 hover:bg-foreground/12",
            )}
          >
            Week
          </button>
        </div>

        {view === "week" && <WeekGrid today={day} />}

        {view === "week" ? null : classes.length === 0 ? (
          <div className="glass-card-strong p-6 text-center">
            <p className="text-lg font-extrabold">No classes today</p>
            <p className="mt-1 text-sm text-foreground/55">
              Enjoy your {GREETINGS[day]} — the weekend is yours.
            </p>
          </div>
        ) : (
          <>
            {/* Now in progress */}
            {current && (
              <div className="glass-card-strong relative mb-4 overflow-hidden p-5">
                <div className="pointer-events-none absolute -top-12 -right-8 size-40 rounded-full bg-brand/25 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-14 -left-10 size-36 rounded-full bg-violet/25 blur-2xl" />
                <div className="relative mb-3 flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/50">
                    Now in progress
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose/15 px-2.5 py-1 text-[10px] font-semibold text-rose">
                    <span className="size-1.5 rounded-full bg-rose" />
                    Live
                  </span>
                </div>
                <h2 className="relative text-2xl leading-tight font-extrabold">{current.subject}</h2>
                <p className="relative mt-1 text-sm text-foreground/60">
                  {current.room} · {current.teacher}
                </p>
                <div className="relative mt-4 h-1.5 w-full overflow-hidden rounded-full bg-foreground/10">
                  <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-brand to-violet" />
                </div>
                <div className="relative mt-2 flex justify-between text-[11px] font-medium text-foreground/55">
                  <span>
                    {current.start} — {current.end}
                  </span>
                  <span>42 min left</span>
                </div>
              </div>
            )}

            {/* Bento stats */}
            <div className="mb-4 grid grid-cols-2 gap-3">
              <div className="glass-card p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/45">
                  Up next
                </p>
                <p className="mt-1 text-[11px] text-foreground/40">{upNext?.start ?? "—"}</p>
                <p className="mt-1 text-base leading-snug font-bold">
                  {upNext?.subject ?? "All done"}
                </p>
                <p className="mt-1 text-xs text-foreground/55">
                  {upNext ? `${upNext.room} · ${upNext.teacher}` : "No more classes"}
                </p>
              </div>
              <div className="glass-card p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/45">
                  Today
                </p>
                <p className="mt-1 text-[11px] text-foreground/40">Classes left</p>
                <p className="mt-1 text-base leading-snug font-bold">
                  {Math.max(classes.length - 2, 0)} sessions
                </p>
                <p className="mt-1 text-xs text-foreground/55">2 assignments due</p>
              </div>
            </div>

            {/* Later today */}
            <p className="mt-5 mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/45">
              Later today
            </p>
            <div className="space-y-3">
              {classes.slice(2).map((c) => (
                <div key={c.subject + c.start} className="glass-card flex items-stretch gap-3 p-3.5">
                  <div className={cn("w-1 rounded-full", COLOR_BAR[c.color])} />
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm leading-snug font-bold">{c.subject}</p>
                      <span className="shrink-0 text-[11px] text-foreground/45">{c.start}</span>
                    </div>
                    <p className="mt-1 text-xs text-foreground/55">
                      {c.room} · {c.teacher}
                    </p>
                  </div>
                </div>
              ))}
              {classes.slice(2).length === 0 && (
                <div className="glass-card p-4 text-center text-sm text-foreground/55">
                  Nothing else scheduled — you're free after this.
                </div>
              )}
            </div>
          </>
        )}
        </>}
      </div>

      {/* Bottom nav */}
      <div className="fixed bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-foreground/10 bg-foreground/8 p-1.5 backdrop-blur-xl">
        {(["Schedule", "Profile"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-semibold transition-colors",
              tab === t
                ? "bg-foreground text-background"
                : "text-foreground/55 hover:text-foreground/80",
            )}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

function ProfileView() {
  const stats = [
    { label: "GPA", value: "3.86" },
    { label: "Attendance", value: "97%" },
    { label: "Credits", value: "42" },
  ];
  const info = [
    { label: "Student ID", value: "NA-2027-0418" },
    { label: "Grade", value: "11 · Homeroom 11B" },
    { label: "Advisor", value: "Ms. Okafor" },
    { label: "Email", value: "maya.anderson@northgate.edu" },
    { label: "Guardian", value: "Laura Anderson · (416) 555-0192" },
  ];
  const clubs = ["Robotics Club", "Varsity Basketball", "Debate Society"];
  return (
    <div className="space-y-4">
      <div className="glass-card-strong relative overflow-hidden p-6 text-center">
        <div className="pointer-events-none absolute -top-12 -right-8 size-40 rounded-full bg-brand/25 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-14 -left-10 size-36 rounded-full bg-violet/25 blur-2xl" />
        <div className="relative mx-auto grid size-20 place-items-center rounded-full border-2 border-brand/60 bg-mint/15">
          <span className="text-xl font-extrabold text-foreground/80">MA</span>
        </div>
        <h2 className="relative mt-3 text-xl font-extrabold">Maya Anderson</h2>
        <p className="relative text-sm text-foreground/55">Grade 11 · Class of 2027</p>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="glass-card p-3 text-center">
            <p className="text-lg font-extrabold">{s.value}</p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/45">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="glass-card divide-y divide-foreground/8">
        {info.map((i) => (
          <div key={i.label} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="text-xs text-foreground/50">{i.label}</span>
            <span className="truncate text-right text-sm font-semibold">{i.value}</span>
          </div>
        ))}
      </div>
      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/45">Activities</p>
        <div className="flex flex-wrap gap-2">
          {clubs.map((c) => (
            <span key={c} className="rounded-full bg-foreground/8 px-3 py-1.5 text-xs font-semibold text-foreground/75">{c}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
