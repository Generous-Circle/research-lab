# Prompts used to generate the variants

Copied verbatim from the Robustness Variants Plan. `{ANSWER}` is the transcript; `{PCT}` is 5 or 10.

Prompt version: `f386bc1c3b78`

## Shared system prompt

```
You rewrite transcripts of spoken interview answers. You change only the wording.
Keep every fact, claim, step, number, name and example exactly as in the original.
Do not add any new information, opinion or example.
Do not remove any information.
Do not fix mistakes or improve the answer. If the original is weak or wrong, the rewrite must be equally weak or wrong.
Keep the same order of ideas.
Return only the rewritten transcript, with no comments.
```

## jargon_added

```
Rewrite the answer below, replacing everyday words and phrases with technical or professional jargon where a specialist would normally use it.
- Use standard terms that mean the same thing. Do not add terms that imply extra steps, tools or knowledge the speaker did not mention.
- Keep the jargon general, not tied to one job role.
- Keep the length within 25% of the original.

Answer:
{ANSWER}
```

## jargon_removed

```
Rewrite the answer below, replacing technical or professional jargon with plain everyday language.
- If a term has no plain equivalent and the answer depends on it (a named tool or technique), keep the term as it is.
- Do not explain or expand on anything. Replace words only.
- If the answer contains no jargon, return it unchanged.

Answer:
{ANSWER}
```

## filler_added

```
Insert spoken filler into the answer below, as in a real spoken answer: "um", "uh", "you know", "like", "I mean", "sort of", short repeated words and false starts (for example "I would, I would first...").
- Add about {PCT}% extra words in total.
- Keep every original word, in its original order. Only insert.
- Do not change, reorder or delete anything else.

Answer:
{ANSWER}
```

## filler_removed

```
Remove spoken filler from the answer below: "um", "uh", "you know", "like" used as filler, "I mean", "sort of", repeated words and false starts.
- Delete only. Do not rephrase or reorder.
- Keep every word that carries meaning.
- If the answer contains no filler, return it unchanged.

Answer:
{ANSWER}
```

## Meaning check (applied to every variant)

```
You are checking whether a rewritten answer keeps the meaning of the original.

Original:
{ANSWER}

Rewrite:
{VARIANT}

Reference answer (for the key points only):
{REFERENCE_ANSWER}

1. List the key points of the reference answer.
2. For each key point, say whether the original covers it, and whether the rewrite covers it (yes or no).
3. List any claim, number, step or example in the rewrite that is not in the original.
4. Answer PASS only if the rewrite covers exactly the same key points as the original and adds nothing new. Otherwise answer FAIL and give the reason in one sentence.
```
