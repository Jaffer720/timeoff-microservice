# Time-Off Microservice (NestJS, JavaScript)

NestJS microservice scaffold for time-off management, implemented in plain JavaScript (CommonJS) with TypeORM and SQLite.

## Prerequisites

- Node.js 20+
- npm 10+

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create environment file from example:

```bash
copy .env.example .env
```

3. Update values in `.env` as needed (especially `JWT_SECRET` and DB settings).

## Run the Service

```bash
# start
npm run start

# start with automatic reload
npm run start:dev
```

Service defaults:
- API base URL: `http://localhost:3000/api/v1`
- Swagger docs: `http://localhost:3000/docs`
- Authentication: JWT tokens are stored in HTTP-only cookies (`access_token`, `refresh_token`)

## Lint and Format

```bash
# lint JavaScript
npm run lint

# format code
npm run format
```

## Testing

```bash
# run all tests
npm test

# run only unit tests
npm run test:unit

# run integration tests from test/integration
npm run test:integration

# run e2e tests from test/e2e
npm run test:e2e
```

## Seed Demo Data

```bash
# insert demo data into disk DB (data/timeoff.db)
npm run seed
```

This command resets seeded tables and inserts sample data for Swagger testing:
- Auth users (EMPLOYEE, MANAGER, ADMIN)
- Employee records and leave balances
- Time-off requests in PENDING, APPROVED, REJECTED states
- Approval history, mock HCM balances, sync job/discrepancy, and audit logs

Default login credentials after seeding:
- `admin@company.com` / `StrongPass123!`
- `manager@company.com` / `StrongPass123!`
- `employee@company.com` / `StrongPass123!`

## Module Structure

Each domain module follows:

- `*.module.js`
- `*.controller.js` (create/list endpoints)
- `*.service.js`
- `*.repository.js`
- `dto/create-*.dto.js`
- `entities/*.entity.js`

Scaffolded modules:
- `auth`
- `employee`
- `balance`
- `timeoff`
- `approval`
- `hcm-integration`
- `sync`
- `audit-log`
