# KodNest Banking Application

Full-stack banking app for learning: **HTML, CSS, Vanilla JS (Fetch)** on the frontend; **Node.js, Express, MongoDB (local via MongoDB Compass)** on the backend. Includes signup, login, token-based balance check (60s validity), send money, and **transaction history** stored in MongoDB.

---

## MongoDB setup (MongoDB Compass)

1. **Start MongoDB** locally (`mongodb://localhost:27017`).
2. **Open MongoDB Compass** → Connect to `mongodb://localhost:27017`.
3. **Create database**: Database name `kodnest_banking_db`.
4. **Create collections** (Create Collection):
   - `bank_users`
   - `balance_tokens`
   - `transactions` (for transaction history)

### Why `balance_tokens` sometimes looks empty

- A token is created when the user clicks **Check Balance** (stored in `balance_tokens` with `expiresAt` = now + 60 seconds).
- Tokens are **not** deleted when used; MongoDB’s **TTL index** on `expiresAt` removes them automatically after 60 seconds.
- To see documents in Compass: click **Check Balance** once, then open the `balance_tokens` collection within **60 seconds**. You should see one (or more) documents until TTL deletes them.

---

## Database schema

### `bank_users`

- `_id`, `cid` (unique), `cname`, `cpwd` (bcrypt hash), `email`, `balance`.

### `balance_tokens`

- `_id`, `token`, `cid`, `tokenDetails`, `createdAt`, `expiresAt`.
- TTL index on `expiresAt` (expireAfterSeconds: 0) so documents disappear ~60s after creation.

### `transactions` (transaction history)

- `_id`, `fromCid`, `toCid`, `amount`, `createdAt`.
- Every successful **Send Money** creates one document here. Visible in MongoDB Compass.

---

## Token validation flow (balance check)

1. User clicks **Check Balance** → frontend calls `POST /api/generate-token`.
2. Backend creates a document in `balance_tokens` (token, cid, expiresAt = now + 60s).
3. Frontend calls `POST /api/validate-token` with that token.
4. Backend checks token exists, belongs to user, and is not expired; returns balance. Token is **not** deleted so it stays visible in Compass until TTL removes it.
5. Frontend shows balance only after successful validation.

---

## API endpoints

- **POST /api/signup** – register (bcrypt, default balance).
- **POST /api/login** – login (session).
- **GET /api/me** – current user.
- **POST /api/logout** – logout.
- **POST /api/generate-token** – create balance-check token (60s).
- **POST /api/validate-token** – validate token, return balance.
- **POST /api/send-money** – transfer; stores a record in `transactions`.
- **GET /api/transactions** – list transaction history for logged-in user (sent + received).

---

## Run locally

1. From project root: `cd kodnest-banking-app`
2. `npm install`
3. Ensure MongoDB is running.
4. `npm start` → server at `http://localhost:3000`
5. Open `http://localhost:3000/signup.html`, then login and dashboard. Use **Transaction History** on the dashboard to load and view transfers from the `transactions` collection.

---

## If `balance_tokens` or `transactions` don’t update in Compass

- The app **must** connect to the database by name. In `backend/db.js` the URI is:
  - **`mongodb://localhost:27017/kodnest_banking_db`** (database name in the URL).
- In Compass, open the **`kodnest_banking_db`** database (not `test`). All app data is written there.
- Restart the server after any change to `db.js`. On startup you should see:  
  `MongoDB connected to database: kodnest_banking_db`  
  and  
  `Server running on http://localhost:3000 (DB: kodnest_banking_db)`.
- After **Check Balance**, refresh the `balance_tokens` collection in Compass (documents disappear after 60 seconds due to TTL).
- After **Send Money**, refresh the `transactions` collection in Compass.
