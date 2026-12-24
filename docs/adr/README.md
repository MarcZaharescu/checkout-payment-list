# Architecture decision records

One file for each decision that has real alternatives, and one decision in each file.
A choice that we keep from the starter can have a short record with no options. Each starts as
`Status: Proposed`. Only the owner sets `Accepted` or `Rejected`. The task runner refuses a task whose `ADRs:` line names a record that is
not `Accepted`.

| ADR  | Decision                     | Status   | Blocks tasks        |
| ---- | ---------------------------- | -------- | ------------------- |
| 0001 | Hosting                      | Accepted | 001                 |
| 0002 | Observability                | Accepted | 003, 005, 009       |
| 0003 | Data fetching                | Accepted | 005 to 012          |
| 0004 | Filter state in the URL      | Accepted | 006, 010, 012       |
| 0005 | Styling                      | Accepted | 005 to 012          |
| 0006 | Lint and format              | Accepted | 002, 005            |
| 0007 | End-to-end tests             | Accepted | 004, 005            |
| 0008 | Internationalisation         | Accepted | none                |
| 0009 | Packaging                    | Accepted | 013                 |
| 0010 | State management             | Accepted | 006                 |
| 0011 | API errors                   | Accepted | 003, 005, 008, 009  |
| 0012 | Data for the hosted demo     | Accepted | 001, 013            |
| 0013 | CI/CD                        | Accepted | 002                 |
| 0014 | Unit and component tests     | Accepted | 002                 |
| 0015 | Build tool                   | Accepted | none                |
| 0016 | Form management              | Accepted | none                |

To accept: change the `Status:` line, fill **Decision**, and update the row above and the matching
section in `docs/tech-stack.md`.
