# 03: AI Career Research Assistant

An agent that searches the web for current job requirements, compares them with a student's skills and writes a learning plan. Setup is in the [Week 1 README](../README.md).

## Endpoint

`POST http://localhost:8082/career/analyze`

```json
{
  "targetRole": "Backend Developer",
  "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

| Field | Rule |
|---|---|
| `targetRole`, `experienceLevel`, `location` | Text, at most 100 characters |
| `currentSkills` | A list of texts. An empty list means a beginner |
| `weeksAvailable` | Optional (bonus): a whole number from 1 to 12. Without it, the plan has 4 weeks |

| Status | Body | When |
|---|---|---|
| 200 | `{ "response": "..." }` | Market requirements, strengths, skill gaps, roadmap, projects and sources |
| 400 | `{ "error": "..." }` | A field is missing or wrong. Nothing is searched |
| 502 | `{ "error": "..." }` | The search found nothing or failed, or the AI failed, gave no final answer or took longer than 60 seconds |

## How it works

```mermaid
flowchart TD
    R[Request] --> C[Check the fields]
    C --> M[Gemini reads the profile]
    M -->|asks for a search| T[Tavily searches the web]
    T -->|results| M
    M -->|final answer| V{Any real search results?}
    V -->|no| E[502, no guessing]
    V -->|yes| L[Remove links that were not found] --> A[200]
```

| File | Job |
|---|---|
| `agent.js` | The model, the search tool and the agent |
| `prompt.js` | The rules for the agent and the student profile |
| `research.js` | Runs the agent, logs the searches, checks the result |
| `server.js` | The endpoint, the checks and the errors |
| `test-requests.js` | Sends 8 requests to the running server |

- **Why an agent:** Gemini alone cannot look anything up. The agent lets it ask for a search, runs that search, gives back the results and repeats until there is an answer.
- **A prompt is not a guarantee.** So the important rules are also checked in code:

| Rule | Checked by |
|---|---|
| Search before making claims | `research.js`: without search results the answer is thrown away |
| No made-up links | `research.js`: a link that was not in the results is replaced by a note |
| Not too many searches | `toolCallLimitMiddleware`: at most 4 for each request |

- **Only the final text is returned.** Tool calls and search results stay in the server log.

## Tests

Real searches and answers on 30 Dec 2026 with `gemini-3.5-flash-lite`. Answers: [test-run.txt](evidence/test-run.txt). Server log with every search and the pages found: [server-log.txt](evidence/server-log.txt).

| # | Test | Expected | Result |
|---|---|---|---|
| 1 | Backend role, Node.js skills | Backend plan | ✅ |
| 2 | Frontend role, React skills | Frontend plan | ✅ |
| 3 | AI Engineer without any skills | Starts from the basics | ✅ |
| 4 | Berlin instead of India | Research about Berlin | ⚠️ It searched for Berlin and Germany, but cited only a general article |
| 5 | Two weeks only (bonus) | Exactly two weeks | ✅ |
| 6 to 8 | No role, skills not a list, 2.5 weeks | 400 | ✅ |

With fake Gemini and Tavily servers on the computer:

| Test | Result |
|---|---|
| Eleven invalid requests | 400, nothing was searched and no AI was called |
| The search service is down, or finds nothing | 502, "The web search failed..." |
| The model answers without searching | 502, the guess is not shown |
| The model invents a link | The link is removed |
| The model never stops searching | Stopped after 4 searches, 502 |
| Gemini fails, gives an empty answer or does not answer | 502, without technical details |

**Do the sources support the claims?** For two extra profiles (Data Analyst in Bengaluru, DevOps Engineer in Toronto), every listed skill was compared with the text that Tavily returned for the cited page. All of them were there. In the recorded run, all 9 cited links came from the search. Eight opened, and one page no longer exists (404).

**Fixed while testing:** when the search limit stopped the agent, its internal message was returned as the answer. Now this is a 502.

**Seen in the log:** in test 4 the model first sent a search in the wrong form. The agent gave the error back to the model, and the next search worked.

**Limitations**

- A few search results are not the whole job market, and the answer says so.
- The agent chooses the pages. It is told to prefer job postings and hiring guides, but it can cite a weak source or use one page for most skills.
- The advice parts can still contain a general statement about the market without a source, for example in test 4.
- Code checks that a link was really found, not that the page supports the claim. Open the sources before you rely on them.

![Test results](evidence/test-run-1.png)
![Test results](evidence/test-run-2.png)
![Search log](evidence/server-log.png)
