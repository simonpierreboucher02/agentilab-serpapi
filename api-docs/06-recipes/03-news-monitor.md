# Recipe: news monitor

**Goal:** poll Google News for a topic, detect new articles since the last run, and emit alerts.

- **Engine:** `google_news`
- **Main block:** `news_results` (`title`, `link`, `source`, `date`, `snippet`)

---

## Steps

1. Query `google_news` for the topic.
2. Hash each article URL to detect new ones.
3. Persist seen URLs between runs.
4. Emit new articles (print / webhook / email).

---

## Full Python

```python
import os
import json
import pathlib
import requests

SERPAPI_URL = "https://serpapi.com/search.json"
STATE_FILE = pathlib.Path("news_seen.json")


def fetch_news(topic, gl="us", hl="en"):
    data = requests.get(SERPAPI_URL, params={
        "engine": "google_news", "q": topic,
        "gl": gl, "hl": hl,
        "no_cache": "true",   # we want fresh headlines
        "api_key": os.environ["SERPAPI_API_KEY"],
    }, timeout=30).json()
    if "error" in data:
        raise RuntimeError(data["error"])
    return data.get("news_results", [])


def load_seen():
    return set(json.loads(STATE_FILE.read_text())) if STATE_FILE.exists() else set()


def save_seen(seen):
    STATE_FILE.write_text(json.dumps(sorted(seen)))


def monitor(topic):
    seen = load_seen()
    new_items = []
    for art in fetch_news(topic):
        url = art.get("link")
        if not url or url in seen:
            continue
        seen.add(url)
        src = art.get("source")
        src = src.get("name") if isinstance(src, dict) else src
        new_items.append({
            "title": art.get("title"),
            "url": url,
            "source": src,
            "date": art.get("date"),
        })
    save_seen(seen)
    return new_items


if __name__ == "__main__":
    for item in monitor("electric vehicle subsidies"):
        print(f"NEW: {item['title']} — {item['source']} ({item['date']})")
        print(f"     {item['url']}")
```

---

## Output

```
NEW: New EV subsidy rules take effect — Reuters (05/31/2026)
     https://example.com/ev-subsidies
NEW: Automakers react to subsidy changes — Bloomberg (05/30/2026)
     https://example.com/automakers-react
```

Schedule with cron (e.g. every 15 minutes). Replace `print` with a Slack/email webhook for real alerts.

---

## Edge cases

| Case | Handling |
|------|----------|
| `source` is dict vs string | Normalize as shown. |
| Duplicate URLs across runs | Persist seen set (`news_seen.json`). |
| First run floods alerts | Optionally seed `seen` silently on first run. |
| Time zone / `date` format | Google News dates are relative/locale-specific; store fetch time too. |

## Cost notes

- 1 search per poll per topic. With `no_cache=true` every poll bills.
- At every 15 min that's ~96 searches/day/topic. Lengthen the interval or drop `no_cache` to cut cost. See [caching, cost & limits](../05-production-patterns/01-caching-cost-and-limits.md).
