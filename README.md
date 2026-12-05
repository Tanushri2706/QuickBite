# QuickBite — Full-Stack Food Delivery Application

QuickBite is a full-stack food delivery web application that lets users explore restaurants, browse and filter food menus, manage their cart, and place orders online. It combines a responsive vanilla HTML/CSS/JS frontend with a Node.js, Express, and MongoDB REST API backend.

---

## Features

- **User Authentication:** Email/password signup and signin using `bcryptjs` password hashing and JWT (`Authorization: Bearer <token>`).
- **Restaurant & Menu Discovery:** Browse restaurants and filter menu items by food type (`veg` / `non-veg`), cuisine, category, price range, search query, or restaurant.
- **Server-Side Cart Management:** Add, update (`increase` / `decrease` or explicit `quantity`), remove, and clear cart items with totals (`subtotal`, ₹40 delivery fee, `total`) computed on the server.
- **Order Placement & Tracking:** Place orders from the signed-in user's cart with automatic first-order discount (`FIRST50` — ₹50 off on orders ≥ ₹50) and free delivery on subtotals ≥ ₹499, plus active order and order history endpoints.
- **Database Seeding:** Pre-built seed script (`backend/seed.js`) to populate sample restaurants and menu items.

---

## Tech Stack

- **Frontend:** HTML5, CSS3, Bootstrap 5, Bootstrap Icons, Vanilla JavaScript (`indev.html`, `style.css`, `script.js`)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose ODM
- **Auth & Security:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`

---

## Project Structure

```text
QuickBite/
├── indev.html                    # Main frontend UI
├── style.css                     # Custom styles
├── script.js                     # Frontend logic & API integration
├── mango-milkshake-recipe.jpg    # Asset image
├── .gitignore                    # Git ignore rules
├── README.md                     # Project documentation
└── backend/
    ├── server.js                 # Express app & server entry point
    ├── seed.js                   # Sample restaurant & menu seeder
    ├── package.json              # Backend dependencies & scripts
    ├── package-lock.json
    ├── .env.example              # Environment variable template
    ├── config/
    │   └── db.js                 # MongoDB connection helper
    ├── models/
    │   ├── User.js
    │   ├── Restaurant.js
    │   ├── MenuItem.js
    │   ├── Cart.js
    │   └── Order.js
    ├── controllers/
    │   ├── authController.js
    │   ├── restaurantController.js
    │   ├── menuController.js
    │   ├── cartController.js
    │   └── orderController.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── restaurantRoutes.js
    │   ├── menuRoutes.js
    │   ├── cartRoutes.js
    │   └── orderRoutes.js
    └── middleware/
        ├── auth.js               # JWT protect middleware
        └── errorHandler.js       # Global 404 & error handlers
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB Community](https://www.mongodb.com/try/download/community) running locally, or a [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/Tanushri2706/QuickBite.git
cd QuickBite/backend
npm install
```

### 2. Configure Environment Variables

Copy `backend/.env.example` to `backend/.env` and update the values as needed:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/quickbite
JWT_SECRET=change_this_to_a_long_random_string
CORS_ORIGIN=http://localhost:5500,http://127.0.0.1:5500,http://localhost:5000,http://127.0.0.1:5000
```

> **Note:** Never commit `.env` with real credentials. It is excluded via `.gitignore`.

### 3. Seed Sample Data

```bash
npm run seed
```

### 4. Run the Application

Development mode (with `nodemon`):

```bash
npm run dev
```

Production mode:

```bash
npm start
```

Open **http://localhost:5000** in your browser — the Express server serves both the REST API and the frontend UI (`indev.html`).

---

## API Reference

Base URL: `http://localhost:5000`

### Health Check

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | Verify the API server is running |

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/signup` | Public | Register a new user (`name`, `email`, `password`) |
| `POST` | `/api/auth/signin` | Public | Sign in with `email` and `password` |
| `GET` | `/api/auth/me` | Bearer Token | Get the currently signed-in user |

### Restaurants

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/restaurants` | Public | List all restaurants |
| `GET` | `/api/restaurants/:id` | Public | Get a single restaurant by ID |
| `POST` | `/api/restaurants` | Bearer Token | Create a restaurant |
| `PUT` | `/api/restaurants/:id` | Bearer Token | Update a restaurant |
| `DELETE` | `/api/restaurants/:id` | Bearer Token | Delete a restaurant |

### Menu Items

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/menu` | Public | List or filter menu items |
| `GET` | `/api/menu/:id` | Public | Get a single menu item |
| `GET` | `/api/menu/restaurant/:restaurantId` | Public | Get menu items for a restaurant |
| `POST` | `/api/menu` | Bearer Token | Create a menu item |
| `PUT` | `/api/menu/:id` | Bearer Token | Update a menu item |
| `DELETE` | `/api/menu/:id` | Bearer Token | Delete a menu item |

**Supported Menu Query Filters:**

```text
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

All cart routes require `Authorization: Bearer <token>`. Totals (`subtotal`, `deliveryFee`, `total`) are calculated on the server.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/cart/:userId` | Get user cart (creates empty cart if missing) |
| `POST` | `/api/cart/:userId` | Add item (`menuItemId`, `quantity`) |
| `PUT` | `/api/cart/:userId/:itemId` | Set `quantity` or send `action`: `"increase"` / `"decrease"` |
| `DELETE` | `/api/cart/:userId/:itemId` | Remove a single item from cart |
| `DELETE` | `/api/cart/:userId` | Clear all items in cart |

### Orders

All order routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/orders` | Place an order from the signed-in user's cart (`{ "address": "..." }`) |
| `GET` | `/api/orders/user/:userId` | Get order history for a user |
| `GET` | `/api/orders/user/:userId/current` | Get active order (`placed`, `preparing`, `out-for-delivery`) |
| `GET` | `/api/orders/:id` | Get a single order by ID |
