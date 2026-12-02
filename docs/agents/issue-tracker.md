# Issue tracker: GitHub

Issues and specs live in `biehlio/yet-another-design-system`. Run `gh` from the clone.

- Publish: `gh issue create --title "..." --body-file -` (pass Markdown on stdin).
- Fetch a ticket: `gh issue view <number> --json title,body,labels,comments`.
- Find the triage queue: `gh issue list --state open --label needs-triage`.
- Comment: `gh issue comment <number> --body "..."`.
- Change labels: `gh issue edit <number>` with `--add-label` or `--remove-label`.
- Close with a reason: `gh issue close <number> --comment "..."`.

**PRs as a request surface: no.**

## Wayfinder

Use one `wayfinder:map` issue with linked sub-issues. If sub-issues are unavailable,
use a task list in the map and a `Part of #<map>` line in each child.
Label children `wayfinder:research`, `wayfinder:prototype`, `wayfinder:grilling`,
or `wayfinder:task`. Record blockers as GitHub issue dependencies, falling back
to a `Blocked by: #<number>` line when dependencies are unavailable.

Claim the first open, unassigned child in map order whose blockers are closed
with `gh issue edit <number> --add-assignee @me`. To resolve it, comment with
the answer, close the child, and add the decision and issue link to the map.
