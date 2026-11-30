# White & Gold — Leads Management API

A RESTful Leads Management API built with Next.js, TypeScript, Supabase, and Zod. It supports lead creation, retrieval, filtering, pagination, status updates, and notes.

## Features

- Create and manage leads.
- Canadian-format phone number normalization.
- API key authentication using the `x-api-key` header.
- Input validation using Zod.
- Duplicate phone number prevention.
- Lead status transition validation.
- Add notes to existing leads.
- Filter leads by status and source.
- Pagination with a configurable page size.
- Supabase PostgreSQL persistence.
- Automated unit tests using Vitest.

## Tech Stack

- Next.js 16
- TypeScript
- Supabase PostgreSQL
- Zod
- Vitest
- Node.js

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Bunny-cell11/Task-1.git
cd Task-1
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_secret_key
LEADS_API_KEY=your_generated_api_key
```

Never commit `.env.local` or expose your Supabase secret key.

### 4. Configure Supabase

Run the SQL script in `supabase/schema.sql` using the Supabase SQL Editor.

The schema creates:
- `leads` table
- `lead_notes` table
- Lead source and status enums
- Unique phone number constraint
- Updated timestamp trigger
- Indexes for filtering and sorting
- Row Level Security
- Atomic lead update and note function

The application uses the Supabase secret key exclusively on the server. RLS remains enabled on the database tables.

### 5. Start the development server

```bash
npm run dev
```

API base URL:

`http://localhost:3000`

## Authentication

Every API endpoint requires an API key in the request header:

```http
x-api-key: YOUR_API_KEY
```

Unauthorized requests return `401 Unauthorized`.

## API Endpoints

### 1. Create a lead

`POST /api/leads`

Example request:

```json
{
  "name": "Test Lead",
  "phone": "4165552671",
  "email": "test@example.com",
  "source": "website",
  "budget": 50000,
  "looking_for": "Apartment"
}
```

Successful response: `201 Created`.

Duplicate phone numbers return `409 Conflict`.

### 2. List leads

`GET /api/leads`

Supported query parameters:

| Parameter | Description |
|---|---|
| status | Filter by lead status |
| source | Filter by lead source |
| page | Page number |
| limit | Results per page (maximum 100) |

Example:

`GET /api/leads?page=1&limit=20&status=contacted`

The response includes lead records and pagination metadata.

### 3. Retrieve a lead

`GET /api/leads/:id`

Returns an individual lead and its associated notes.

Returns `404 Not Found` if the lead does not exist.

### 4. Update a lead or add a note

`PATCH /api/leads/:id`

Update status:

```json
{
  "status": "contacted"
}
```

Add a note:

```json
{
  "note": "Initial contact completed successfully."
}
```

Both fields can also be submitted together.

Invalid status transitions return `409 Conflict`.

## Lead Data Rules

### Sources

- website
- instagram
- facebook
- phone
- referral

### Statuses

- new
- contacted
- qualified
- closed_won
- closed_lost

### Status transitions

- `new` → `contacted`
- `contacted` → `qualified`, `closed_won`, or `closed_lost`
- `qualified` → `contacted`, `closed_won`, or `closed_lost`

Unchanged statuses are accepted. Other transitions are rejected.

### Phone numbers

Phone numbers are normalized to the `+1XXXXXXXXXX` format after basic North American Numbering Plan validation. This is format validation, not verification of Canadian ownership.

## Testing

Run automated tests:

```bash
npm test
```

Run TypeScript checks:

```bash
npx tsc --noEmit
```

Create a production build:

```bash
npm run build
```

The current unit test suite covers phone normalization and lead input validation.

## Design Decisions

- Supabase PostgreSQL provides persistent relational storage.
- Zod validates incoming request data.
- API key authentication protects all endpoints.
- A unique database constraint prevents duplicate phone numbers.
- Pagination limits the number of records returned per request.
- A database function performs status updates and note insertion atomically.
- RLS is enabled, and privileged database access is restricted to server-side code.

## AI Assistance

AI tools were used as development assistance for implementation guidance, debugging, validation, and test preparation. The code and implementation decisions were reviewed and tested during development.

## Future Improvements

- Add endpoint integration tests.
- Add rate limiting and request logging.
- Add API documentation with OpenAPI/Swagger.
- Add monitoring and production error reporting.

## Author

**Pagidi Kondala Bhavani**

GitHub: https://github.com/Bunny-cell11