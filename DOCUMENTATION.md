# VEHICLE COMMERCE PLATFORM — TECHNICAL & OPERATIONAL DOCUMENTATION

## 1. API ARCHITECTURE REFERENCE

### Authentication & Users
- `POST /api/auth/register` (Public) — Create user account with hashed credentials.
- `POST /api/auth/login` (Public) — Authenticate user and issue secure HTTP-only session JWT.
- `POST /api/auth/logout` (Authenticated) — Invalidate session and clear HTTP-only cookie.
- `GET /api/auth/me` (Authenticated) — Return current authenticated identity and global role context.
- `GET /api/users/profile` (Authenticated) — Retrieve full profile, KYC verification tier, and address.
- `PATCH /api/users/profile` (Authenticated) — Update signatory details, phone, and delivery addresses.
- `GET /api/users` (Admin/Staff) — Paginated user directory with role and status filtering.

### Organizations & Dealerships
- `GET /api/organizations` (Authenticated) — List organizations accessible to current user.
- `POST /api/organizations` (Seller/Dealer) — Register dealership or business entity.
- `PATCH /api/organizations` (Org Admin) — Update dealership licensing and operational metadata.

### Vehicles & Listings
- `GET /api/vehicles` (Authenticated) — List consigned vehicles filtered by tenant/organization.
- `POST /api/vehicles` (Seller/Dealer) — Submit vehicle into consignment pipeline with VIN uniqueness enforcement.
- `GET /api/vehicles/:id` (Authenticated) — Get detailed vehicle specifications and inspection links.
- `GET /api/listings` (Public) — Browse certified marketplace inventory with filters and sorting.
- `POST /api/listings` (Seller/Dealer) — Create listing draft for an inspected vehicle.
- `PATCH /api/listings/:id` (Admin/Staff/Owner) — Moderate, approve, publish, or pause vehicle listing.

### Inspections & Diagnostics
- `GET /api/inspections/assignments` (Inspector/Staff) — Retrieve assigned diagnostic dispatch queue.
- `POST /api/inspections/assignments` (Staff/Admin) — Dispatch master inspector to vehicle consignment location.
- `GET /api/inspections/sessions/:id` (Inspector/Staff) — Retrieve 150-point diagnostic checklist session.
- `POST /api/inspections/sessions/:id/submit` (Inspector) — Finalize diagnostic scores, evidence, and sign report.

### Communication & Intermediary Chat
- `GET /api/conversations` (Authenticated) — Retrieve role-isolated communication channels (Buyer-Platform / Seller-Platform).
- `POST /api/conversations` (Authenticated) — Initialize intermediary support or inquiry channel.
- `GET /api/conversations/:id/messages` (Authenticated) — Paginated channel message history.
- `POST /api/conversations/:id/messages` (Authenticated) — Send message with automated contact leak moderation and security event logging.

### Offers & Transactions
- `GET /api/offers` (Authenticated) — Retrieve negotiation history and offer versions.
- `POST /api/offers` (Buyer) — Submit formal purchase offer on published vehicle.
- `PATCH /api/offers/:id` (Seller/Platform/Buyer) — Counter-offer (creates new OfferVersion) or accept/reject.
- `GET /api/transactions` (Authenticated) — View transactions with tenant and role filtering.
- `GET /api/transactions/:id` (Authorized Parties) — Retrieve full transaction state, escrow milestones, and settlement ledgers.

### Payments & Financial Ledger
- `POST /api/payments/initialize` (Buyer) — Initialize Paystack payment attempt with unique gateway reference.
- `POST /api/payments/webhook` (Server-to-Server) — Paystack webhook with HMAC-SHA512 signature validation and double-entry ledger posting.
- `GET /api/admin/ledger` (Admin/Financial Staff) — Immutable double-entry transaction and fee ledger audit view.

### Logistics, Documents & Disputes
- `GET /api/delivery/:transactionId` (Authorized Parties) — Track carrier assignment, transit milestones, and delivery acceptance.
- `POST /api/delivery/:transactionId/status` (Staff/Carrier) — Record tamper-evident delivery progression events.
- `GET /api/documents/:transactionId` (Authorized Parties) — Secure access to purchase contracts, title transfer affidavits, and inspection dossiers.
- `POST /api/disputes` (Buyer/Seller) — File formal dispute with evidence submission.
- `PATCH /api/disputes/:id` (Platform Arbitration) — Admin dispute resolution and financial disposition.
- `GET /api/notifications` (Authenticated) — Retrieve in-app alerts and transaction updates.
- `GET /api/admin/audit` (Admin) — Immutable audit log recording all sensitive system operations.

---

## 2. DATABASE ARCHITECTURE REFERENCE

### Domains & Core Entities
1. **Identity & RBAC Domain**: `User`, `Account`, `Session`, `KycVerification`
2. **Multi-Tenant Dealership Domain**: `Organization`, `OrganizationMember`, `DealerLicense`
3. **Automotive Inventory Domain**: `Vehicle`, `VehicleMedia`, `Listing`
4. **Diagnostic & Inspection Domain**: `InspectionTemplate`, `InspectionAssignment`, `InspectionSession`, `InspectionItemResult`, `InspectionReport`
5. **Negotiation & Transaction Domain**: `Offer`, `OfferVersion`, `Transaction`, `TransactionMilestone`
6. **Financial Custody & Ledger Domain**: `PaymentAttempt`, `LedgerAccount`, `LedgerEntry`, `SettlementPayout`
7. **Intermediary Communication Domain**: `Conversation`, `Message`, `ModerationEvent`
8. **Logistics & Governance Domain**: `DeliveryOrder`, `DeliveryEvent`, `DocumentRecord`, `Dispute`, `AuditLog`, `SecurityEvent`

### Key Architectural Invariants
- **Strict Tenant & Role Boundaries**: Organizations can never access or modify another organization's inventory, transactions, or settlement proceeds.
- **Double-Entry Ledger Invariance**: For every financial transaction, `SUM(Debits) === SUM(Credits)`. Ledger entries are append-only and strictly immutable.
- **Intermediary Rule**: Buyer and Seller entities never communicate directly; all negotiation and messaging passes through platform-moderated channels.
- **Single Active Listing Invariance**: A single physical vehicle (by unique VIN) cannot have multiple active published listings simultaneously.

---

## 3. OPERATIONS & GOVERNANCE GUIDE

1. **User & Dealership KYC Onboarding**:
   - Platform staff reviews uploaded government IDs and state dealer licenses before granting verification badges and elevated transaction tiers.
2. **Vehicle Intake & Diagnostic Dispatch**:
   - Consigned vehicles are assigned to certified ASE inspectors. Listings cannot be published without an approved 150-point diagnostic dossier.
3. **Escrow Custody & Payment Authorization**:
   - Buyers fund purchases via Direct Company Bank Transfer using a unique payment reference. Once the buyer submits proof of wire transfer, authorized platform finance staff verifies the bank clearing, approves the payment, and atomic double-entry ledger entries lock the funds into regulatory platform escrow.
4. **Delivery & Fiduciary Settlement**:
   - Carrier transport is tracked via milestone events. Upon buyer delivery sign-off, net settlement payouts are authorized to the seller's verified bank account after platform fee deduction.
