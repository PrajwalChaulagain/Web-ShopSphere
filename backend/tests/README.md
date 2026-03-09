# ShopSphere API Integration Test Suite

## Overview
This directory contains comprehensive integration tests for the ShopSphere backend API. The test suite covers **30 test cases** across all major features.

## Test Categories

### 1. Authentication Tests (6 tests)
- User registration
- Duplicate email rejection
- Login with valid credentials
- Login failure with invalid credentials
- Forgot password flow
- Non-existent email handling

### 2. Admin User Management Tests (8 tests)
- Get all users with pagination
- Search users by name
- Get specific user by ID
- Create new user
- Update user information
- Change user role
- Prevent self-deletion
- Delete user

### 3. Category Management Tests (4 tests)
- Create category
- Get all categories
- Update category
- Delete category

### 4. Product Management Tests (4 tests)
- Create product
- Get all products
- Update product
- Delete product

### 5. Cart Operations Tests (3 tests)
- Add product to cart
- Get cart
- Remove product from cart

### 6. Order Operations Tests (2 tests)
- Create order
- Get user orders

### 7. Authorization & Access Control Tests (2 tests)
- Deny access without token
- Deny admin routes to normal users

### 8. User Profile Tests (1 test)
- Get user profile

## Total: 30 Integration Tests

## Setup

### Prerequisites
- Node.js (v23+)
- MongoDB (running locally on port 27017)
- Backend dependencies installed (`npm install`)

### Installation
Jest and Supertest are already installed as dev dependencies. Configuration is in `jest.config.js`.

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm run test:watch
```

### Run tests with coverage report
```bash
npm run test:coverage
```

### Run specific test file
```bash
npm test -- tests/integration.test.ts
```

### Run test with filter (pattern)
```bash
npm test -- --testNamePattern="Should create user"
```

## Test Environment
- **Database**: Uses separate test database (`shopsphere_test`)
- **Test User Accounts**:
  - Admin: `admin@test.com` / `Admin@123`
  - User: `user@test.com` / `User@123`
- **Configuration**: `.env.test` (separate from `.env`)

## Test Flow

1. **Setup Phase**:
   - Connects to test database
   - Clears all collections (users, categories, products, orders)
   - Creates admin and normal user accounts
   - Generates JWT tokens for both users

2. **Test Execution**:
   - Each test is independent and can run in any order
   - Uses generated JWT tokens for authorization
   - Creates test data as needed
   - Verifies HTTP status codes and response structure

3. **Cleanup Phase**:
   - Deletes all test data after suite completes
   - Closes database connection

## Expected Results

When running `npm test`, you should see output similar to:
```
 PASS  tests/integration.test.ts
  ShopSphere API Integration Tests
    Auth Routes
      ✓ Should register a new user (45ms)
      ✓ Should not register duplicate email (30ms)
      ✓ Should login with valid credentials (35ms)
      ✓ Should fail login with invalid credentials (28ms)
      ✓ Should send forgot password email (40ms)
      ✓ Should return 404 for forgot password with non-existent email (32ms)
    Admin User Management
      ✓ Should get all users with pagination (38ms)
      ... (and 23 more tests)

Test Suites: 1 passed, 1 total
Tests:       30 passed, 30 total
```

## Troubleshooting

### Tests fail to connect to MongoDB
- Ensure MongoDB is running: `mongod` or via Docker
- Check `MONGO_URI` in `.env.test` points to correct MongoDB instance
- Default: `mongodb://localhost:27017/shopsphere_test`

### Port already in use
- Tests use port 5001 by default (different from dev `5000`)
- If needed, modify `PORT` in `.env.test`

### Token expiration issues
- Tests use hardcoded JWT tokens valid for test duration
- Tokens are regenerated for each test suite run

## Adding New Tests

1. Add test case to `tests/integration.test.ts`
2. Follow existing test pattern:
   ```typescript
   test('Should do something', async () => {
     const res = await request(app)
       .get('/api/endpoint')
       .set('Authorization', `Bearer ${token}`)

     expect(res.status).toBe(200);
     expect(res.body.data).toBeDefined();
   });
   ```
3. Run `npm test` to verify

## Coverage

Generate coverage report with:
```bash
npm run test:coverage
```

This creates a `coverage/` directory with HTML report showing:
- Line coverage
- Branch coverage
- Function coverage
- Statement coverage

## CI/CD Integration

To run tests in CI/CD pipeline:
```bash
npm test -- --ci --coverage --maxWorkers=1
```

Options:
- `--ci`: Optimized for CI environment
- `--coverage`: Generate coverage report
- `--maxWorkers=1`: Disable parallel execution for stability
