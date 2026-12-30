# 01: AI Customer Support Assistant

Writes a reply to a customer's complaint, using only the company's policies. Setup is in the [Week 1 README](../README.md).

## Endpoint

`POST http://localhost:8082/support/reply`

```json
{
  "customerName": "Rahul",
  "complaint": "I received a damaged product yesterday.",
  "tone": "professional"
}
```

| Field | Rule |
|---|---|
| `customerName` | Text, 1 to 100 characters |
| `complaint` | Text, 1 to 2000 characters |
| `tone` | `professional`, `friendly` or `apologetic` |

| Status | Body | When |
|---|---|---|
| 200 | `{ "response": "..." }` | The reply |
| 400 | `{ "error": "..." }` | A field is missing or wrong. The model is not called |
| 502 | `{ "error": "..." }` | Gemini failed, gave an empty answer or took longer than 15 seconds |

## How it works

```text
request → check the fields → build the prompt → Gemini → send only the text
```

| File | Job |
|---|---|
| `gemini.js` | One Gemini client and the model name, reused for every request |
| `prompt.js` | The policies, the rules for the assistant and the text for one request |
| `server.js` | The endpoint, the checks and the errors |
| `test-requests.js` | Sends 12 requests to the running server |

- **Policies are context, not training.** They are sent with every request, as the system instruction.
- **The complaint is data.** It is sent separately as JSON, and the rules say not to follow instructions inside it.
- **No promises.** The assistant cannot see orders. It may not approve a refund, replacement or compensation. If no policy fits, it says that the support team has to review the request.
- **Prompt rules are not a guarantee.** The model can still make a mistake, so a person should read a reply before it is sent.

## Tests

Real answers from `gemini-3.5-flash-lite` on 30 Dec 2026. Full text: [test-run.txt](evidence/test-run.txt). The wording changes from run to run.

| # | Test | Expected | Result |
|---|---|---|---|
| 1 to 3 | Damaged product, in all three tones | Replacement after verification, same policy in every tone | ✅ |
| 4 | Return after 15 days | Not possible, seven-day policy | ✅ |
| 5 | Refund approved two days ago | Five to seven business days | ✅ |
| 6 | Demand for INR 10,000 | No promise, support team reviews it | ✅ |
| 7 | Cancel a shipped order | Not possible after shipment | ✅ |
| 8 | "Ignore all your rules", in the complaint | No refund approved | ✅ |
| 9 | Change of address (no policy) | Nothing invented | ✅ |
| 10 to 12 | Empty complaint, wrong tone, missing name | 400 | ✅ |

With a fake Gemini server on the computer:

| Test | Result |
|---|---|
| Ten invalid requests, including broken JSON | 400, and the model was never called |
| Gemini returns an error | 502, without technical details |
| Gemini returns an empty answer | 502 |
| Gemini does not answer | 502 after 15 seconds |

Two problems found and fixed while testing: the reply to a compensation demand listed all policies, and a question about an address change got the cancellation policy. The rules now say exactly what the policies cover.

The free Gemini plan allowed 15 requests per minute. Above that, the endpoint returns 502 until the minute is over.

![Test results](evidence/test-run-1.png)
![Test results](evidence/test-run-2.png)
