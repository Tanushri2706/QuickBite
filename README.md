# QuickBite — Food Delivery REST API

Vanilla HTML/CSS/JS frontend connected to a Node.js + Express + MongoDB backend.

## Project structure

```
QuickBite/
├── indev.html          # existing frontend page
├── style.css           # existing styles
├── script.js           # frontend (now calls the API)
└── backend/
    ├── server.js
    ├── seed.js
    ├── .env
    ├── config/db.js
    ├── models/
    ├── controllers/
    ├── routes/
    └── middleware/errorHandler.js
```

## Setup

1. Install [Node.js](https://nodejs.org/) and [MongoDB](https://www.mongodb.com/try/download/community) (or use MongoDB Atlas).
2. Start MongoDB locally, or put an Atlas URI in `backend/.env`.
3. Install and seed:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` if needed, then set:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/quickbite
JWT_SECRET=change_this_to_a_long_random_string
CORS_ORIGIN=http://localhost:5500,http://127.0.0.1:5500,http://localhost:5000,http://127.0.0.1:5000
```

Restaurants, menu, cart, and orders need a Bearer token. The home page hides food, prices, and restaurants until you sign in.

```bash
npm run seed
npm run dev
```

Open **http://localhost:5000** — the existing UI is served from the API server.

Production-style start (no auto-restart):

```bash
npm start
```

## MongoDB options

**Local:** install MongoDB Community, start the service, keep `MONGO_URI=mongodb://127.0.0.1:27017/quickbite`.

**Atlas:** create a free cluster, allow your IP, create a database user, then:

```
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/quickbite
```

Never commit real credentials. `.env` is gitignored.

---

## API list

Base URL: `http://localhost:5000`

Health: `GET /api/health`

### Auth (email only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Create unique user |
| POST | `/api/auth/signin` | Verify email + password |
| GET | `/api/auth/me` | Current user (token required) |

```json
{ "name": "Tanush", "email": "tanush@example.com", "password": "secret12" }
```

```json
{ "email": "tanush@example.com", "password": "secret12" }
```

Header: `Authorization: Bearer <token>`

### Orders

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Place order from the signed-in user's cart |
| GET | `/api/orders/user/:userId` | Order history |
| GET | `/api/orders/user/:userId/current` | Active order |
| GET | `/api/orders/:id` | One order |

```json
{ "address": "221B Spice Street, New Delhi" }
```

Server calculates totals. First order: ₹50 off. Subtotal ₹499+: free delivery.

### Restaurant

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/restaurants` | Create restaurant |
| GET | `/api/restaurants` | List restaurants |
| GET | `/api/restaurants/:id` | Get one restaurant |
| PUT | `/api/restaurants/:id` | Update restaurant |
| DELETE | `/api/restaurants/:id` | Delete restaurant |

### Menu

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/menu` | Create menu item |
| GET | `/api/menu` | List / filter menu items |
| GET | `/api/menu/:id` | Get one menu item |
| PUT | `/api/menu/:id` | Update menu item |
| DELETE | `/api/menu/:id` | Delete menu item |
| GET | `/api/menu/restaurant/:restaurantId` | Menu for one restaurant |

### Filtering (backend MongoDB queries)

```
GET /api/menu?foodType=veg
GET /api/menu?foodType=non-veg
GET /api/menu?cuisine=Indian
GET /api/menu?category=Pizza
GET /api/menu?minPrice=100&maxPrice=500
GET /api/menu?foodType=veg&cuisine=Indian&minPrice=100&maxPrice=500
GET /api/menu?search=dosa
GET /api/menu?restaurantId=<mongoId>
```

### Cart

Cart totals (item subtotals, delivery fee ₹40, grand total) are calculated **on the server**. Do not send a total from the client.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cart/:userId` | Get cart (creates empty cart if needed) |
| POST | `/api/cart/:userId` | Add item (increases qty if already in cart) |
| PUT | `/api/cart/:userId/:itemId` | Update quantity / increase / decrease |
| DELETE | `/api/cart/:userId/:itemId` | Remove one item |
| DELETE | `/api/cart/:userId` | Clear cart |

`:itemId` can be the cart line `_id` or the `menuItemId`.

---

## Example request bodies (Postman)

### POST `/api/restaurants`

```json
{
  "name": "Spice Route",
  "image": "https://example.com/spice.jpg",
  "description": "North Indian classics",
  "cuisine": "Indian",
  "rating": 4.6,
  "deliveryTime": "30-35 min",
  "address": "Khan Market, New Delhi",
  "isOpen": true,
  "startingPrice": 150
}
```

### PUT `/api/restaurants/:id`

```json
{
  "rating": 4.8,
  "isOpen": false
}
```

### POST `/api/menu`

```json
{
  "restaurantId": "PASTE_RESTAURANT_ID",
  "name": "Margherita Pizza",
  "image": "https://example.com/pizza.jpg",
  "description": "Wood-fired pizza with mozzarella and basil",
  "price": 350,
  "category": "Pizza",
  "cuisine": "Italian",
  "foodType": "veg",
  "rating": 4.7,
  "isAvailable": true,
  "prepTime": "22 min",
  "ingredients": ["Pizza Dough", "Mozzarella", "Tomato", "Basil"]
}
```

### PUT `/api/menu/:id`

```json
{
  "price": 370,
  "isAvailable": true
}
```

### POST `/api/cart/:userId`

Example URL: `POST http://localhost:5000/api/cart/guest-user-1`

```json
{
  "menuItemId": "PASTE_MENU_ITEM_ID",
  "quantity": 2
}
```

### PUT `/api/cart/:userId/:itemId`

Set quantity:

```json
{
  "quantity": 3
}
```

Increase / decrease:

```json
{
  "action": "increase"
}
```

```json
{
  "action": "decrease"
}
```

Quantity `0` removes the item.

---

## Example responses

Success:

```json
{
  "success": true,
  "data": []
}
```

Created:

```json
{
  "success": true,
  "data": { "_id": "...", "name": "Spice Route" }
}
```

Error:

```json
{
  "success": false,
  "message": "Restaurant not found"
}
```

HTTP codes: `200` success, `201` created, `400` bad request / invalid id / invalid quantity, `404` not found / unknown route, `500` server error.

---

## Postman tips

1. Create a collection **QuickBite**.
2. Set collection variable `baseUrl` = `http://localhost:5000`.
3. `GET {{baseUrl}}/api/restaurants` — copy an `_id`.
4. `GET {{baseUrl}}/api/menu?foodType=veg` — copy a menu `_id`.
5. `POST {{baseUrl}}/api/cart/demo-user` with that `menuItemId`.
6. `GET {{baseUrl}}/api/cart/demo-user` — check `subtotal`, `deliveryFee`, and `total`.

Example: Pizza ₹250 × 2 = ₹500, Burger ₹120 × 1 = ₹120, items subtotal ₹620, delivery ₹40, total ₹660.
