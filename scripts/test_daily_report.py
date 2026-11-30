import unittest

from daily_report import summarize


class SummarizeTest(unittest.TestCase):
    def test_counts_units_and_skips_cancelled(self):
        orders = [
            {"product": "layer_feed", "quantity": 3, "fulfillment": "delivery", "status": "new"},
            {"product": "layer_feed", "quantity": 2, "fulfillment": "pickup", "status": "done"},
            {"product": "hay_bale", "quantity": 10, "fulfillment": "pickup", "status": "cancelled"},
        ]
        report = summarize(orders, "2026-12-01")
        self.assertIn("Orders for 2026-12-01: 2 (1 delivery, 1 pickup)", report)
        self.assertIn("Layer feed (50 lb): 5", report)
        self.assertNotIn("Hay bale", report)
        self.assertIn("Cancelled: 1", report)

    def test_no_orders(self):
        self.assertEqual(summarize([], "2026-12-01"), "Orders for 2026-12-01: 0 (0 delivery, 0 pickup)")


if __name__ == "__main__":
    unittest.main()
