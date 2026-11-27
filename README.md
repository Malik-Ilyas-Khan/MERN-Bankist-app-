# Bankist MERN — Full-Stack Digital Banking Application

A full-stack MERN (MongoDB, Express.js, React, Node.js) banking application converted from a Vanilla HTML/CSS/JS prototype while preserving its original visual identity (amber/orange transfers, emerald/lime loans, rose/coral account closure, and circular lifebuoy branding).

## Features
- **Authentication & Account Security**: Email/password login, registration with auto-generated 12-digit unique account numbers, separate `bcrypt` hashing for passwords and 4–6 digit transaction PINs, `HttpOnly` JWT cookies, Helmet headers, CORS allowlisting, and rate limiting.
- **Atomic Money Transfers (`/transfer`)**: Recipient verification by registered full name (with duplicate-name disambiguation via 12-digit account number), PIN verification with brute-force lockout, idempotency protection, and ACID MongoDB multi-document transactions.
- **Loan Management (`/loan`)**: Configurable backend eligibility rules, `PENDING -> APPROVED/DISBURSED -> REPAID` lifecycle, loan summary analytics, and 1-click loan repayment.
- **Safe Account Closure (`/close-account`)**: Pre-closure validation ensuring `$0.00` balance, zero pending transactions, and zero active loans; soft-closes the account (`CLOSED`) while preserving financial audit records.
- **Administrator Control Panel (`/admin`)**: Role-protected dashboard to review/disburse/reject loans, inspect registered users, audit closed accounts, and monitor system transactions.

---

## Local Installation & Running

### Prerequisites
- Node.js `v20+`
- MongoDB Atlas URI or local MongoDB Replica Set (`mongod --replSet rs0`) for atomic transactions

### 1. Backend Setup
```bash
cd server
cp .env.example .env
# Update MONGO_URI and JWT_SECRET inside server/.env
npm install
npm run dev