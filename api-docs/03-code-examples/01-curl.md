# curl examples

All examples assume `SERPAPI_API_KEY` is exported:

```bash
export SERPAPI_API_KEY="YOUR_API_KEY"
```

> Use `-G` with `--data-urlencode` so queries are URL-encoded correctly.

---

## Google web search

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=best laptops 2026" \
  --data-urlencode "gl=us" --data-urlencode "hl=en" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

## Google News

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_news" \
  --data-urlencode "q=artificial intelligence regulation" \
  --data-urlencode "gl=us" --data-urlencode "hl=en" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

## Google Images

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_images" \
  --data-urlencode "q=mount fuji" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

## Google Maps

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_maps" \
  --data-urlencode "q=ramen" \
  --data-urlencode "ll=@40.7128,-74.0060,14z" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

## Google Scholar

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_scholar" \
  --data-urlencode "q=reinforcement learning" \
  --data-urlencode "as_ylo=2023" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

## Google Shopping

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_shopping" \
  --data-urlencode "q=espresso machine" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

## YouTube

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=youtube" \
  --data-urlencode "search_query=rust programming" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

## Account (usage)

```bash
curl "https://serpapi.com/account.json?api_key=$SERPAPI_API_KEY"
```

## Locations (no key needed)

```bash
curl -G "https://serpapi.com/locations.json" \
  --data-urlencode "q=paris" \
  --data-urlencode "limit=3"
```

---

## Extracting fields with `jq`

Install `jq` (`brew install jq`), then pipe responses through it.

### Titles + links of organic results

```bash
curl -sG "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=open source llm" \
  --data-urlencode "api_key=$SERPAPI_API_KEY" \
| jq -r '.organic_results[] | "\(.position)\t\(.title)\t\(.link)"'
```

### Just the URLs

```bash
curl -sG "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=open source llm" \
  --data-urlencode "api_key=$SERPAPI_API_KEY" \
| jq -r '.organic_results[].link'
```

### News headlines + sources

```bash
curl -sG "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_news" \
  --data-urlencode "q=semiconductors" \
  --data-urlencode "api_key=$SERPAPI_API_KEY" \
| jq -r '.news_results[] | "\(.source.name // .source)\t\(.title)\t\(.link)"'
```

### Check status / surface errors

```bash
curl -sG "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=test" \
  --data-urlencode "api_key=$SERPAPI_API_KEY" \
| jq 'if .error then {error:.error} else {status:.search_metadata.status, n:(.organic_results|length)} end'
```

### Remaining quota

```bash
curl -s "https://serpapi.com/account.json?api_key=$SERPAPI_API_KEY" \
| jq '{plan:.plan_name, left:.total_searches_left, used:.this_month_usage}'
```

## See also

- [Python examples](./02-python.md)
- [JavaScript / TypeScript examples](./03-javascript-typescript.md)
