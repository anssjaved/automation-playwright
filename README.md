# 🧪 Playwright Database CRUD Automation Project

This project is a **Playwright + TypeScript + PostgreSQL** automation framework implementing comprehensive **database CRUD operations** with unit and integration tests.

It demonstrates professional database testing patterns for the [pgexercises.com](https://pgexercises.com/) database schema:

> Database connection → CRUD operations → Unit tests → Integration tests → Complete booking workflows

---

## 🧰 Tech Stack

- **Playwright** — Fast, reliable test framework
- **TypeScript** — Strongly-typed JS for maintainable test code
- **PostgreSQL** — Relational database management system
- **node-postgres (pg)** — PostgreSQL client for Node.js
- **Functional Programming** — Clean, reusable operation functions
- **HTML Reporter** — Visual reports of test results

---

## 📁 Project Structure

```
automation-playwright/
│
├── playwright.config.ts           # Playwright test configuration
├── package.json                   # Project dependencies & scripts
├── tsconfig.json                  # TypeScript configuration
├── package-lock.json              # Dependency lock file
├── README.md                      # Project documentation
├── .env                           # Database credentials (not in git)
├── .env.example                   # Example environment variables
│
├── config/
│   └── database.config.ts         # Database connection configuration
│
├── utils/
│   └── db-helper.ts               # Database connection & helper functions
│
├── database/
│   ├── operations/
│   │   ├── bookings.operations.ts     # CRUD for bookings table
│   │   ├── facilities.operations.ts   # CRUD for facilities table
│   │   └── members.operations.ts      # CRUD for members table
│   └── types/
│       └── index.ts               # TypeScript interfaces & types
│
├── pages/                         # Page Object Model classes
│   ├── CartPage.ts
│   ├── CheckoutPage.ts
│   ├── HomePage.ts
│   └── ProductsPage.ts
│
├── tests/
│   ├── database/
│   │   ├── bookings.spec.ts       # Tests for bookings CRUD
│   │   ├── facilities.spec.ts     # Tests for facilities CRUD
│   │   └── members.spec.ts        # Tests for members CRUD
│   ├── e2e/
│   │   └── shoppingFlow.spec.ts   # E2E shopping flow tests
│   └── fixtures/                  # Test fixtures (if any)
│
├── node_modules/                  # Dependencies (not in git)
├── test-results/                  # Auto-generated test results
└── playwright-report/             # Auto-generated HTML reports
```

---

## 📊 Database Schema

This project works with three related tables:

### **cd.members**
- Member management with recommendation tracking
- Fields: `memid`, `surname`, `firstname`, `address`, `zipcode`, `telephone`, `recommendedby`, `joindate`

### **cd.facilities**
- Sports facilities with pricing
- Fields: `facid`, `name`, `membercost`, `guestcost`, `initialoutlay`, `monthlymaintenance`

### **cd.bookings**
- Facility booking records
- Fields: `facid`, `memid`, `starttime`, `slots`
- Composite Primary Key: `(facid, memid, starttime)`

---

## ⚙️ Setup Instructions

### 1️⃣ **Install Node.js**
Download and install the **LTS version** from:  
👉 [https://nodejs.org](https://nodejs.org)

Then verify installation:
```bash
node -v
npm -v
```

---

### 2️⃣ **Install PostgreSQL**

Download and install PostgreSQL from:  
👉 [https://www.postgresql.org/download/](https://www.postgresql.org/download/)

**On Windows:**
- Download the installer
- Install with default settings
- Remember your postgres user password

**On macOS:**
```bash
brew install postgresql@14
brew services start postgresql@14
```

**On Linux:**
```bash
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

---

### 3️⃣ **Clone the Repository**

```bash
git clone https://github.com/<your-username>/playwright-db-automation.git
cd playwright-db-automation
```

---

### 4️⃣ **Install Dependencies**

```bash
npm install
```

This will install:
- `@playwright/test` - Test framework
- `pg` - PostgreSQL client
- `dotenv` - Environment variable management
- TypeScript and related tools

---

### 5️⃣ **Setup Database**

#### Create the database:
```bash
psql -U postgres
```

```sql
CREATE DATABASE exercises;
\c exercises

-- Create schema
CREATE SCHEMA IF NOT EXISTS cd;

-- Create members table
CREATE TABLE cd.members (
  memid SERIAL PRIMARY KEY,
  surname VARCHAR(200) NOT NULL,
  firstname VARCHAR(200) NOT NULL,
  address VARCHAR(300) NOT NULL,
  zipcode INTEGER NOT NULL,
  telephone VARCHAR(20) NOT NULL,
  recommendedby INTEGER REFERENCES cd.members(memid),
  joindate TIMESTAMP NOT NULL
);

-- Create facilities table
CREATE TABLE cd.facilities (
  facid SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  membercost NUMERIC NOT NULL,
  guestcost NUMERIC NOT NULL,
  initialoutlay NUMERIC NOT NULL,
  monthlymaintenance NUMERIC NOT NULL
);

-- Create bookings table
CREATE TABLE cd.bookings (
  facid INTEGER NOT NULL REFERENCES cd.facilities(facid),
  memid INTEGER NOT NULL REFERENCES cd.members(memid),
  starttime TIMESTAMP NOT NULL,
  slots INTEGER NOT NULL,
  PRIMARY KEY (facid, memid, starttime)
);

-- Setup sequences for auto-increment
CREATE SEQUENCE IF NOT EXISTS cd.facilities_facid_seq; 
ALTER TABLE cd.facilities ALTER COLUMN facid SET DEFAULT nextval('cd.facilities_facid_seq'); 
SELECT setval('cd.facilities_facid_seq', COALESCE((SELECT MAX(facid) FROM cd.facilities), 0)); 

CREATE SEQUENCE IF NOT EXISTS cd.members_memid_seq; 
ALTER TABLE cd.members ALTER COLUMN memid SET DEFAULT nextval('cd.members_memid_seq'); 
SELECT setval('cd.members_memid_seq', COALESCE((SELECT MAX(memid) FROM cd.members), 0));

\q
```

---

### 6️⃣ **Configure Environment Variables**

Create a `.env` file in the project root:

```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/exercises
DB_SSL=false
```

Replace `your_password` with your actual PostgreSQL password.

---

### 7️⃣ **Install Playwright Browsers**

```bash
npx playwright install
```

---

### 8️⃣ **Run Tests**

#### ➤ Run all tests (headless mode)

```bash
npx playwright test
```

#### ➤ Run database tests only

```bash
npx playwright test tests/database
```

#### ➤ Run integration tests only

```bash
npx playwright test tests/integration
```

#### ➤ Run a specific test file

```bash
npx playwright test tests/database/facilities.spec.ts
npx playwright test tests/database/members.spec.ts
npx playwright test tests/database/bookings.spec.ts
```

#### ➤ Run tests with detailed output

```bash
npx playwright test --reporter=list
```

#### ➤ Run tests in UI Mode (Playwright dashboard)

```bash
npx playwright test --ui
```

---

### 9️⃣ **View Reports**

After any test run, open the HTML report:

```bash
npx playwright show-report
```

---

## 🧪 Test Coverage

### **Unit Tests** (60+ tests)

**Members CRUD** (`members.spec.ts`) - 30+ tests:
- ✅ CREATE: Standard creation, with recommender, default joindate
- ✅ READ: Get all, by ID, search by name, with recommendations
- ✅ UPDATE: Partial/full updates, all field types
- ✅ DELETE: Success, error handling
- ✅ UTILITY: Count, exists checks
- ✅ COMPLEX: Recommendation chains, workflows

**Facilities CRUD** (`facilities.spec.ts`) - 25+ tests:
- ✅ CREATE: Standard, zero costs, high costs
- ✅ READ: Get all, by ID, by name, by cost, with booking count
- ✅ UPDATE: Name, costs, maintenance, partial/full
- ✅ DELETE: Success, error handling
- ✅ UTILITY: Count, exists checks
- ✅ COMPLEX: Multiple facilities, same costs

**Bookings CRUD** (`bookings.spec.ts`) - 20+ tests:
- ✅ CREATE: Single, multiple bookings
- ✅ READ: All, filtered, with details, by date, statistics
- ✅ UPDATE: Slots modification
- ✅ DELETE: Success, error handling
- ✅ COMPLEX: Multi-entity workflows

### **Integration Tests** (`booking-flow.spec.ts`) - 5 comprehensive scenarios:
- ✅ Complete booking lifecycle (create → read → update → delete)
- ✅ Multi-member scenarios with recommendations
- ✅ Concurrent bookings and updates
- ✅ Facility capacity management
- ✅ Cross-facility activity tracking

---

## 🧩 CRUD Operations Overview

### **Members Operations**
```typescript
// CREATE
createMember(memberData: CreateMemberInput): Promise<Member>

// READ
getMembers(memid?: number): Promise<Member | Member[]>
searchMembersByName(searchTerm: string): Promise<Member[]>
getMembersWithRecommendations(): Promise<MemberWithRecommendations[]>

// UPDATE
updateMember(memid: number, updates: UpdateMemberInput): Promise<Member>

// DELETE
deleteMember(memid: number): Promise<Member>
```

### **Facilities Operations**
```typescript
// CREATE
createFacility(facilityData: CreateFacilityInput): Promise<Facility>

// READ
getAllFacilities(): Promise<Facility[]>
getFacilityById(facid: number): Promise<Facility | null>
getFacilityByName(name: string): Promise<Facility | null>
getFacilitiesByMemberCost(maxCost: number): Promise<Facility[]>
getFacilitiesWithBookingCount(): Promise<FacilityWithBookingCount[]>

// UPDATE
updateFacility(facid: number, updates: UpdateFacilityInput): Promise<Facility>

// DELETE
deleteFacility(facid: number): Promise<Facility>

// UTILITY
countFacilities(): Promise<number>
facilityExists(facid: number): Promise<boolean>
```

### **Bookings Operations**
```typescript
// CREATE
createBooking(bookingData: CreateBookingInput): Promise<Booking>

// READ
getBookings(filters?: BookingFilters): Promise<Booking[]>
getBookingsWithDetails(filters?: BookingFilters): Promise<BookingWithDetails[]>
getBookingsByDate(date: string): Promise<BookingWithDetails[]>
getBookingStatsByFacility(): Promise<BookingStats[]>

// UPDATE
updateBooking(bookingKey: BookingKey, updates: UpdateBookingInput): Promise<Booking>

// DELETE
deleteBooking(bookingKey: BookingKey): Promise<Booking>
```

---

## 🧠 Useful Debug Commands

* Test database connection:
  ```bash
  psql -U postgres -d exercises -c "SELECT NOW();"
  ```

* Run a single test:
  ```bash
  npx playwright test tests/database/facilities.spec.ts
  ```

* Run tests with a specific pattern:
  ```bash
  npx playwright test -g "should create"
  ```

* Debug mode:
  ```bash
  npx playwright test --debug
  ```

* Watch mode (re-run on changes):
  ```bash
  npx playwright test --watch
  ```

---

## ⚡ Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| `password authentication failed` | Check your `.env` file has correct PostgreSQL password |
| `database "exercises" does not exist` | Run the database setup SQL commands in step 5️⃣ |
| `null value violates not-null constraint` | Run the sequence setup queries for auto-increment IDs |
| `MODULE_NOT_FOUND` | Run `npm install` and ensure `tsconfig.json` exists |
| `Property 'length' does not exist` | TypeScript type issue - check type casting in tests |
| `Expected: 15 Received: "15"` | PostgreSQL NUMERIC returns strings - tests compare as strings |
| Connection refused | Ensure PostgreSQL service is running |

---

## 🧾 Key Configurations

### ✅ **playwright.config.ts**

```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  retries: 0,
  reporter: [['html'], ['list']],
  use: {
    trace: 'on-first-retry',
  },
});
```

### ✅ **database.config.ts**

```typescript
import dotenv from 'dotenv';

dotenv.config();

export const dbConfig = {
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:mypassword@localhost:5432/exercises',
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};
```

---

## 🏗️ Architecture Highlights

### **Functional Programming Pattern**
All operations are exported as pure async functions:

```typescript
export async function createFacility(facilityData: CreateFacilityInput): Promise<Facility> {
  const query = `INSERT INTO cd.facilities (...) VALUES (...) RETURNING *`;
  const result = await executeQuery<Facility>(query, values);
  return result.rows[0];
}
```

### **Dynamic Query Building**
Supports partial updates and flexible filtering:

```typescript
const fields: string[] = [];
const values: any[] = [];
let paramCount = 1;

if (updates.name !== undefined) {
  fields.push(`name = $${paramCount++}`);
  values.push(updates.name);
}
```

### **Type Safety**
Strong TypeScript typing throughout:

```typescript
export interface Facility {
  facid: number;
  name: string;
  membercost: number | string;
  guestcost: number | string;
  initialoutlay: number | string;
  monthlymaintenance: number | string;
}
```

### **Test Isolation**
Each test creates and cleans up its own data:

```typescript
test('should create facility', async () => {
  const facility = await createFacility(data);
  expect(facility.facid).toBeGreaterThan(0);
  
  // Cleanup
  await deleteFacility(facility.facid);
});
```

---

## 📚 Best Practices Implemented

✅ **Single Responsibility** - Each operation file handles one table  
✅ **DRY Principle** - Reusable `executeQuery` helper function  
✅ **Error Handling** - Try-catch blocks with meaningful error messages  
✅ **Logging** - Success (✓) and error (✗) indicators  
✅ **Type Safety** - Full TypeScript coverage  
✅ **Test Cleanup** - All tests clean up created data  
✅ **Unique Test Data** - Using `Date.now()` for unique identifiers  
✅ **Foreign Key Awareness** - Proper deletion order in cleanup  

---

## 📖 Additional Resources

- **pgexercises.com** - [https://pgexercises.com/](https://pgexercises.com/)
- **Playwright Docs** - [https://playwright.dev/](https://playwright.dev/)
- **PostgreSQL Docs** - [https://www.postgresql.org/docs/](https://www.postgresql.org/docs/)
- **node-postgres** - [https://node-postgres.com/](https://node-postgres.com/)

---

## 🔒 Security Notes

⚠️ **Never commit `.env` file to version control**

Always use `.env.example` as a template:

```env
# .env.example
DATABASE_URL=postgresql://username:password@localhost:5432/database_name
DB_SSL=false
```

Add to `.gitignore`:
```
.env
node_modules/
test-results/
playwright-report/
```

---

## 🚀 Future Enhancements

- [ ] Add CI/CD pipeline with GitHub Actions
- [ ] Implement database migrations
- [ ] Add connection pooling optimization
- [ ] Create data seeding scripts
- [ ] Add performance benchmarking tests
- [ ] Implement transaction rollback tests
- [ ] Add API layer over CRUD operations

---

## 📜 License

This project is provided for **educational and testing purposes**.  
You are free to extend and modify it for your own learning or automation frameworks.

---

## 👨‍💻 Author

**Anss Javed**  
💼 Software QA & DevOps Engineer  
🔗 [LinkedIn](https://www.linkedin.com/in/anssjaved/)

---