# Doc 6 — Scalability & Future Enhancements

## 6.1 Current State (V1)

| Component | V1 Implementation |
|-----------|------------------|
| Data Store | In-memory (resets on restart) |
| Notifications | Templates generated; sent manually via WhatsApp |
| Verification | Manual webhook submission |
| Dashboard | Static HTML / REST API |
| Authentication | None (internal use only) |
| Deployment | Local Node.js server |

---

## 6.2 V2 Roadmap

### 🗄️ Persistent Database
- Migrate from in-memory store to **PostgreSQL** or **SQLite** using Prisma ORM
- Orders, customers, shops, logs all persisted across restarts
- Enables historical analytics and reporting

### ⚡ Real-Time Order Status
- WebSocket (Socket.IO) or Server-Sent Events (SSE)
- Website shows live order status without refresh
- Customer sees "Preparing…" spinner update in real time

### 🤖 Automatic Notifications
- Integrate **WhatsApp Business API** (Twilio / Meta)
- Notifications auto-sent on every status change
- Mismatch alerts sent to admin phone/email

### 📦 Multi-Shop Coordination
- Multiple shops can share a single order (split-order support)
- Dynamic routing based on product availability
- Shop performance scoring (response time, completion rate)

### 📊 Analytics Dashboard
- Revenue by shop, day, product category
- Order trend charts (orders/week, peak hours)
- Customer lifetime value
- Shop response times and rejection rates

### 💳 Payment Gateway Integration
- **Paystack / Flutterwave** (Africa-first)
- **Stripe** (international)
- Auto-confirm payment on webhook from gateway
- paymentStatus updated without manual admin action

### 🚚 Delivery Logistics
- Integrate with delivery apps (Glovo, Bolt Food API)
- Real-time rider tracking
- Automatic fulfillment status updates

### 🔐 Authentication & Roles
- Admin login with JWT
- Shop-specific accounts (see only their own orders)
- Customer accounts (order history, saved addresses)

### 🌐 API Expansion
- Public-facing API for third-party integrations
- API key management
- Rate limiting and abuse protection

---

## 6.3 Migration Path

```
V1 (Now)   → In-memory store + static HTML
V1.1       → Webhook verification + notification templates
V2         → PostgreSQL + WhatsApp API + real-time + payments
V3         → Multi-tenant + analytics + delivery + public API
```

---

## 6.4 Priority Order for V2

1. ✅ Add persistent database (SQLite first, Postgres for production)
2. ✅ WhatsApp API integration for automatic notifications
3. ✅ Payment gateway (Paystack)
4. ✅ Admin authentication (JWT)
5. ✅ Real-time status via Socket.IO
6. ✅ Analytics dashboard
