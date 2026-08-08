# SUBMISSION.md — Arogya Exit Assignment: Spam Call Reporting Platform

**Project:** Spam Call Reporting & Categorization Platform  
**Author:** Arogya Engineer  
**Stack:** PostgreSQL (Local DDL + Real-time Triggers), NestJS + TypeORM (TypeScript + Dynamic RBAC), Next.js (Dynamic Role View UI)

---

## 1. Database Schema & Index Rationale

- **Schema File Location:** [`database/schema.sql`](file:///Users/hrushikeshgangala/Documents/antigravity/wise-bose/database/schema.sql)
- **Seed File Location:** [`database/seed.sql`](file:///Users/hrushikeshgangala/Documents/antigravity/wise-bose/database/seed.sql)

### Table Separation Architecture
Following Module 1 principles, our schema enforces strict logical table separation to prevent unnecessary table bloat and lock contention:
1. `app.users`: A lightweight core authentication table holding credentials (`email`, `password_hash`, `role`) for fast login authentication.
2. `app.user_profiles`: A heavier metadata table linked 1-to-1 via foreign key `user_id REFERENCES app.users(id) ON DELETE CASCADE`, storing user names, phone numbers, avatars, and bios.
3. `app.spam_reports`: The raw event store capturing individual report submissions (`phone_number`, `category`, `notes`, `is_invalid`, `reporter_id`).
4. `app.number_stats`: Derived real-time aggregate table keyed by `phone_number` holding total reports, category breakdowns, distinct reporter counts, first/last seen timestamps, and calculated spam confidence scores.
5. `app.category_stats`: Derived real-time aggregate table keyed by `category` holding overall report totals and unique phone number counts.

### Index Justifications
High-throughput spam platforms rely on sub-millisecond lookups. We created five strategic indexes:
- `idx_spam_reports_phone` on `spam_reports(phone_number)`: Enables instant aggregation queries when calculating per-number stats and looking up caller history.
- `idx_spam_reports_category` on `spam_reports(category)`: Accelerates category rollup calculations and category dashboard queries.
- `idx_spam_reports_reporter` on `spam_reports(reporter_id)`: Enforces rapid RBAC filtering when a `reporter` role queries their personal submission history (`GET /api/reports`).
- `idx_spam_reports_invalid` on `spam_reports(is_invalid)`: Speeds up filtering active valid reports vs. moderator-invalidated reports.
- `idx_spam_reports_created` on `spam_reports(created_at DESC)`: Optimizes real-time feed sorting for analyst and moderator dashboards.

---

## 2. Trigger Function Mechanics & Rollup Maintenance

- **Trigger Function:** `app.spam_report_trigger_func()`
- **Trigger Binding:** `AFTER INSERT OR UPDATE OR DELETE ON app.spam_reports`

### How Triggers Maintain `number_stats` and `category_stats`
The database trigger eliminates server-side polling or manual rollup application logic. Whenever any write occurs on `app.spam_reports`:
1. **On INSERT:** The trigger immediately invokes `app.recalculate_number_stats(NEW.phone_number)` and `app.recalculate_category_stats(NEW.category)`. `number_stats` increments the count for that category, distinct reporters, and updates timestamps. `category_stats` updates category totals and distinct phone counts.
2. **On UPDATE (Moderator Reclassification / Invalidation):** When a moderator changes a report's category (e.g. from `robocall` to `phishing`) or sets `is_invalid = TRUE`, the trigger detects changes between `OLD` and `NEW` records. It recalculates stats for **both** the `OLD.category` (decrementing counts) and the `NEW.category` (incrementing counts). If `is_invalid` is set to `TRUE`, the report is excluded from valid rollups across both stats tables.
3. **On DELETE:** Recalculates stats for `OLD.phone_number` and `OLD.category`, removing the stats row if zero valid reports remain.

---

## 3. Four Role Hierarchy (RBAC) & Concrete Permission Matrix

Permissions are dynamically enforced on the backend via NestJS `@Roles(...)` decorators and `RolesGuard`, carrying the user's role in the JWT payload.

| Role | Concrete Permission Example (Action role below CANNOT perform) |
|---|---|
| **Reporter** | Can submit spam reports (`POST /api/reports`) and view their own submission history. *Cannot view other reporters' reports or access category dashboard.* |
| **Analyst** | Can view **all system-wide reports** across all reporters and view full `category_stats` dashboards (`GET /api/categories/stats`). *Cannot reclassify report categories or alter invalid flags.* |
| **Moderator** | Can **reclassify report categories or mark reports invalid** (`PATCH /api/reports/:id`). *Cannot modify user accounts or assign roles.* |
| **Admin** | Can **manage system users and upgrade/demote user roles** (`GET /api/admin/users`, `PATCH /api/admin/users/:id/role`). |

---

## 4. Spam Confidence Logic

Our derived `spam_confidence` score (a value between `0.00` and `1.00`) in `number_stats` uses a logarithmic volume scaling factor combined with a distinct reporter diversity ratio:

$$\text{spam\_confidence} = \min\left(1.00, \text{ROUND}\left( \frac{\log_{10}(\text{valid\_reports} + 1)}{2.0} \times \left(0.5 + 0.5 \times \frac{\text{distinct\_reporters}}{\text{valid\_reports}}\right), 2 \right)\right)$$

**Rationale:** A high report count coming from multiple independent reporters produces a confidence score near `1.00` (e.g., 10 reports from 8 unique reporters), whereas multiple reports submitted by a single reporter are scaled down to prevent single-user report inflation or malicious manipulation.

---

## 5. DBeaver Verification & ngrok + Postman Setup

### (a) DBeaver Live Stats Verification
1. Open **DBeaver** and connect to your local PostgreSQL database.
2. Open `app.number_stats` and `app.category_stats`.
3. In a SQL script window, execute a test insert:
   ```sql
   INSERT INTO app.spam_reports (reporter_id, phone_number, category, notes)
   VALUES ('11111111-1111-1111-1111-111111111111', '+18005559999', 'phishing', 'Test bank scam');
   ```
4. Refresh `app.number_stats` in DBeaver: observe a new row for `+18005559999` with `total_reports = 1`, `count_phishing = 1`, and `spam_confidence` computed live.
5. Reclassify the category in DBeaver:
   ```sql
   UPDATE app.spam_reports SET category = 'scam' WHERE phone_number = '+18005559999';
   ```
6. Refresh `app.category_stats` in DBeaver: observe `count_phishing` decremented and `count_scam` incremented automatically by the PostgreSQL trigger.

### (b) Exposing via ngrok & Testing with Postman
1. Start the NestJS backend on port `4000`:
   ```bash
   npm run start:backend
   ```
2. Start an ngrok HTTP tunnel:
   ```bash
   ngrok http 4000
   ```
3. Copy the public ngrok forwarding URL (e.g. `https://xyz.ngrok-free.app`).
4. In Postman:
   - Send `POST https://xyz.ngrok-free.app/api/auth/login` with body:
     ```json
     {
       "email": "analyst@arogya.com",
       "password": "password123"
     }
     ```
   - Copy the returned `accessToken`.
   - Send `GET https://xyz.ngrok-free.app/api/categories/stats` with Header `Authorization: Bearer <accessToken>`.
   - Confirm successful `200 OK` response returning real-time category aggregate rollups.

---

## 6. JWT Expiry Selection & Security Tradeoffs

- **Selected JWT Expiry:** `24h` (`expiresIn: '24h'`)
- **Security Tradeoff Rationale:** A 24-hour expiration strikes an optimal balance for operational analysts and moderators working full shifts without requiring frustrating mid-day re-authentications, while maintaining a bounded exposure window in the event an access token is intercepted compared to long-lived or non-expiring tokens.
