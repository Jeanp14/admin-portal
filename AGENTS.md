<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep teacher demonstration groups and sessions in a shared browser-safe data module so schedule and class details stay consistent.
- Keep dated class-work validation in a browser-safe module and preview entries in portal React state only; Cloud is unavailable to enable in drafts, so do not imply persistent storage.
- Calculate calendar weeks in a shared browser-safe date module using local dates; initialize the live clock after hydration to avoid server/client timezone mismatches.

- Keep the administrator directory at `/`, the student schedule at `/student`, and the teacher portal at `/teacher` so all versions remain independently accessible.
- Keep draft directory entries in React state only and explicitly label them as unsaved preview records; persistence and access control require Cloud enabled from the main project.
- Centralize directory creation validation in `src/lib/school-directory.ts` so student and teacher forms enforce the same checks.
