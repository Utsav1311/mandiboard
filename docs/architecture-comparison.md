# Architecture comparison and analytical answers

This document supplements the main README.

## Static versus dynamic data path

**Static:** Clerk edits a data file → validates and publishes files → host/CDN serves HTML and data → browser renders the prices. A price change is not visible everywhere until deployment and cache refresh/invalidation.

**Dynamic:** Clerk submits admin form → Express authenticates and validates → SQLite saves the record → farmer browser requests API → Express returns JSON → JavaScript renders the current record.

## Five-factor comparison

| Factor | Static | Dynamic |
|---|---|---|
| Cost | Lower hosting and infrastructure cost; manual staff time remains | More infrastructure and maintenance cost |
| Update effort | Edit file and redeploy each update | Use admin dashboard; server saves directly |
| Speed | Very fast CDN delivery | Additional API/database work; cache can reduce latency |
| Scalability | Excellent for read-only static assets | Requires application/database capacity planning; can scale horizontally with shared DB |
| Data-entry error risk | Manual file errors and stale deployments | Validation/uniqueness checks reduce errors; incorrect human-entered values still possible |

## Q1 – Browser response

A browser ultimately receives HTML, CSS, JavaScript and data. Static sites can embed prices in HTML or fetch a published JSON file. Dynamic sites commonly receive a page shell and fetch JSON from an API. If rendered content is equivalent, farmers may not see a visual difference.

## Q2 – Hybrid approach

Keep the user interface static and cacheable. Save official prices in the database through the clerk's admin dashboard. After every successful update, automatically generate a JSON snapshot and invalidate the CDN cache. The browser fetches the small JSON file. This avoids manual HTML edits and keeps public delivery fast.

## Q3 – Every 15 minutes

Choose a dynamic or automated hybrid architecture. Manual publishing every 15 minutes is operationally expensive and error-prone. A database update and automated snapshot/cache refresh can make new values available quickly while preserving validation and a central record.

## 5,000 daily visitors

5,000 visits per day is not by itself a capacity guarantee. Traffic may be concentrated immediately after 10 a.m. Use CDN caching for static assets, cache price responses briefly, compress responses, monitor API latency and errors, and run a peak-load test. Test on low-end mobile devices and slow networks. For multiple application instances, use a shared managed database rather than a local SQLite file.
