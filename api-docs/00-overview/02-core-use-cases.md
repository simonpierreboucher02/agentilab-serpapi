# Core use cases

SerpApi powers any workflow that needs structured, real-time data from search engines. Below are the most common patterns, with the engine(s) each one uses.

---

## 1. Web research agents

Give an LLM the ability to look things up on the live web and answer with citations.

- **Engines:** `google`, `google_light`, `bing`, `duckduckgo`
- **Key blocks:** `organic_results`, `knowledge_graph`, `related_questions`, `answer_box`
- **Pattern:** expose a `web_search` tool, feed `organic_results[].title/link/snippet` back to the model. See [LLM search tool](../04-agent-integrations/01-llm-search-tool.md).

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google" \
  --data-urlencode "q=what is retrieval augmented generation" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## 2. Rank tracking / SEO monitoring

Track where a domain ranks for a keyword over time, across locations and devices.

- **Engines:** `google` (plus `bing` for cross-engine), `google_local`
- **Key params:** `location`, `gl`, `hl`, `device`, `num`, `start`
- **Key blocks:** `organic_results[].position`, `organic_results[].link`
- See [rank tracking recipe](../06-recipes/02-rank-tracking.md).

---

## 3. News & topic monitoring

Watch a topic, brand, or event and alert on new coverage.

- **Engines:** `google_news`, `bing_news`, `baidu_news`
- **Key blocks:** `news_results` (`title`, `link`, `source`, `date`, `snippet`)
- See [news monitor recipe](../06-recipes/03-news-monitor.md).

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_news" \
  --data-urlencode "q=electric vehicle tariffs" \
  --data-urlencode "gl=us" --data-urlencode "hl=en" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## 4. Local & maps data

Pull business listings, ratings, hours, addresses, and reviews for a geographic area.

- **Engines:** `google_maps`, `google_local`, `google_maps_reviews`, `yelp`, `yelp_reviews`
- **Key params:** `q`, `ll` (lat/long + zoom), `type`
- **Key blocks:** `local_results` (maps), `reviews`
- See [local business scrape recipe](../06-recipes/04-local-business-scrape.md).

---

## 5. Academic & patent search

Literature reviews, citation graphs, prior-art search.

- **Engines:** `google_scholar`, `google_scholar_profiles`, `google_scholar_author`, `google_patents`
- **Key blocks:** `organic_results` (with `inline_links.cited_by`), `profiles`, `patents`

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_scholar" \
  --data-urlencode "q=transformer attention mechanism" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## 6. Shopping & price intelligence

Compare prices, monitor availability, gather product specs and reviews.

- **Engines:** `google_shopping`, `walmart`, `walmart_product`, `ebay`, `home_depot`, `bing_shopping`, `yahoo_shopping`
- **Key blocks:** `shopping_results`, `organic_results` (product listings), `product_result`

```bash
curl -G "https://serpapi.com/search.json" \
  --data-urlencode "engine=google_shopping" \
  --data-urlencode "q=noise cancelling headphones" \
  --data-urlencode "api_key=$SERPAPI_API_KEY"
```

---

## 7. RAG grounding

Inject fresh, cited web context into a retrieval-augmented-generation pipeline so the model answers about recent events and real URLs.

- **Engines:** `google`, `google_news` (freshness), `google_scholar` (authority)
- **Pattern:** search → take top `organic_results` snippets + links → embed/insert into the prompt → answer with inline citations. See [MCP and RAG](../04-agent-integrations/03-mcp-and-rag.md).

---

## Quick mapping

| Use case                   | Best engine(s)                                   | Main block        |
|----------------------------|--------------------------------------------------|-------------------|
| Web research agent         | `google`, `bing`, `duckduckgo`                   | `organic_results` |
| Rank tracking              | `google` (+ `location`, `device`)                | `organic_results` |
| News monitoring            | `google_news`, `bing_news`                       | `news_results`    |
| Local / maps               | `google_maps`, `google_local`, `yelp`            | `local_results`   |
| Academic / patents         | `google_scholar`, `google_patents`               | `organic_results` |
| Shopping / pricing         | `google_shopping`, `walmart`, `ebay`             | `shopping_results`|
| RAG grounding              | `google`, `google_news`                          | `organic_results` |

> Verification needed: confirm engine-specific result blocks with <https://serpapi.com/search-api>.
