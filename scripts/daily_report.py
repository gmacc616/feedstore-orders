"""Daily order report.

Reads yesterday's orders from Supabase and prints a summary. Run by
.github/workflows/daily-report.yml every morning; exits non-zero on failure so
the workflow run turns red and GitHub emails the repo owner.

Needs two environment variables (never committed):
  SUPABASE_URL               e.g. https://xyzcompany.supabase.co
  SUPABASE_SERVICE_ROLE_KEY  server-only key; bypasses Row Level Security
"""

import json
import os
import sys
import urllib.request
from collections import Counter
from datetime import datetime, timedelta, timezone

PRODUCTS = {
    "layer_feed": "Layer feed (50 lb)",
    "starter_feed": "Starter feed (50 lb)",
    "hay_bale": "Hay bale",
    "mineral_block": "Mineral block",
}


def fetch_orders(url: str, key: str, start: datetime, end: datetime) -> list[dict]:
    query = (
        f"{url}/rest/v1/orders?select=product,quantity,fulfillment,status"
        f"&created_at=gte.{start.isoformat()}&created_at=lt.{end.isoformat()}"
    ).replace("+00:00", "Z")
    req = urllib.request.Request(query, headers={"apikey": key, "Authorization": f"Bearer {key}"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.load(resp)


def summarize(orders: list[dict], day: str) -> str:
    live = [o for o in orders if o["status"] != "cancelled"]
    units = Counter()
    for o in live:
        units[o["product"]] += o["quantity"]
    deliveries = sum(1 for o in live if o["fulfillment"] == "delivery")

    lines = [f"Orders for {day}: {len(live)} ({deliveries} delivery, {len(live) - deliveries} pickup)"]
    for product, qty in units.most_common():
        lines.append(f"  {PRODUCTS.get(product, product)}: {qty}")
    cancelled = len(orders) - len(live)
    if cancelled:
        lines.append(f"  Cancelled: {cancelled}")
    return "\n".join(lines)


def main() -> int:
    url = os.environ.get("SUPABASE_URL")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if not url or not key:
        print("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set", file=sys.stderr)
        return 1

    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    yesterday = today - timedelta(days=1)
    orders = fetch_orders(url.rstrip("/"), key, yesterday, today)
    report = summarize(orders, yesterday.date().isoformat())
    print(report)

    summary_file = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary_file:
        with open(summary_file, "a", encoding="utf-8") as f:
            f.write("```\n" + report + "\n```\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
