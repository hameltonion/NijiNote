# Private Notes — Spring Boot + Spring Security Project

## Project brief

Build a small private-notes application. A visitor can create an account, log in with a username and password, and manage their own notes. Every account has the same capabilities. There are **no roles, authorities, admin users, JWTs, OAuth, or social login** in this assignment.

You implement the entire backend. The supplied frontend is plain HTML, CSS, and JavaScript and is intended to be served by your Spring Boot application from the same origin.


## Learning targets

- Persist user accounts in H2.
- Authenticate registered users through Spring Security using username and password.
- Keep authentication state across requests using the normal server-side session approach.
- Protect application pages and private API endpoints.
- Associate each note with its authenticated owner.
- Handle validation, duplicate usernames, unauthenticated requests, and missing resources cleanly.
- Keep passwords out of plaintext storage and out of logs/responses.

## Scope and constraints

### Required

1. Registration with a unique username and password.
2. Login and logout.
3. A protected dashboard.
4. Create, read, update, and delete notes.
5. A user can access only their own notes.
6. H2 is the database for this exercise.
7. Use password hashing. The stored password must never be the raw password.
8. The browser and backend communicate over the same origin. The browser session cookie is used for subsequent requests.
9. Keep CSRF protection enabled. The frontend expects the CSRF endpoint described below.
10. Return sensible HTTP status codes and useful error responses.

### Explicitly out of scope

- Roles, authorities, permissions, or admin functionality.
- JWT or token-based authentication.
- Remember-me, password reset, email verification, MFA, OAuth, or SSO.
- Pagination, sharing notes, attachments, tags, and rich-text editing.
- A production-grade deployment. The real-project guide explains what changes before production.

## Start the frontend

1. Create your Spring Boot project.
2. Copy the supplied `frontend/` contents into the appropriate static-resource location in your project so that the files are served from the application root.
3. Start your backend and open `/login.html` in the browser.
4. Do not open the HTML files directly from the filesystem. They must be served by the same origin as the backend so cookies and API requests work correctly.

The frontend uses relative URLs and expects the API contract below. You may change the contract, but update the frontend and document the change consistently.

## Page and route contract

| Method | Path | Access | Expected behaviour |
|---|---|---|---|
| GET | `/login.html` | Public | Login page |
| GET | `/register.html` | Public | Registration page |
| GET | `/dashboard.html` | Authenticated | Private notes dashboard |
| POST | `/login` | Public | Standard form login; fields are `username` and `password` |
| POST | `/logout` | Authenticated | Ends the session |
| GET | `/api/csrf` | Public | Returns the CSRF token information used by the frontend |
| POST | `/api/auth/register` | Public | Creates a user account |
| GET | `/api/notes` | Authenticated | Lists the current user's notes |
| POST | `/api/notes` | Authenticated | Creates a note for the current user |
| PUT | `/api/notes/{id}` | Authenticated | Updates a note owned by the current user |
| DELETE | `/api/notes/{id}` | Authenticated | Deletes a note owned by the current user |

### Authentication behaviour expected by the supplied frontend

- The login form submits `application/x-www-form-urlencoded` fields named `username` and `password` to `/login`.
- Successful login redirects to `/dashboard.html`.
- Failed login redirects to `/login.html?error` (or an equivalent URL containing the `error` query parameter).
- Successful logout redirects to `/login.html?logout` (or an equivalent URL containing the `logout` query parameter).
- Requests to `/dashboard.html` and `/api/notes` must not be accessible to an unauthenticated user. For a page request, redirect to the login page. For an API request, return `401` rather than an HTML login page.
- The session cookie should be managed by the server. Do not place passwords, session IDs, or authentication tokens in `localStorage`.

### CSRF endpoint contract

The frontend calls `GET /api/csrf` and expects JSON in this shape:

```json
{
  "token": "the-current-csrf-token",
  "headerName": "X-CSRF-TOKEN",
  "parameterName": "_csrf"
}
```

The actual header and parameter names may differ, provided the endpoint returns the correct names and token. The frontend adds the token to the login/logout forms and to state-changing API requests. **Do not disable CSRF just to make the frontend work.**

### Registration contract

`POST /api/auth/register`

Request JSON:

```json
{
  "username": "hamel_dev",
  "password": "a-user-chosen-password"
}
```

Expected outcomes:

| Status | Meaning | Suggested response body |
|---|---|---|
| `201 Created` | Account created | `{"message":"Account created"}` |
| `400 Bad Request` | Invalid username/password or malformed input | `{"message":"Explain what is invalid"}` |
| `409 Conflict` | Username already exists | `{"message":"Username is already taken"}` |

Do not return the password or password hash in the response.

### Notes API contract

A note has this representation:

```json
{
  "id": 12,
  "title": "Spring Security revision",
  "content": "Review authentication and session handling.",
  "createdAt": "2026-11-25T18:30:00",
  "updatedAt": "2026-11-25T18:45:00"
}
```

The timestamps may be ISO-8601 strings or `null` while you are developing. The frontend displays the title, content, and available dates.

| Endpoint | Request | Success response |
|---|---|---|
| `GET /api/notes` | None | `200 OK` with an array of note objects; an empty array when there are no notes |
| `POST /api/notes` | `{"title":"...","content":"..."}` | `201 Created` with the created note |
| `PUT /api/notes/{id}` | `{"title":"...","content":"..."}` | `200 OK` with the updated note |
| `DELETE /api/notes/{id}` | None | `204 No Content` |

For validation failures, return `400`. For a note ID that does not exist **or does not belong to the current user**, return `404`. The frontend treats `401` as an expired/absent login and returns the browser to the login page.

## Data and business rules

### User

Minimum fields:

- `id`
- `username` — required and unique
- `password` — encoded password only

Suggested validation: username 3–30 characters; password at least 8 characters for this exercise. You may add stricter validation, but keep the frontend rules and backend rules aligned.

### Note

Minimum fields:

- `id`
- `title` — required, 1–100 characters
- `content` — required, 1–5,000 characters
- `createdAt`
- `updatedAt`
- owner/user relationship

### Ownership is a core requirement

The client must never decide who owns a note. Derive the current user from the authenticated security context on the backend. A user must not be able to read, edit, or delete another user's note by changing an ID in the URL.

## Acceptance checklist

Your submission is complete only when all of these pass:

- [ ] A new user can register.
- [ ] A duplicate username is rejected with a clear response.
- [ ] The database contains an encoded password, not the original password.
- [ ] A registered user can log in with the correct credentials.
- [ ] An incorrect password does not create an authenticated session.
- [ ] An unauthenticated browser cannot open the dashboard.
- [ ] An unauthenticated client cannot call the notes API successfully.
- [ ] A logged-in user can create, list, edit, and delete their notes.
- [ ] User A cannot read, edit, or delete User B's notes, even when User A guesses a note ID.
- [ ] Logging out invalidates the authenticated session.
- [ ] CSRF protection remains enabled for state-changing requests.
- [ ] Validation and error responses use appropriate status codes.
- [ ] No password, password hash, or session identifier is returned in API responses or written to application logs.

## What to submit for review

Submit:

1. Backend source code (controllers, services, repositories, entities, DTOs, configuration, and exception handling).
2. Your `application.properties` or `application.yml` with secrets excluded.
3. A short README explaining how to run the application.
4. Evidence of the acceptance checklist: screenshots, API-client output, or automated tests.
5. A short explanation of your request flow: registration, login, authenticated request, ownership check, and logout.

I will review your implementation against the requirements. I will distinguish between **met**, **partially met**, and **not met**. I will not provide the backend implementation before you attempt it.

## Suggested implementation order (milestones, not solutions)

1. Database model and registration.
2. Credential verification and login.
3. URL protection and session behaviour.
4. Current-user note ownership.
5. Notes CRUD and validation.
6. Error handling, CSRF integration, and tests.
