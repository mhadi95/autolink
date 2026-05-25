# AutoLink – Vehicle Rental System

**CSC337 – Advanced Web Technologies | Spring 2026**
**Group Members:** Muhammad Hadi (FA23-BSE-065) | Muhammad Umer-bin-Zarrar (FA23-BSE-081)

---

## Project Overview

AutoLink is a full-stack vehicle rental marketplace in Pakistan. It connects **Dealers** (who manage vehicle listings) and **Customers** (who book vehicles). The backend is built with Node.js, Express, MongoDB (Mongoose), and JWT authentication, and the frontend is built with React.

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
| Frontend       | React + Vite                        |

---

## Project Structure

```
autolink/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env
│   └── package.json
└── frontend/
  ├── src/
  ├── index.html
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
cd backend
npm install

cd ../frontend
npm install
```

### 3. Configure environment variables
The `.env` files are included in both `backend/` and `frontend/` for testing. Update values if needed:
```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/autolink
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
```

### 4. Run the apps
```bash
# Backend (development)
cd backend
npm run dev

# Frontend (development)
cd ../frontend
npm run dev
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
