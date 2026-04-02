# Doc 2 — Order Management & Status Lifecycle

## 2.1 Order Status Definitions

| Status | Trigger | Notes |
|--------|---------|-------|
| `PENDING` | Order received | Awaiting shop confirmation |
| `ACCEPTED` | Shop accepts | Moves to preparation phase |
| `REJECTED` | Shop rejects | Customer notified; optional modification |
| `PREPARING` | Shop begins work | Customer notified |
| `READY` | Order ready | Customer notified to pay |
| `COMPLETED` | Fulfillment done | Customer feedback requested |
| `CANCELLED` | Customer cancels | Only allowed before PREPARING |

## 2.2 Status Transition Rules (Enforced Server-Side)

```
PENDING   → ACCEPTED, REJECTED, CANCELLED
ACCEPTED  → PREPARING, CANCELLED
PREPARING → READY
READY     → COMPLETED
REJECTED  → (terminal)
CANCELLED → (terminal)
COMPLETED → (terminal)
```

Any transition not in the above map is rejected with HTTP 400.

## 2.3 Payment Status

| Status | Trigger |
|--------|---------|
| `unpaid` | Initial order placement |
| `paid` | Customer payment confirmed |
| `failed` | Payment attempt failed |
| `refunded` | Admin issued refund |

> Payment is typically confirmed only after order status reaches READY.

## 2.4 Fulfillment Status

| Status | Trigger |
|--------|---------|
| `NOT STARTED` | Order accepted; no fulfillment begun |
| `IN PROGRESS` | Pickup or delivery started |
| `DONE` | Completed successfully |

Fulfillment status auto-updates:
- `COMPLETED` order → fulfillmentStatus = `fulfilled`
- `CANCELLED` order → fulfillmentStatus = `cancelled`

## 2.5 Shop Interaction

1. Shop receives structured order message (via WhatsApp or dashboard)
2. Shop actions via `PATCH /api/orders/:id/shop-decision`:
   - **accepted** → order proceeds to PREPARING
   - **rejected** → customer notified, order closed
   - **modified** → items updated, treated as accepted with changes
3. Shop progresses status via `PATCH /api/orders/:id/status`
4. Optional notes field for special instructions

## 2.6 Edge Cases

| Scenario | Handling |
|----------|----------|
| Out of stock | Shop rejects or modifies order |
| Customer cancels | Allowed only before PREPARING |
| Payment delay | Admin may set paymentStatus to `failed`; order expires |
| Shop delay | Admin sends reminder notification |
| Duplicate order | Blocked if identical order placed within 5 minutes |
| Mismatch (webhook) | Flagged for admin review before processing |
