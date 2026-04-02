# 📘 Centralized Multi-Shop Ordering System — V1

A full-stack order management platform supporting multiple shops, customers, and an admin.

---

## 🚀 Quick Start

```bash
# Install dependencies (already done)
npm install

# Start the server
npm start
```

Then open: **http://localhost:3000**

---

## 🌐 Pages

| URL | Description |
|-----|-------------|
| `http://localhost:3000/` | Homepage |
| `http://localhost:3000/order.html` | Customer order form |
| `http://localhost:3000/track.html` | Track an order |
| `http://localhost:3000/shop.html` | Shop panel (accept/reject) |
| `http://localhost:3000/admin.html` | Admin dashboard |

---

## 📡 API Reference

### Orders

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/orders` | Place a new order |
| `GET` | `/api/orders` | List all orders (filterable) |
| `GET` | `/api/orders/:id` | Get order by ID |
| `PATCH` | `/api/orders/:id/shop-decision` | Shop accepts/rejects/modifies |
| `PATCH` | `/api/orders/:id/status` | Admin updates order status |
| `PATCH` | `/api/orders/:id/payment` | Update payment status |
| `POST` | `/api/orders/:id/feedback` | Customer submits feedback |

### Shops

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/shops` | List all shops |
| `GET` | `/api/shops/:id` | Get shop details |
| `GET` | `/api/shops/:id/catalogue` | Get product catalogue |

### Customers

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/customers` | List all customers |
| `GET` | `/api/customers/:phone` | Look up customer by phone |

### Logs & Metrics

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/logs` | Activity log (filterable by orderId) |
| `GET` | `/api/logs/metrics` | System metrics & KPIs |

---

## 📦 Order Status Lifecycle

```
pending → accepted → preparing → ready → completed
pending → rejected
pending/accepted → cancelled
```

---

## 📊 Data Schema

### Order
```json
{
  "orderId": "ORD-123456",
  "customerName": "Jane Doe",
  "phone": "+1-555-0100",
  "shopId": "SHOP-001",
  "items": [{ "productId": "P001", "name": "Jollof Rice", "price": 1500, "qty": 2, "subtotal": 3000 }],
  "deliveryType": "pickup | delivery",
  "orderStatus": "pending | accepted | preparing | ready | completed | rejected | cancelled",
  "paymentStatus": "unpaid | paid | failed | refunded",
  "fulfillmentStatus": "pending | fulfilled | cancelled"
}
```

---

## 🏗️ Project Structure

```
SYS-BACKEND/
├── server.js              # Main entry point
├── .env                   # Environment config
├── package.json
├── src/
│   ├── config/
│   │   └── index.js       # Config loader
│   ├── db/
│   │   └── store.js       # In-memory data store + seed data
│   └── routes/
│       ├── orders.js      # Order API
│       ├── shops.js       # Shops API
│       ├── customers.js   # Customers API
│       └── logs.js        # Logs & Metrics API
└── public/
    ├── index.html         # Homepage
    ├── order.html         # Customer ordering form
    ├── track.html         # Order tracking
    ├── shop.html          # Shop panel
    └── admin.html         # Admin dashboard
```

---

## 🔒 Business Rules

- Every order has a unique `ORD-XXXXXX` ID  
- Orders must be accepted before processing  
- Payment recorded only after order is ready  
- Orders can be cancelled before preparation  
- Duplicate orders (same phone + shop + items within 5 min) are blocked  
- All status transitions are enforced server-side  

---

## 📈 V2 Roadmap (Excluded from V1)

- Real-time inventory tracking  
- POS integration  
- Advanced delivery logistics  
- Full automation  
- Persistent database (PostgreSQL/SQLite)  
- WhatsApp notification integration  
