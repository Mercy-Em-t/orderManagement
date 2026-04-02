# Doc 4 — Admin Dashboard Specification

## 4.1 Overview

The Admin Dashboard (`/admin.html`) is the central control panel for the system.
It provides full visibility into orders, customers, shops, verification status,
and system metrics.

---

## 4.2 Dashboard Sections

### 📊 Overview (Home)
| Widget | Description |
|--------|-------------|
| Total Orders | Count of all orders in system |
| Completed Orders | Orders with status = COMPLETED |
| Completion Rate | completed / total × 100 |
| Paid Orders | Orders with paymentStatus = paid |
| Cancelled Orders | Count of cancelled orders |
| Average Rating | Mean of all customer feedback ratings |

Shows the **10 most recent orders** with status badges.

---

### 📦 Orders
Full table with all orders. Filterable by:
- Order Status (pending, accepted, preparing, ready, completed, rejected, cancelled)
- Payment Status (unpaid, paid, failed, refunded)
- Customer Phone (search)

Each row includes a **Manage** button to:
- Update order status (with actor + notes)
- Update payment status

**Verification badge** shows MATCH / MISMATCH / PARTIAL / UNVERIFIED per order.

---

### 👤 Customers
Table showing all registered customers with:
- Name, Phone, Registration date
- Total orders placed

---

### 🏪 Shops
Shows all shops with their full product catalogues:
- Shop name, category, contact
- Product list: name, price, availability

---

### 📋 Activity Log
Full audit trail of all status changes, filterable by Order ID.
Each entry shows: orderId, status, actor, notes, timestamp.

---

## 4.3 Verification Panel (Mismatches)

The admin dashboard highlights orders with `verificationStatus = MISMATCH` or `PARTIAL`:
- **Red border / flag** on order rows
- **Mismatch summary** showing which fields differ
- Admin can compare primary vs secondary entry
- Admin resolves mismatch → marks as reviewed → order proceeds

---

## 4.4 Admin Actions

| Action | How |
|--------|-----|
| Update order status | PATCH /api/orders/:id/status |
| Update payment | PATCH /api/orders/:id/payment |
| Review mismatches | GET /api/webhook/mismatches |
| View activity log | GET /api/logs |
| See system metrics | GET /api/logs/metrics |
| Preview notification | GET /api/notifications/preview/:id/:type |

---

## 4.5 Metrics Available

```
GET /api/logs/metrics
{
  "totalOrders": 50,
  "completedOrders": 38,
  "completionRate": "76.0%",
  "paidOrders": 35,
  "paymentCompletionRate": "70.0%",
  "cancelledOrders": 4,
  "rejectedOrders": 2,
  "averageCustomerRating": "4.25"
}
```
