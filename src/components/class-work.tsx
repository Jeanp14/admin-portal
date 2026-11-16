import { useState, type FormEvent } from "react";
import { ClipboardCheck, FileText, NotebookPen, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { classWorkSchema, formatWorkDate, WORK_TYPES, workForClass, type ClassWork } from "@/lib/class-work";
import type { TeachingGroup } from "@/lib/teacher-data";

const ICONS = { Homework: NotebookPen, Test: FileText, Evaluation: ClipboardCheck };

export function ClassWorkSection({ group, entries, onAdd }: {
  group: TeachingGroup;
  entries: ClassWork[];
  onAdd: (entry: ClassWork) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [type, setType] = useState<ClassWork["type"]>("Homework");
  const [error, setError] = useState("");
  const items = workForClass(entries, group.id);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = classWorkSchema.safeParse({ groupId: group.id, type, title: form.get("title"), date: form.get("date"), instructions: form.get("instructions") });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Check the details.");
      return;
    }
    onAdd({ ...result.data, id: crypto.randomUUID() });
    setAdding(false);
    setError("");
  }

  return <section className="border-t border-border pt-4">
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-sm font-bold">Homework & assessments</h3>
      {!adding && <Button variant="outline" size="sm" onClick={() => { setAdding(true); setError(""); }}><Plus /> Add</Button>}
    </div>
    <p className="mt-2 text-xs text-muted-foreground">Preview only · entries clear when this page reloads.</p>
    {adding && <form onSubmit={submit} className="mt-4 space-y-4">
      <fieldset>
        <legend className="mb-2 text-xs font-semibold">Type</legend>
        <div className="grid grid-cols-3 gap-1" aria-label="Assignment type">
          {WORK_TYPES.map((item) => { const Icon = ICONS[item]; return <Button key={item} type="button" size="sm" variant={type === item ? "secondary" : "ghost"} aria-pressed={type === item} onClick={() => setType(item)} className="h-auto min-h-10 flex-wrap gap-1 px-1 text-xs"><Icon className="size-3.5" />{item}</Button>; })}
        </div>
      </fieldset>
      <div className="space-y-2"><label htmlFor="work-title" className="text-xs font-semibold">Title</label><Input id="work-title" name="title" required placeholder="e.g. Narrative voice essay" /></div>
      <div className="space-y-2"><label htmlFor="work-date" className="text-xs font-semibold">{type === "Homework" ? "Due date" : "Assessment date"}</label><Input id="work-date" name="date" type="date" required className="min-w-0 [color-scheme:dark]" /></div>
      <div className="space-y-2"><label htmlFor="work-instructions" className="text-xs font-semibold">Instructions <span className="font-normal text-muted-foreground">(optional)</span></label><Textarea id="work-instructions" name="instructions" rows={3} /></div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setAdding(false)}>Cancel</Button><Button type="submit"><Plus /> Add {type.toLowerCase()}</Button></div>
    </form>}
    <div aria-live="polite" className="mt-4">
      {items.length === 0 ? <p className="py-3 text-sm text-muted-foreground">No homework or assessments yet.</p> : <ul className="divide-y divide-border">{items.map((item) => {
        const Icon = ICONS[item.type];
        return <li key={item.id} className="flex gap-3 py-4"><Icon className="mt-1 size-4 shrink-0 text-mint" /><div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">{item.type} · {item.type === "Homework" ? "Due " : ""}<time dateTime={item.date}>{formatWorkDate(item.date)}</time></p><h4 className="mt-1 break-words text-sm font-semibold">{item.title}</h4>{item.instructions && <p className="mt-2 whitespace-pre-wrap break-words text-xs text-muted-foreground">{item.instructions}</p>}</div></li>;
      })}</ul>}
    </div>
  </section>;
}