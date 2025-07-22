# Extend your API with Clinician Access Requests

## What You Will Build

Hello future developers! In this assignment, you will further extend your team's API to include **clinician access request management**.

Building on your existing user consent management from Week 2, you'll now add functionality for clinicians to request access to user data and for users to manage those requests. This creates a more complete data sharing workflow where clinicians can formally request access and users can review and manage those requests.

Continue using your chosen database approach from previous weeks, whether that's Prisma with an ORM or direct database integration.

## New Features for Week 3

You're adding **clinician access request management** endpoints:

### 1. Create Clinician Access Request
This endpoint allows a clinician to request access to a user's data. The request should be stored with both clinician and user identifiers for tracking purposes.
- **Endpoint**: `/clinicianAccessRequest`
- **Method**: `POST`
- **Headers**: `suresteps.session.token: <token>`
- **Body**: 
  ```json
  {
    "clinicianUsername": "physician1@stedi.com",
    "customerEmail": "patient@example.com"
  }
  ```
- **Response**: `"Access request submitted successfully."` with `201 Created`

### 2. Get All Clinician Access Requests for a User
This endpoint retrieves all pending and historical access requests for a specific user, allowing them to review who has requested access to their data.
- **Endpoint**: `/clinicianAccessRequests/:customer`
- **Method**: `GET`
- **Headers**: `suresteps.session.token: <token>`
- **Response**:
  - JSON array of access requests:
  ```json
  [
    {
      "clinicianUsername": "physician1@stedi.com",
      "customerEmail": "patient@example.com",
      "requestDate": "Jul 22, 2025, 10:30:00 AM",
      "status": "pending"
    },
    {
      "clinicianUsername": "physician2@stedi.com", 
      "customerEmail": "patient@example.com",
      "requestDate": "Jul 20, 2025, 2:15:00 PM",
      "status": "approved"
    }
  ]
  ```

### 3. Delete Clinician Access Request
This endpoint allows removal of a pending access request. This is typically used after a user has approved or denied a request, or when a clinician wants to withdraw their request.
- **Endpoint**: `/clinicianAccessRequest`
- **Method**: `DELETE`
- **Headers**: `suresteps.session.token: <token>`
- **Body**: 
  ```json
  {
    "clinicianUsername": "physician1@stedi.com",
    "customerEmail": "patient@example.com"
  }
  ```
- **Response**: `"Access request deleted successfully."` with `200 OK`

## How to Run the Week 3 Tests

Make sure your `.env` file is correctly set:

```
API_URL=https://your-vercel-domain.vercel.app
```

Then, run the tests:

```bash
  npm test
```

If you only want to run Week 3 tests:

```bash
  npx vitest run __test__/week3.test.js
```

---

## Reminder of Week 2 Endpoints

You still need to support these **consent management** endpoints:

1. **Update Consent to Share Data** – `PATCH /consent/:customer`
2. **Get Consent to Share Data** – `GET /consent/:customer`
3. **Add a Consented Clinician** – `PATCH /consentedClinicians/:customer`
4. **Get All Consented Clinicians** – `GET /consentedClinicians/:customer`

---

## Reminder of Week 1 Endpoints

You still need to support these **basic user and data** endpoints:

1. **Create User** – `POST /user`
2. **Login** – `POST /login`
3. **Create Customer** – `POST /customer`
4. **Save Step Data** – `POST /rapidsteptest`
5. **Get Risk Score** – `GET /riskscore/{email}`

---

## Tips for Week 3

- Store access requests with timestamps and status tracking (pending, approved, denied).
- Return proper status codes (`401`, `403`, `500`) for error handling.
- Use `try/catch` blocks to gracefully handle backend or logic failures.
- Consider how access requests relate to your existing consent system.
- Use tools like Postman to test your API before running the tests.

You're building secure, user-focused data-sharing features — keep it clean and robust.

Good luck, and happy coding!
- **Method**: `PATCH`
- **Headers**: `suresteps.session.token: <token>`
- **Body**: `clinician@domain.com` (as plain text)
- **Response**: `"Clinician consent updated successfully."` with `200 OK`

### 4. Get All Consented Clinicians
This endpoint is used to retrieve the list of clinicians a user has consented to share their data with.
- **Endpoint**: `/consentedClinicians/:customer`
- **Method**: `GET`
- **Headers**: `suresteps.session.token: <token>`
- **Response**:
  - JSON array of clinician usernames and access expiration dates:
  ```json
  [
    {
        "clinicianUsername": "physician1@stedi.com",
        "consentExpirationDate": "Jul 15, 2026, 12:00:00 AM"
    },
    {
        "clinicianUsername": "physician2@stedi.com",
        "consentExpirationDate": "Jul 15, 2026, 12:00:00 AM"
    }
  ]
  ```

## How to Run the Week 2 Tests

Make sure your `.env` file is correctly set:

```
API_URL=https://your-vercel-domain.vercel.app
```

Then, run the tests:

```bash
  npm test
```

If you only want to run Week 2 tests:

```bash
  vitest run __test__/week2.test.js
```

---

## Reminder of Week 1 Endpoints

You still need to support:

1. **Create User** – `POST /user`
2. **Login** – `POST /login`
3. **Create Customer** – `POST /customer`
4. **Save Step Data** – `POST /rapidsteptest`
5. **Get Risk Score** – `GET /riskscore/{email}`

---

## Tips for Week 2

- Return proper status codes (`401`, `403`, `500`) for error handling.
- Use `try/catch` blocks to gracefully handle backend or logic failures.
- Store clinician consents as a list under the user’s record (see test expectations).
- Use tools like Postman to test your API before running the tests.

You're building secure, user-focused data-sharing features — keep it clean and robust.

Good luck, and happy coding!
