# MERN Auth Module

A production-ready JWT authentication module with MVC architecture, bcrypt password hashing, role-based access control, and secure cookie handling.

---

## Project Structure

```
auth-module/
├── config/
│   └── db.js                  # MongoDB connection with graceful shutdown
├── controllers/
│   └── authController.js      # Business logic: register, login, logout, getMe, updatePassword
├── middleware/
│   ├── authMiddleware.js      # JWT protect + restrictTo (RBAC)
│   └── errorHandler.js        # Global error handler
├── models/
│   └── User.js                # Mongoose schema with pre-save hash hook
├── routes/
│   └── authRoutes.js          # Express router: public + protected routes
├── utils/
│   ├── AppError.js            # Custom operational error class
│   └── jwtHelper.js           # Token sign, verify, and cookie response
├── app.js                     # Express app setup (middleware, routes)
├── server.js                  # Entry point with graceful shutdown
├── .env.example               # Environment variable template
└── package.json
```

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Create environment file
cp .env.example .env
# Fill in your MongoDB URI and a strong JWT_SECRET

# 3. Run in development
npm run dev

# 4. Run in production
npm start
```

---

## API Endpoints

### Auth Routes — `/api/auth`

| Method | Endpoint            | Access    | Description                    |
|--------|---------------------|-----------|--------------------------------|
| POST   | `/register`         | Public    | Register a new user            |
| POST   | `/login`            | Public    | Login and receive JWT          |
| POST   | `/logout`           | Public    | Clear auth cookie              |
| GET    | `/me`               | Protected | Get current user profile       |
| PATCH  | `/update-password`  | Protected | Change password                |

---

## Request / Response Examples

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Alice Smith",
  "email": "alice@example.com",
  "password": "securePass123"
}
```
**Response 201:**
```json
{
  "success": true,
  "token": "<jwt>",
  "data": {
    "user": { "_id": "...", "name": "Alice Smith", "email": "alice@example.com", "role": "user" }
  }
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "securePass123"
}
```

### Get Current User (Protected)
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Update Password (Protected)
```http
PATCH /api/auth/update-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "securePass123",
  "newPassword": "newSecurePass456"
}
```

---

## Security Features

| Feature                      | Implementation                                      |
|------------------------------|-----------------------------------------------------|
| Password hashing             | `bcryptjs` with 12 salt rounds (pre-save hook)      |
| JWT signing                  | `jsonwebtoken` with env-based secret and expiry     |
| HTTP-only cookies            | Prevents XSS token theft                            |
| Secure cookie flag           | HTTPS-only in production                            |
| Rate limiting                | 20 requests / 15 min per IP on auth routes         |
| Helmet headers               | Sets secure HTTP response headers                   |
| CORS restriction             | Locked to CLIENT_URL env variable                   |
| Password change invalidation | `iat` check in protect middleware                   |
| Role-based access control    | `restrictTo("admin")` middleware factory            |
| User enumeration protection  | Single vague error on failed login                  |

---

## Extending the Module

**Add role-restricted routes in your own routers:**
```js
const { protect, restrictTo } = require("./middleware/authMiddleware");

router.delete("/users/:id", protect, restrictTo("admin"), deleteUser);
```

**Add a `users` resource controller for admin:**
```js
// controllers/userController.js
exports.getAllUsers = async (req, res) => { ... };
exports.deleteUser  = async (req, res) => { ... };
```