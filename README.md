
# CaterPro Server

Express.js and MongoDB backend API for CaterPro – Catering Service Management Platform.

## Project Purpose

The server provides authentication, authorization, catering package management, booking management, event tracking, online payment processing, AI assistance and dashboard analytics.

## Live API

https://caterpro-server-erra.onrender.com

## Technology Stack

- Node.js
- Express.js
- MongoDB
- BetterAuth
- JOSE
- Zod
- SSLCommerz
- Gemini API
- CORS
- dotenv

## Key Features

- BetterAuth with MongoDB adapter.
- Email/password authentication.
- Google authentication.
- JWT generation and verification.
- Role-based authorization.
- Catering package CRUD.
- Embedded menu item management.
- Server-side package search and filtering.
- Backend-calculated booking amounts.
- Customer booking management.
- Manager booking approval.
- Event status workflow.
- SSLCommerz payment integration.
- Server-side payment verification.
- Transaction management.
- Gemini-powered CaterPro Assistant.
- MongoDB aggregation analytics.
- Admin user and category management.

## Installation

```bash
npm install
```

Create a `.env` file using `.env.example`.

Configure the following:

- MongoDB connection.
- BetterAuth URL and secret.
- Frontend URL.
- Google OAuth credentials.
- SSLCommerz sandbox credentials.
- Gemini API key and model.

## Development

```bash
npm run dev
```

## Production

```bash
npm start
```

## Health Check

```text
GET /api/health
```

## API Routes

- `/api/auth`
- `/api/users`
- `/api/categories`
- `/api/packages`
- `/api/bookings`
- `/api/managers`
- `/api/payments`
- `/api/analytics`
- `/api/admin/catalog`
- `/api/admin/management`
- `/api/ai`


## Deployment

- Hosting: Render
- Database: MongoDB Atlas

## Environment Variables

- PORT
- NODE_ENV
- CLIENT_URL
- MONGODB_URI
- DB_NAME
- BETTER_AUTH_URL
- BETTER_AUTH_SECRET
- GOOGLE_CLIENT_ID
- GOOGLE_CLIENT_SECRET
- GEMINI_API_KEY
- SSL_STORE_ID
- SSL_STORE_PASSWORD
- SSL_IS_LIVE

## License

Developed as part of Assignment-10_CAT_0015.
