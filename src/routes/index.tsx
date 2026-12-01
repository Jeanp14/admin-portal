import { createFileRoute } from "@tanstack/react-router";
import { AdminDirectory } from "@/components/admin-directory";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "School Administration — Northgate Academy" },
      { name: "description", content: "Northgate Academy administrator preview for managing people, courses, teacher assignments, and the weekly school timetable." },
      { property: "og:title", content: "School Administration — Northgate Academy" },
      { property: "og:description", content: "Create courses, assign teachers, and build Northgate Academy's weekly school schedule." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminDirectory,
});