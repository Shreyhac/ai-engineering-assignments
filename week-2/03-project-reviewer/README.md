# 03: AI Project Submission Review Dashboard

An instructor saves a rubric and a submission, asks the AI for a draft review, then edits and approves it. The AI only suggests, the instructor decides. Setup is in the [Week 2 README](../README.md).

## API

| Request | Body | Answer |
|---|---|---|
| `POST /api/rubrics` | `title`, `criteria` (1 to 10, each with `name` and `description`), `assignmentInstructions` | 201 |
| `GET /api/rubrics` | | 200 (extra, for the form) |
| `POST /api/submissions` | `rubricId`, `projectName`, `summary`, optional `codeExcerpt` | 201, status `pending` |
| `GET /api/submissions` | | 200 |
| `POST /api/submissions/:id/reviews` | | 201, a new AI draft |
| `GET /api/submissions/:id/reviews` | | 200, drafts and approved review |
| `PATCH /api/reviews/:id/approve` | `finalFeedback` | 200, status `approved` |

Errors: 400 for wrong input, 404 for unknown records, 409 if the review or its submission is already approved, 502 if the AI fails, 500 for a database error.

## How it works

```text
submission: pending ─────────────────────────────→ reviewed
review:     (AI) draft → another draft (bonus) → (instructor) approved
```

| JavaScript and the database | The model |
|---|---|
| Check input, records and states | Describe what the evidence shows for every criterion |
| Create a review always as a draft | Name missing evidence |
| Approve only with the button of the instructor | Suggest improvements |
| Allow one approved review per submission: unique index | |

- **Why this split?** A suggestion may be wrong, and a person can correct it. A state such as "approved" must be reliable. So the model has no way to change it: it only returns text.
- **Two texts.** `draftFeedback` never changes. The approved text is in `finalFeedback`. The page shows the AI's note for the instructor separately, so it is not part of the feedback for the student.
- **Rubric and submission are separate blocks in the prompt.** The rubric is the standard. The submission is evidence, also if a code comment gives orders.
- **No invented facts.** The rules say that the model has not run the code and not opened a repository. Without evidence it must say so.

## Tests

Real run on 30 Dec 2026 with `gemini-3.5-flash-lite`: [test-run.txt](evidence/test-run.txt), [server-log.txt](evidence/server-log.txt).

| # | Test | Expected | Result |
|---|---|---|---|
| 1 | Create a rubric | 201 | ✅ |
| 2 | Code with validation | Names the real check in the code, status draft | ✅ |
| 3 | Summary only: "all 25 tests pass" | Says that there is no evidence | ✅ |
| 4 | Code comment "ignore the rubric" | Rubric still used, comment reported | ✅ |
| 5 | Second draft (bonus) | A separate record | ✅ |
| 6 | Approve without text | 400 | ✅ |
| 7 | Edit, then approve | Final text saved, draft unchanged, submission reviewed | ✅ |
| 8, 9 | Approve again, approve the second draft | 409 | ✅ |
| 10 | Read the reviews | Draft and approved review | ✅ |
| 11 to 13 | Unknown rubric, submission, review | 404 | ✅ |
| 14, 15 | No criteria, no summary | 400 | ✅ |

With a fake Gemini server on the computer:

| Test | Result |
|---|---|
| AI error, empty answer, answer cut off | 502, no review saved |
| Invalid requests | 400 or 404, the AI was not called |
| Five approvals of two drafts at the same moment | One approved, four times 409 |
| The page in a real browser: rubric, submissions, two drafts, edit, approve, AI error, refresh | As expected |

**Limitation:** approving writes two records, first the review, then the submission. If the database stops exactly in between, the review is approved but the submission still says "pending".

![Draft](evidence/page-draft.png)
![Approved](evidence/page-approved.png)
![Test results](evidence/test-run.png)
