# Doc 1 — Website Integration & API/Webhook Specification

## 1.1 Purpose
Define how the external website connects to the operations system and ensures data
consistency through dual-entry verification.

## 1.2 Entry Points

| Source | Type | Route |
|--------|------|-------|
| Website Checkout | Primary | `POST /api/orders` |
| API / Webhook | Secondary | `POST /api/webhook/order` |
| WhatsApp Catalogue | Redirect | → Website |
| Social Media | Traffic | → Website Landing → Checkout |

## 1.3 Data Schema (Payload)

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `order_id` | string | system-generated | `ORD-XXXXXX` |
| `timestamp` | datetime | auto | ISO 8601 |
| `customerName` | string | ✅ | Full name |
| `phone` | string | ✅ | Include country code |
| `shopId` | string | ✅ | Must match shop list |
| `items` | array | ✅ | `[{ productId, name, price, qty, subtotal }]` |
| `deliveryType` | string | ✅ | `pickup` or `delivery` |
| `location` | string | conditional | Required if `deliveryType = delivery` |
| `notes` | string | ❌ | Optional |
| `primaryOrderId` | string | webhook only | Links webhook to primary order |

## 1.4 Workflow

```
1. Customer completes checkout → POST /api/orders → System generates Order ID
2. Website sends webhook payload → POST /api/webhook/order (with primaryOrderId)
3. Verification engine compares both entries field-by-field
4. If MATCH → proceed normally
5. If MISMATCH/PARTIAL → flagged in admin dashboard for manual review
6. System triggers notifications to shop + customer
```

## 1.5 Verification Rules

- **Compared fields**: customerName, phone, shopId, items (id + qty), deliveryType, location
- **Results**:
  - `MATCH` — all fields align → proceed
  - `PARTIAL` — 1–2 fields differ → admin review recommended
  - `MISMATCH` — 3+ fields differ → blocked, admin must resolve
- Mismatches are highlighted in the admin dashboard
- Resolution required before order progresses beyond PENDING

## 1.6 Webhook Request Example

```json
POST /api/webhook/order
{
  "primaryOrderId": "ORD-123456",
  "customerName": "Jane Doe",
  "phone": "+1-555-0100",
  "shopId": "SHOP-001",
  "items": [{ "productId": "P001", "name": "Jollof Rice", "qty": 2 }],
  "deliveryType": "pickup"
}
```

## 1.7 Webhook Response

```json
{
  "message": "Webhook entry received",
  "entryId": "uuid",
  "verificationResult": {
    "result": "MATCH",
    "mismatches": [],
    "checkedAt": "2026-04-02T10:00:00.000Z"
  }
}
```
