# AutoLink – Vehicle Rental System API

**CSC337 – Advanced Web Technologies | Spring 2026**
**Group Members:** Muhammad Hadi (FA23-BSE-065) | Muhammad Umer-bin-Zarrar (FA23-BSE-081)

---

## Project Overview

AutoLink is a RESTful API backend for a vehicle rental marketplace in Pakistan. It connects **Dealers** (who manage vehicle listings) and **Customers** (who book vehicles). Built with Node.js, Express, MongoDB (Mongoose), and JWT authentication.

---

## Tech Stack

| Layer          | Technology                          |
|----------------|-------------------------------------|
| Runtime        | Node.js                             |
| Framework      | Express.js                          |
| Database       | MongoDB Atlas (Mongoose ODM)        |
| Authentication | JWT (jsonwebtoken) + bcryptjs       |
| Validation     | express-validator                   |
| Security       | helmet, cors, express-rate-limit    |
| Logging        | morgan                              |

---

## Project Structure

```
autolink/
├── src/
│   ├── config/
│   │   └── db.js                    # MongoDB connection
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── vehicle.controller.js
│   │   ├── booking.controller.js
│   │   └── review.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js       # protect + authorize
│   │   ├── error.middleware.js      # globalErrorHandler + notFound
│   │   ├── rateLimiter.middleware.js
│   │   └── validate.middleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Vehicle.js
│   │   ├── Booking.js
│   │   └── Review.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── vehicle.routes.js
│   │   ├── booking.routes.js
│   │   └── review.routes.js
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── user.validator.js
│   │   ├── vehicle.validator.js
│   │   ├── booking.validator.js
│   │   └── review.validator.js
│   ├── utils/
│   │   ├── AppError.js
│   │   └── asyncHandler.js
│   ├── app.js
│   └── server.js
├── .env
├── .gitignore
└── package.json
```

---

## Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/autolink-api.git
cd autolink-api
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create a `.env` file in the root directory:
```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/autolink
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
```

### 4. Run the server
```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

---

## GitHub Setup (First Time)

```bash
git init
git add .
git commit -m "Initial commit: AutoLink API"
git branch -M main
git remote add origin https://github.com/<your-username>/autolink-api.git
git push -u origin main
```

---

## API Base URL

```
http://localhost:5000/api/v1
```

---

## Endpoints Summary

### Auth — `/api/v1/auth`
| Method | Endpoint          | Access  | Description          |
|--------|-------------------|---------|----------------------|
| POST   | `/register`       | Public  | Register new user    |
| POST   | `/login`          | Public  | Login & receive JWT  |

### Users — `/api/v1/users`
| Method | Endpoint                | Access        | Description             |
|--------|-------------------------|---------------|-------------------------|
| GET    | `/me`                   | Authenticated | Get own profile         |
| PUT    | `/me`                   | Authenticated | Update profile          |
| PATCH  | `/me/change-password`   | Authenticated | Change password         |

### Vehicles — `/api/v1/vehicles`
| Method | Endpoint    | Access       | Description                   |
|--------|-------------|--------------|-------------------------------|
| GET    | `/`         | Public       | List vehicles (with filters)  |
| POST   | `/`         | Dealer only  | Create vehicle listing        |
| GET    | `/:id`      | Public       | Get single vehicle            |
| PUT    | `/:id`      | Dealer owner | Update vehicle                |
| DELETE | `/:id`      | Dealer owner | Soft-delete vehicle           |

### Bookings — `/api/v1/bookings`
| Method | Endpoint          | Access           | Description              |
|--------|-------------------|------------------|--------------------------|
| POST   | `/`               | Customer only    | Create booking           |
| GET    | `/`               | Authenticated    | List bookings (role-aware)|
| GET    | `/:id`            | Involved parties | Get booking details      |
| PATCH  | `/:id/status`     | Dealer only      | Confirm/Reject/Complete  |
| PATCH  | `/:id/cancel`     | Customer only    | Cancel booking           |

### Reviews — `/api/v1/reviews`
| Method | Endpoint                  | Access        | Description              |
|--------|---------------------------|---------------|--------------------------|
| POST   | `/`                       | Customer only | Submit review            |
| GET    | `/vehicle/:vehicleId`     | Public        | Get vehicle reviews      |
| DELETE | `/:id`                    | Customer only | Delete review (24h limit)|

---

## Error Response Format

```json
{
  "success": false,
  "error_code": 404,
  "message": "Vehicle not found.",
  "timestamp": "2026-04-22T10:00:00.000Z"
}
```

---

## Key Design Decisions

- **Soft delete** on vehicles — listings are flagged `is_deleted: true` and excluded from all queries via a Mongoose query middleware hook.
- **Booking lifecycle** enforced via a static `isValidTransition()` method on the Booking model — invalid state transitions return `400`.
- **Auto-recalculate ratings** — Review model hooks (`post save`, `post findOneAndDelete`) automatically recompute `average_rating` and `total_reviews` on the Vehicle document.
- **Role-aware booking list** — `GET /bookings` returns the customer's own bookings or the dealer's vehicle bookings depending on the JWT role.
- **asyncHandler** utility wraps all controller functions to eliminate repetitive try/catch blocks.
