# API Client Layer

This folder contains a minimal, typed client for the backend API.

- Configure base URL via `NEXT_PUBLIC_API_BASE` (defaults to `http://localhost:3000`).
- JWT token is read from `lib/auth/token.ts` using `getToken()`; set it after login using `setToken(token, true)`.

## Modules
- http.ts — thin fetch wrapper with JSON/errors and Authorization header injection.
- types.ts — shared TypeScript types matching the API docs.
- auth.ts — register, login, me.
- kos.ts — kos CRUD, images, facilities.
- review.ts — add/list reviews, owner reply.
- booking.ts — create/list bookings, update status, history.
- user.ts — users list/get, update profile.

## Quick usage
```ts
import { AuthApi } from '@/lib/api'
import { setToken } from '@/lib/auth/token'

// login
const { token, user } = await AuthApi.login('budi@example.com','pass123')
setToken(token, true)

// list kos (auth required)
import { KosApi } from '@/lib/api'
const { data } = await KosApi.listKos()
```

## Error handling
All functions throw an error with shape `{ status, data, message }` when the HTTP call fails.
Wrap your calls in try/catch and display `error.message` (or `error.data?.message`).