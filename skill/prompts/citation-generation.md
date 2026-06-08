# Prompt — Citation Generation

## Purpose

Produce well-formed, attributed citations from SerpApi results so every claim is traceable to a source and dated to the search time.

## Reusable template

```
Generate citations from SerpApi results.

Claim being supported: {{claim}}
Result(s) used:
  - title: {{title}}
    link: {{link}}
    source: {{source}}        # optional (e.g. publisher, displayed_link)
    date: {{result_date}}     # optional (news/maps/shopping)
Search timestamp (search_metadata.created_at): {{as_of}}

Rules:
1. Cite the result {{link}} for the claim. Include {{source}} and {{result_date}} when present.
2. State the data is "as of {{as_of}}".
3. Do not assert specific numbers/facts you have not verified by reading {{link}}.
4. Note point-in-time fields (ratings, prices, trend values) as such.

Output format:
  <claim with inline marker [n]>
  Sources (as of {{as_of}}):
  [n] {{title}} — {{source}}{{result_date}} — {{link}}
```

## Variables

| Variable | Meaning |
|----------|---------|
| `{{claim}}` | The statement you are supporting |
| `{{title}}` | Result title |
| `{{link}}` | Destination URL (the thing you cite) |
| `{{source}}` | Publisher / displayed_link (optional) |
| `{{result_date}}` | Article/listing date (optional) |
| `{{as_of}}` | `search_metadata.created_at` |

## Example

Input:

- `{{claim}}` = "Argentina won the 2022 World Cup."
- `{{title}}` = "2022 FIFA World Cup - Wikipedia"
- `{{link}}` = "https://en.wikipedia.org/wiki/2022_FIFA_World_Cup"
- `{{as_of}}` = "2026-05-31"

Output:

> Argentina won the 2022 FIFA World Cup [1].
> Sources (as of 2026-05-31):
> [1] 2022 FIFA World Cup - Wikipedia — https://en.wikipedia.org/wiki/2022_FIFA_World_Cup

## Bad

> Argentina won the 2022 World Cup.

No citation, no as-of date — unverifiable and stale-prone.

## Good

> Argentina won the 2022 FIFA World Cup [1] (as of 2026-05-31).
> [1] 2022 FIFA World Cup - Wikipedia — https://en.wikipedia.org/wiki/2022_FIFA_World_Cup

Includes the link and the search timestamp, and is traceable.
