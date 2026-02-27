# Blood Bank 

A Vite + React + TypeScript frontend for a blood bank management system. The app integrates with Supabase for authentication and the database, and uses Tailwind CSS for styling.

This repository contains the UI (React) and a Supabase SQL migration in `supabase/migrations` to create the database schema.


## Quick summary

- Framework: Vite + React + TypeScript
- Styling: Tailwind CSS + PostCSS
- Auth & DB: Supabase (`@supabase/supabase-js`)
- Purpose: Manage donors, hospitals, blood inventory, requests, and admin dashboards.

---

## 1. Project Overview

### 1.1 Purpose & Objectives

#### Purpose

The **Blood Bank Management System** is a comprehensive digital platform designed to streamline and optimize the operations of blood bank facilities. The system addresses critical challenges in blood donation management by creating a centralized hub that connects donors, hospitals, and administrative personnel. The primary purpose is to bridge the gap between blood donors and medical facilities in need, ensuring efficient blood supply chain management while promoting public health and saving lives.

#### Core Objectives

1. **Donor Engagement & Recruitment**
   - Facilitate easy registration and profile management for blood donors
   - Maintain comprehensive donor records including blood type, donation history, and availability status
   - Enable donors to track their donation contributions and receive recognition through achievement badges
   - Provide donors with emergency alert notifications to respond to urgent blood needs in their area

2. **Hospital Support & Efficiency**
   - Enable hospitals to efficiently request blood products based on their current needs
   - Provide real-time visibility into blood inventory availability across the blood bank network
   - Streamline the blood request approval process to reduce administrative overhead
   - Maintain transparent communication between hospitals and blood bank administrators

3. **Inventory Management & Control**
   - Maintain accurate, real-time blood inventory tracking across all blood types and storage locations
   - Implement critical level alerts to prevent blood shortages and wastage
   - Track expiration dates and optimize inventory rotation using FIFO (First-In-First-Out) principles
   - Generate reports on inventory usage patterns and trends

4. **Emergency Response Capability**
   - Create an emergency alert system to mobilize donors during critical blood shortage situations
   - Implement location-based notification delivery to reach nearby donors quickly
   - Establish a rapid response protocol for urgent blood requests (critical and life-saving scenarios)
   - Enable administrators to manage emergency situations with priority status tracking

5. **Data-Driven Decision Making**
   - Provide comprehensive analytics and reporting dashboards for administrators
   - Generate insights on donation patterns, blood type demand, and supply-demand gaps
   - Track key performance metrics (KPIs) such as donation frequency, request fulfillment rates, and inventory turnover
   - Support strategic planning through historical data analysis

6. **Quality Assurance & Compliance**
   - Maintain hospital verification status and license tracking
   - Document complete donation history with location and notes for traceability
   - Implement role-based access control (RBAC) to ensure data security and regulatory compliance
   - Ensure audit trails for all transactions and approvals

### 1.2 System Scope

#### In Scope

The Blood Bank Management System encompasses the following functional areas:

**A. User Management & Authentication**
- Secure registration and login for three user roles: Donors, Hospitals, and Administrators
- Profile management allowing users to update personal and organizational information
- Role-based access control (RBAC) with distinct features for each user type
- Session management and secure token-based authentication via Supabase

**B. Donor Management**
- Donor registration with blood type, location, and contact information
- Donor availability status tracking (available/unavailable for donation)
- Donation history tracking with dates, units donated, and locations
- Donor performance metrics: total donations count, last donation date
- Achievement badge system to gamify and recognize donor contributions
- Donor search and filtering capabilities based on blood type and location

**C. Hospital Management**
- Hospital registration with verification status and license tracking
- Hospital profile management with location and operational details
- Blood request submission with urgency levels (routine, urgent, critical)
- Hospital-specific inventory visibility (what blood products are available)
- Request history tracking with approval/rejection reasons
- Hospital performance metrics and usage patterns

**D. Blood Inventory System**
- Real-time inventory tracking for all 8 blood types (A+, A-, B+, B-, AB+, AB-, O+, O-)
- Inventory records stored by location/storage facility
- Expiration date tracking and automated alerts for expiring units
- Critical level thresholds with automatic warning notifications
- Inventory adjustment tracking (additions, usage, wastage)
- Stock depletion predictions based on historical usage

**E. Blood Request & Approval Workflow**
- Hospital-initiated blood request creation with quantity and urgency specifications
- Admin approval/rejection workflow with documented decision reasons
- Request status tracking: pending → approved → fulfilled → completed
- Automatic fulfillment recording when blood is dispatched
- Request cancellation handling
- SLA tracking for request turnaround times

**F. Emergency Alert System**
- Admin creation of emergency alerts for critical blood type shortages
- Location-based alert distribution (geographic radius-based targeting)
- Real-time notification delivery to eligible donors within alert radius
- Emergency alert lifecycle management (creation, active status, resolution)
- Donor response tracking and engagement metrics
- Emergency statistics and effectiveness reporting

**G. Notification System**
- Multi-type notifications: emergency alerts, approval notifications, reminders, general updates
- Notification read/unread status tracking
- User notification preferences and opt-in/opt-out capabilities
- Notification history and archival
- Push notification support (infrastructure ready)

**H. Analytics & Reporting**
- Admin dashboard with key metrics visualization
- Donation trends and patterns analysis
- Blood type demand forecasting
- Hospital request analytics
- Inventory efficiency metrics
- User engagement and retention metrics
- Exportable reports in common formats

**I. Data Security & Access Control**
- Authentication via Supabase Auth with secure password handling
- Role-based feature access restrictions
- Data encryption for sensitive information
- Audit logging for critical operations
- Secure API communication over HTTPS

#### Out of Scope

The following items are **NOT** included in the current system:

- **Physical donation appointment scheduling** - The system tracks donors but does not manage physical blood donation center operations or appointment bookings
- **Payment or compensation processing** - Blood donation is tracked but no payment system is implemented
- **Medical testing results** - Serological and pathological test results are not integrated into this system
- **Donor medical history management** - Only donation history is tracked; comprehensive medical records are not managed
- **SMS/Push notifications** - Infrastructure is designed for notifications but actual SMS gateway or push service integration is not implemented
- **Mobile application** - Currently web-only; mobile apps (iOS/Android) are not included
- **International supply chain management** - System operates at local/regional level; international transfers are not managed
- **Donor compensation or rewards fulfillment** - Badge system exists but no actual rewards redemption system
- **Integration with external lab systems** - Medical test results from external labs are not integrated
- **Telemedicine or doctor consultation features** - Medical consultation services are not included
- **Prescription management** - This is not a healthcare provider system

### 1.3 Key Features

#### Feature Overview

The Blood Bank Management System provides a rich set of features organized by user role and functional area:

#### A. Core Features (All Users)

1. **Secure Authentication**
   - Email/password registration and login
   - Password recovery and reset functionality
   - Session timeout and automatic logout
   - Secure token management

2. **User Profile Management**
   - View and edit personal/organizational information
   - Update contact details and location information
   - Profile picture/avatar management
   - Account deactivation option

3. **Notification Center**
   - Real-time notification receiving
   - Notification inbox with read/unread status
   - Notification filtering and search
   - Notification history archive

#### B. Donor-Specific Features

1. **Donor Dashboard**
   - Personal donation statistics (total donations, last donation date)
   - Blood type display and availability status toggle
   - Location-based profile (latitude/longitude tracking)
   - Achievement badges and milestones display
   - Recent donation history view

2. **Donation Management**
   - Complete donation history with dates and units
   - Donation location information
   - Personal donation notes and medical clearance status
   - Donation frequency tracking and recommendations

3. **Availability Management**
   - Toggle availability status (ready to donate/not available)
   - Automatic status based on donation frequency guidelines
   - Status history and change logs
   - Temporary unavailability periods

4. **Emergency Response**
   - Receive emergency alert notifications based on location and blood type
   - One-click response to emergency calls
   - Response history and emergency contributions tracking
   - Emergency donor statistics

5. **Community Engagement**
   - View personal achievement badges and recognition
   - Leaderboards showing top donors by type and region
   - Social sharing of donation milestones
   - Referral program for recruiting new donors

#### C. Hospital-Specific Features

1. **Hospital Dashboard**
   - Request summary (pending, approved, fulfilled)
   - Current inventory visibility for immediate needs
   - Recent request status updates
   - Hospital performance metrics

2. **Blood Request System**
   - Create new blood requests specifying blood type, quantity, and urgency
   - Request status tracking from submission to fulfillment
   - Multiple requests management and bulk request creation
   - Request cancellation and modification capability

3. **Inventory Visibility**
   - Real-time blood inventory check by blood type
   - Inventory availability confirmation before request submission
   - Predicted availability dates for out-of-stock items
   - Inventory trend analysis for planning

4. **Request History & Analytics**
   - Comprehensive request history with filters and search
   - Request fulfillment rate metrics
   - Average fulfillment time tracking
   - Cost analysis if pricing is implemented

5. **Communication**
   - Receive approval/rejection notifications with reasons
   - Message center for admin communication
   - Request-specific notes and special instructions
   - Direct support contact information

#### D. Administrator-Specific Features

1. **Admin Dashboard**
   - System-wide overview of all operations
   - Key metrics and KPIs visualization
   - Real-time alerts for critical situations
   - Quick action buttons for common tasks

2. **Inventory Management**
   - Add new inventory records (donor collection)
   - Update inventory quantities and locations
   - Set and monitor critical level thresholds
   - Track expiration dates and wastage
   - Generate inventory adjustment reports
   - Depletion prediction analysis

3. **Request Approval System**
   - View all pending blood requests
   - Approve or reject requests with documented reasons
   - Mark requests as fulfilled with fulfillment date tracking
   - Request conflict resolution (requests exceeding available inventory)
   - Approval queue management and prioritization

4. **Donor Management**
   - Search and filter donors by blood type, location, availability
   - View donor profiles and complete donation history
   - Update donor information and verification status
   - Send targeted notifications to donor groups
   - Manage donor badges and recognition
   - Deactivate or suspend donor accounts

5. **Hospital Management**
   - Search and filter hospitals
   - View hospital profiles and request history
   - Verify hospital status and license management
   - Update hospital information
   - Monitor hospital request patterns
   - Hospital account management

6. **Emergency Alert Management**
   - Create emergency alerts for critical blood shortages
   - Specify blood type, needed units, and geographic radius
   - Activate/deactivate emergency alerts
   - Track emergency alert responses from donors
   - Resolve alerts and mark as completed
   - Emergency statistics and effectiveness reporting

7. **Analytics & Reporting**
   - Donation trends over time (daily, weekly, monthly, yearly)
   - Blood type demand analysis
   - Donor engagement metrics
   - Hospital request patterns
   - Inventory efficiency and turnover rates
   - System usage statistics
   - Exportable reports in CSV/PDF formats

8. **User Management**
   - User account creation and activation
   - Role assignment and modification
   - Account suspension and reactivation
   - User activity logs and audit trails
   - Password reset for users
   - Bulk user import

#### E. Advanced Features

1. **Location-Based Services**
   - Geographic coordinates storage for donors and hospitals
   - Location-based donor search (find donors within radius)
   - Location-based emergency alert distribution
   - Map visualization of donors and hospitals
   - Distance calculation and routing suggestions

2. **Real-Time Updates**
   - Live inventory status updates
   - Real-time request status changes
   - Instant notification delivery
   - Live dashboard refresh without page reload
   - WebSocket-based data synchronization

3. **Data Analytics**
   - Predictive analytics for demand forecasting
   - Trend analysis for blood type availability
   - Seasonal pattern identification
   - Correlation analysis between donor availability and inventory levels

4. **Compliance & Audit**
   - Comprehensive audit logging
   - User action tracking
   - Data access logging
   - Regulatory compliance reporting
   - Data retention policies

---

## Requirements

- Node.js 18+ (recommended)
- npm or pnpm
- (Optional) Supabase account / local Supabase for running DB migrations and integrating backend services

## Repository structure (key files)

- `src/` - frontend source
  - `main.tsx` - application entry
  - `App.tsx` - routes / app shell
  - `index.css` - global CSS (Tailwind)
  - `components/` - feature components grouped by role (Admin, Donor, Hospital, Auth)
  - `contexts/AuthContext.tsx` - React Context for authentication state
  - `lib/supabase.ts` - Supabase client wrapper

- `supabase/migrations/` - SQL migration(s) for the database schema

- `package.json` - scripts and dependencies

## Environment variables

Create a `.env.local` (or `.env`) in the project root with the following values before running the app:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
# (Optional) service role key -- keep secret and do NOT expose to client
# SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Note: Vite requires public-facing environment variables to start with `VITE_` to be accessible in the browser. Keep sensitive keys (service role) off the client and use them only on a server.

## Installation

Open PowerShell in the project root and run:

```powershell
# install dependencies
npm install
```

## Available scripts

These scripts are defined in `package.json` and are used during development and CI.

- `npm run dev` — start the Vite dev server (hot reload)
- `npm run build` — build production assets
- `npm run preview` — locally preview the production build
- `npm run lint` — run ESLint
- `npm run typecheck` — run TypeScript type checking

Example (dev):

```powershell
npm run dev
```

Open http://localhost:5173 (or the URL printed by Vite) in your browser.

## Database migrations

This repo includes a SQL migration under `supabase/migrations/20251015130704_create_blood_bank_schema.sql`.

You can apply migrations using one of these approaches:

- Supabase CLI (recommended when using Supabase projects):

```powershell
# login and link project, then apply migrations
supabase login
supabase link --project-ref <project-ref>
supabase db push
```

- psql / direct SQL (if you have a PostgreSQL instance):

```powershell
# Example using psql (replace host/db/user as appropriate)
psql "postgresql://user:pass@host:5432/dbname" -f supabase/migrations/20251015130704_create_blood_bank_schema.sql
```

Adjust commands to your environment. The migration file defines tables and constraints used by the frontend.

## Supabase client

The Supabase client is set up in `src/lib/supabase.ts`. It reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from environment variables. If you need server-only operations (service keys), implement them on a backend or serverless function — do not embed them in client code.

## Dev notes & common tasks

- Add a new route/component: create the component under `src/components/<Role>/` and add the route in `App.tsx` or the appropriate routing file.
- Authentication: `src/contexts/AuthContext.tsx` centralizes auth state. Use the provided hooks/context to access the current user and auth actions.
- Styling: Tailwind is already configured; use utility classes in components.

## Testing

There are no automated tests in the repo by default. For future work, consider adding:

- Unit tests with Vitest or Jest
- Integration tests for components with React Testing Library

## Linting & type checking

- ESLint is configured. Run `npm run lint` to check for linting errors.
- Type-check with `npm run typecheck` (this runs `tsc` with the `tsconfig.app.json`).

## Deployment

Build the app and deploy the `dist/` folder to any static hosting (Netlify, Vercel, AWS S3 + CloudFront, or GitHub Pages).

```powershell
npm run build
# then publish the contents of dist/ according to your host's instructions
```

If you deploy the client, make sure the `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` environment variables are set in the hosting provider.

## Contribution

Contributions are welcome. Suggested workflow:

1. Fork the repo
2. Create a feature branch
3. Add changes and include tests where applicable
4. Open a PR with a clear description

Before opening a PR, run lint and typecheck locally:

```powershell
npm run lint
npm run typecheck
```

## Security notes

- Never commit secrets or service role keys to the repository.
- Keep the Supabase service role key on a server-side environment only.

## License

This project does not include a license file. If you want to open-source it, add a `LICENSE` file (for example, MIT).

---

If you'd like, I can also:

- Add a CONTRIBUTING.md with a PR checklist
- Add a small example `.env.local.example` file
- Add a CI workflow for lint/typecheck and preview builds

Tell me which of the above you'd like next and I'll implement it.



