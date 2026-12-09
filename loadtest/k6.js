/**
 * k6 load test for the storefront API.
 *
 *   k6 run loadtest/k6.js
 *   BASE_URL=http://localhost:4000 k6 run loadtest/k6.js
 *
 * Two scenarios run in sequence: a single-user smoke pass that proves the API
 * answers at all, then a ramping load pass that walks the read path the
 * storefront actually uses (list, search, detail) behind the Redis cache.
 */
import http from "k6/http";
import { check, sleep } from "k6";
import { Rate } from "k6/metrics";

const BASE_URL = __ENV.BASE_URL || "http://localhost:4000";
const failedChecks = new Rate("failed_checks");

export const options = {
  scenarios: {
    smoke: {
      executor: "constant-vus",
      vus: 1,
      duration: "20s",
      tags: { scenario: "smoke" },
    },
    load: {
      executor: "ramping-vus",
      startTime: "20s",
      startVUs: 0,
      stages: [
        { duration: "30s", target: 20 },
        { duration: "60s", target: 50 },
        { duration: "30s", target: 50 },
        { duration: "20s", target: 0 },
      ],
      tags: { scenario: "load" },
    },
  },
  thresholds: {
    http_req_failed: ["rate<0.01"],
    "http_req_duration{scenario:load}": ["p(95)<400", "p(99)<900"],
    failed_checks: ["rate<0.01"],
  },
};

export default function () {
  const list = http.get(`${BASE_URL}/api/products?limit=12`);
  const listOk = check(list, {
    "list responds 200": (response) => response.status === 200,
    "list returns items": (response) => Array.isArray(response.json("items")),
  });

  const items = list.status === 200 ? list.json("items") : [];
  let detailOk = true;
  if (items.length > 0) {
    const product = items[Math.floor(Math.random() * items.length)];
    const detail = http.get(`${BASE_URL}/api/products/${product.slug}`);
    detailOk = check(detail, {
      "detail responds 200": (response) => response.status === 200,
    });
  }

  const search = http.get(`${BASE_URL}/api/products?q=pro&sort=price_asc&limit=12`);
  const searchOk = check(search, {
    "search responds 200": (response) => response.status === 200,
  });

  failedChecks.add(!(listOk && detailOk && searchOk));
  sleep(1);
}

export function handleSummary(data) {
  const loadP95 = data.metrics["http_req_duration{scenario:load}"]?.values["p(95)"];
  const failureRate = data.metrics.http_req_failed?.values.rate ?? 0;
  return {
    "loadtest/summary.json": JSON.stringify(data, null, 2),
    stdout: `p95(load)=${loadP95 ? loadP95.toFixed(1) : "n/a"}ms failed_rate=${failureRate.toFixed(4)}\n`,
  };
}
