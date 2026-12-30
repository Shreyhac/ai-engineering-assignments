# 01: Personalized AI Study Plan Generator

An extension of StudyPilot, the project from class. A student picks a saved goal, reads a preview of an AI plan, and saves it only when it fits. Setup is in the [Week 2 README](../README.md).

New compared with the class project: preview and confirm instead of "generate and save", the [preview panel](client/src/pages/PlanPreview.jsx), tested date rules, separate errors for AI and database, and protection against saving twice. The chat assistant of StudyPilot is not included here, it is the topic of [Week 3](../../week-3/README.md).

## API

`POST /api/plans/preview` writes a plan and saves nothing.

```json
{ "goalId": "<ID of a saved goal>" }
```

Answer (200): `goalId`, `days`, `availableHours`, `goalVersion`, `previewId`, `generatedPlan`.

`POST /api/plans/confirm` saves the approved text. The AI is not called again.

```json
{ "goalId": "...", "goalVersion": "<from the preview>", "previewId": "<from the preview>", "generatedPlan": "<the approved text>" }
```

| Status | When |
|---|---|
| 200 | Preview ready, or this preview was already saved (bonus) |
| 201 | Plan saved, with `source: "ai"` |
| 400 | Invalid ID, deadline in the past, more than 30 days, empty text or more than 50,000 characters |
| 404 | The goal does not exist |
| 409 | The goal was changed after the preview |
| 502 | The AI failed or gave no usable answer |
| 500 | Database error |

The routes for goals (`/api/goals`) and manual plans (`/api/plans`) are the ones from class.

## Who does what

| JavaScript and the database (always the same) | The model (can vary) |
|---|---|
| Count the days in UTC, today and the deadline included | Divide the topics over the days |
| Read hours and deadline from the saved goal, never from the request | Choose activities for the level |
| Refuse past deadlines and more than 30 days before calling the AI | Give each activity a number of minutes |
| Notice a changed goal: `goalVersion` is its `updatedAt` | |
| Save one preview only once: unique index on `previewId` | |

**Why a sentence in the prompt is not enough:** the model usually follows rules, but nothing forces it to. "At most 30 days" or "save only once" must always be true, so code and database check them.

**The saved text is a draft of the student.** It can be edited before saving. So `source: "ai"` means "started from an AI preview", not "checked AI output".

## Tests

`npm test` checks the date rules without AI: today, yesterday, change of year, leap year, 30 and 31 days.

Real run on 30 Dec 2026 with `gemini-3.5-flash-lite`: [test-run.txt](evidence/test-run.txt), [server-log.txt](evidence/server-log.txt).

| # | Test | Expected | Result |
|---|---|---|---|
| 1 | Deadline in four days, 1.5 hours a day | 5 days, 7.5 hours | ✅ |
| 2 | New preview | Other text, no saved plan | ✅ |
| 3 | Confirm | One plan with the right goal | ✅ |
| 4 | Confirm again (bonus) | Same plan, still one | ✅ |
| 5 | Confirm after the goal was edited | 409 | ✅ |
| 6 | Deadline today | One day | ✅ |
| 7, 8 | Yesterday, 31 days | 400 | ✅ |
| 9, 10 | Invalid ID, unknown ID | 400, 404 | ✅ |
| 11, 12 | Empty text, 50,001 characters | 400 | ✅ |

With a fake Gemini server on the computer:

| Test | Result |
|---|---|
| AI error, empty answer, answer cut off | 502, nothing saved |
| Invalid requests and past deadlines | 400, the AI was not called |
| Five confirmations at the same moment | One saved plan |
| The page in a real browser: preview, new preview, goal changed, AI error, edit and save, refresh | As expected |

**Time check by hand:** in the recorded five-day plan, the minutes of every day add up to 90, as the goal says. A real plan for the maximum of 30 days had exactly 30 sections with 60 minutes each, for a goal with one hour a day. The code does not check this, so look at the plan before you save it.

![Preview](evidence/page-preview.png)
![Saved plan](evidence/page-saved.png)
![Test results](evidence/test-run.png)
