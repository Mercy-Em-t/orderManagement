# Doc 3 — Communication & Notifications

## 3.1 Overview

All customer and shop notifications are sent via WhatsApp (or any messaging platform
integrated in V2). Templates are stored in `src/notifications/templates.js` and can
be previewed via the API.

**Preview endpoint:**
```
GET /api/notifications/preview/:orderId/:type?audience=customer
```

**List all templates:**
```
GET /api/notifications/templates
```

---

## 3.2 Customer Templates

### 1. `order_received`
**Trigger:** Order submitted successfully

> "Hi [Name], we received your order *ORD-XXXXXX* from *[Shop]*. We're confirming it with the shop now. You'll hear from us shortly! 🛒"

---

### 2. `order_accepted`
**Trigger:** Shop accepts order

> "✅ Great news! Order *ORD-XXXXXX* has been accepted by *[Shop]* and is now being prepared. We'll notify you when it's ready."

---

### 3. `order_rejected`
**Trigger:** Shop rejects order

> "❌ Order *ORD-XXXXXX* was rejected by *[Shop]*. Reason: [reason]. Please contact us to modify or place a new order."

---

### 4. `order_modified`
**Trigger:** Shop modifies order

> "⚠️ Order *ORD-XXXXXX* has been modified by *[Shop]*. Reason: [reason]. Please confirm the changes with us."

---

### 5. `order_preparing`
**Trigger:** Order status changes to PREPARING

> "🍳 Your order *ORD-XXXXXX* is now being prepared by *[Shop]*. We'll let you know when it's ready!"

---

### 6. `order_ready`
**Trigger:** Order status changes to READY

> "📦 Your order *ORD-XXXXXX* is READY! Please proceed with payment.
> 💳 Payment Details: [details]
> 📍 Come pick it up / 🚚 Your delivery is being arranged."

---

### 7. `payment_confirmed`
**Trigger:** paymentStatus updated to PAID

> "✅ Payment confirmed for order *ORD-XXXXXX*! Your order will be delivered to you shortly. Thank you! 🙏"

---

### 8. `order_completed`
**Trigger:** Order marked COMPLETED

> "🎉 Order *ORD-XXXXXX* has been completed! Please rate your experience (1–5) by replying with your rating. ⭐"

---

### 9. `order_cancelled`
**Trigger:** Order cancelled

> "🗑️ Order *ORD-XXXXXX* has been cancelled. Visit our website anytime to place a new order."

---

## 3.3 Shop Templates

### 1. `new_order`
**Trigger:** New order routed to shop

> "🛒 NEW ORDER — ORD-XXXXXX
> 👤 Customer: [Name] ([phone])
> 📦 Delivery: [type] → [location]
> Items:
> • [Item] × [qty] = ₦[subtotal]
> Total: ₦[total]
> 📝 Notes: [notes]
> Reply: ACCEPT / REJECT / MODIFY"

---

### 2. `reminder`
**Trigger:** Shop has not responded within expected timeframe

> "⏰ Reminder: Order *ORD-XXXXXX* from [Customer] is still awaiting your response. Please update the order status."

---

## 3.4 Sending (V2 Integration)

In V2, templates will be sent automatically via:
- **WhatsApp Business API** (primary channel)
- **Email** (secondary / admin alerts)
- **SMS** (fallback)

Currently (V1), messages are generated server-side and sent manually by admin via WhatsApp.
