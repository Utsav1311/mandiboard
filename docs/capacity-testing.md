# Capacity testing plan for 5,000 daily visits

The project does not claim to have passed a 5,000-user load test. Before production use:

1. Estimate the busiest 10–15 minute window after the 10:00 a.m. update.
2. Define target concurrent users and acceptable response times with the agriculture office.
3. Test `/api/prices` and the homepage with a load-testing tool in a staging environment.
4. Monitor CPU, memory, database latency, HTTP 4xx/5xx errors and response time percentiles.
5. Repeat tests with realistic mobile network latency and small devices.
6. Add CDN caching for static assets and a short cache policy for price data; invalidate price cache after updates.
7. If deploying multiple app instances, migrate from local SQLite to a shared managed database.
8. Re-test after infrastructure or application changes.

Do not run a load test against a public production service without permission.
