# Create an account and API key

## 1. Sign up

1. Go to <https://serpapi.com> and create an account.
2. Confirm your email.
3. Open the **dashboard** at <https://serpapi.com/dashboard>.

## 2. Get your API key

Your private API key is shown on the dashboard. It is a long secret string used as the `api_key` query parameter on every request.

> Treat the key like a password. Anyone who has it can spend your search quota. Store it in an environment variable, never in source control or client-side code. See [authentication](./02-authentication.md) and [security-and-keys](../05-production-patterns/02-security-and-keys.md).

```bash
export SERPAPI_API_KEY="YOUR_API_KEY"
```

## 3. Plans are metered by searches/month

SerpApi pricing is based on **how many searches you run per month**. Each successful API call counts as one search (cached results may not count — see [caching](../02-api-reference/04-pagination-async-caching.md)).

| Concept                | Meaning                                                         |
|------------------------|----------------------------------------------------------------|
| `searches_per_month`   | Your plan's monthly search allowance                          |
| `this_month_usage`     | Searches consumed in the current cycle                        |
| `plan_searches_left`   | Remaining searches on your plan this cycle                    |
| `total_searches_left`  | Remaining searches including any extra/overage allowance      |

> Verification needed: confirm current plan tiers and pricing at <https://serpapi.com/pricing> and <https://serpapi.com/search-api>.

## 4. Check your usage

Call the account endpoint at any time (this call does not consume a search):

```bash
curl "https://serpapi.com/account.json?api_key=$SERPAPI_API_KEY"
```

Example response:

```json
{
  "account_id": "abc123",
  "api_key": "YOUR_API_KEY",
  "account_email": "you@example.com",
  "account_status": "Active",
  "plan_id": "developer",
  "plan_name": "Developer",
  "searches_per_month": 5000,
  "plan_searches_left": 4831,
  "extra_credits": 0,
  "total_searches_left": 4831,
  "this_month_usage": 169,
  "last_hour_searches": 12,
  "account_rate_limit_per_hour": 1000
}
```

See [account-and-locations](../02-api-reference/03-account-and-locations.md) for the full field reference.

## Next

- [Authentication](./02-authentication.md)
- [Your first request](./03-first-request.md)
