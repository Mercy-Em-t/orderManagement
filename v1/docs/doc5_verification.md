# Doc 5 — Data Verification & Redundancy

## 5.1 Why Dual Entry?

The hybrid system accepts orders from two sources:
1. **Primary** — Website checkout (`POST /api/orders`)
2. **Secondary** — API/Webhook (`POST /api/webhook/order`)

This redundancy ensures:
- No order is silently lost
- Data integrity is verified before processing
- Discrepancies are caught early and resolved

---

## 5.2 Verification Logic

**Engine:** `src/verification/engine.js`

Fields compared:

| Field | Importance |
|-------|-----------|
| `customerName` | Medium |
| `phone` | High |
| `shopId` | High |
| `deliveryType` | Medium |
| `location` | Medium |
| `items` (id + qty) | High |

**Comparison method:**
- String fields: lowercased, trimmed, exact match
- Items: normalized (sorted by productId), deep equality

**Results:**

| Result | Condition | Action |
|--------|-----------|--------|
| `MATCH` | All fields align | Proceed normally |
| `PARTIAL` | 1–2 fields differ | Admin review recommended |
| `MISMATCH` | 3+ fields differ | Flagged; admin must resolve |
| `NO_PRIMARY_FOUND` | No primary order matched | Secondary logged; admin review |
| `UNVERIFIED` | No webhook received yet | Order proceeds; remains unverified |

---

## 5.3 Triggering Verification

**Automatic (recommended):**
Include `primaryOrderId` in webhook payload → system verifies immediately on receipt.

**Manual (admin-triggered):**
```
POST /api/webhook/verify/:orderId
{ "secondaryEntryId": "uuid (optional)" }
```

---

## 5.4 Mismatch Resolution

1. Admin opens flagged order in dashboard
2. Reviews primary vs secondary entries side by side
3. Determines correct values
4. Updates order if needed
5. Marks as resolved — order proceeds

---

## 5.5 Audit Trail

Every order maintains a full activity log:

| Field | Description |
|-------|-------------|
| orderId | Which order |
| status | Action taken (e.g. `verification:MATCH`) |
| actor | Who triggered it (`system`, `admin`, `shop`, `webhook`) |
| notes | Optional context |
| timestamp | ISO 8601 |

**API:** `GET /api/logs?orderId=ORD-XXXXXX`

Ensures full accountability and traceability for every order event.

---

## 5.6 Redundancy Guarantee

- Both entries are stored independently in their respective stores
- Verification result is stored on the primary order object
- Status log is append-only — nothing is deleted
- Admin can re-run verification at any time
