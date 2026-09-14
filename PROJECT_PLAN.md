# Family Vault — Architecture & Business Logic

Status legend: ✅ Done ⏳ In progress ⬜ Not started

## 1. Goal

A cozy, private web app for one family. Everyone logs in with **one shared
password**. After login, each person picks their name, and can:

- Snap a photo with their camera or upload images/PDFs from their device
- See/download/delete their own files
- Everything is stored in **one Google Drive account** (the family owner's),
  organized as `Family Vault/<PersonName>/...`

This is a **single deployable Next.js app** — no separate backend server.
Next.js Route Handlers (`app/api/**/route.ts`) act as the API layer, running
server-side inside the same app that serves the UI.

## 2. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) + TypeScript | one app, one deploy, API routes double as the backend |
| Styling | Tailwind CSS, warm family-friendly palette | quick, consistent, friendly, easy dark mode via `class` strategy |
| Drive access | `googleapis` + Service Account | no per-user OAuth, no token refresh headaches |
| Auth | Shared password → signed JWT (`jose`) in httpOnly cookie | one password, no user DB, edge/node compatible |
| Camera | `getUserMedia` + `<video>`/`<canvas>` | native browser API, no extra deps |
| File upload | Native Web `FormData` in Route Handlers | no multer/express needed |

We do **not** use OAuth "Sign in with Google" for family members — only the
app itself authenticates to Google, once, as a service account.

## 3. Google Drive integration design

1. Create a Google Cloud project → enable **Google Drive API**.
2. Create a **Service Account** → download its JSON key.
3. In the family owner's real Google Drive, create one folder, e.g.
   `Family Vault`, and **share it** with the service account's email
   (found in the JSON key as `client_email`), giving it **Editor** access.
4. Put that folder's ID into `.env.local` as `DRIVE_ROOT_FOLDER_ID`.
5. Paste the **entire JSON key** into `.env.local` as
   `GOOGLE_SERVICE_ACCOUNT_JSON` (one line) — this works both locally and on
   hosts like Vercel, where you can't easily ship a key file. Locally, you
   may instead point this variable at a file path.

### Folder logic (business rule)

- Root folder = `DRIVE_ROOT_FOLDER_ID`.
- Family member names come from `FAMILY_MEMBERS` in `.env.local`
  (comma-separated, e.g. `Mom,Dad,Zainab,Musa`).
- On first upload/listing for a person, the app checks if a subfolder with
  their name exists under root; if not, it creates one, then caches the
  folder ID in memory to avoid repeated lookups.
- Files are uploaded directly into that person's subfolder.
- Listing files = `files.list` filtered by parent folder, sorted by
  `createdTime desc`.
- Deleting = `files.delete`, but only after confirming the file's parent
  matches the requester's own folder (defense in depth).

## 4. Auth flow (business rule)

1. User opens app → sees a **Login** screen (password field only).
2. Frontend POSTs `{ password }` to `POST /api/auth/login`.
3. Route handler compares against `APP_PASSWORD_HASH` (bcrypt).
4. On success, it signs a JWT (`jose`, 7-day expiry) into an **httpOnly,
   Secure (in production), SameSite=Lax** cookie via `next/headers`.
5. Every `/api/drive/*` route re-checks that cookie server-side.
6. `POST /api/auth/logout` clears the cookie.
7. After login, the person picks **who they are** from the list returned by
   `GET /api/auth/me`. This choice is stored in `localStorage` — a UX
   convenience, not a security boundary. The real boundary is the shared
   password + server-side folder ownership check on every file operation.

## 5. API surface (all under `app/api/`)

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/login` | body `{ password }` → sets cookie |
| POST | `/api/auth/logout` | clears cookie |
| GET | `/api/auth/me` | returns `{ authenticated, familyMembers }` |
| GET | `/api/drive/files?person=Name` | list files in person's folder |
| POST | `/api/drive/upload` | multipart FormData: `person`, `file` |
| GET | `/api/drive/download/[fileId]?person=Name` | streams file back |
| DELETE | `/api/drive/files/[fileId]?person=Name` | deletes a file |
| GET | `/api/drive/storage` | Drive quota usage (used/total) |

All routes run with `export const runtime = "nodejs"` (Drive/JWT libraries
need Node APIs, not the Edge runtime).

## 6. App structure

```
app/
  layout.tsx              fonts, metadata, wraps in <Providers>
  page.tsx                routes: Login / FamilyMemberSelector / Dashboard
  globals.css              Tailwind + warm design-system classes
  api/
    auth/login/route.ts
    auth/logout/route.ts
    auth/me/route.ts
    drive/files/route.ts              GET (list)
    drive/upload/route.ts             POST
    drive/download/[fileId]/route.ts  GET (stream)
    drive/files/[fileId]/route.ts     DELETE
    drive/storage/route.ts            GET
lib/
  auth.ts        session cookie + JWT helpers
  drive.ts        Google Drive service-account logic
  api-client.ts   typed fetch wrapper used by client components
  ui-utils.ts     avatar colors, date/byte formatting
  types.ts        shared TS interfaces
context/
  ThemeContext.tsx   dark/light mode, persisted to localStorage
  AuthContext.tsx    login state, current family member
hooks/
  useToast.tsx       lightweight toast notifications
components/
  Providers.tsx            wraps Theme + Toast + Auth providers
  Login.tsx                 password screen
  FamilyMemberSelector.tsx  "who's this?" picker
  Navbar.tsx                 branding, member switcher, theme toggle, logout
  Dashboard.tsx              main screen: greeting + uploader + file grid
  CameraCapture.tsx          modal: live camera preview, snap, retake
  FileUploader.tsx           drag-and-drop + "choose file" + "use camera"
  FileGrid.tsx                responsive gallery with search
  FileCard.tsx                thumbnail/icon, date, download/delete
  StorageBar.tsx              Drive quota usage bar
  ThemeToggle.tsx              sun/moon switch
```

## 7. Design language (family-friendly)

- Warm coral/sunset primary color (`warm-*`) + soft teal accent (`cove-*`)
  instead of a cold corporate blue.
- Cream background in light mode with soft radial-gradient warmth; deep
  slate in dark mode with the same warm glow, dimmed.
- Rounded `3xl`/`4xl` cards, soft shadows, a friendly `Quicksand` display
  font for headings paired with `Inter` for body text.
- Personal touches: per-person colored avatar initials, a time-of-day
  greeting ("Good morning, Musa 👋"), emoji throughout instead of icon
  fonts, encouraging empty/loading states ("Nothing here yet — snap a
  photo to get started").

## 8. Feature list

Core (requested):
- ✅ Single shared-password login
- ✅ Per-person folder in Google Drive
- ✅ Upload images & PDFs
- ✅ Download files
- ✅ Camera capture → upload (front/back camera flip)
- ✅ Dark / light mode
- ✅ No separate backend — one Next.js + TypeScript app

Extra:
- ✅ Drag-and-drop + multi-file upload with per-file progress bars
- ✅ Image thumbnails, PDF file-type icon
- ✅ Search/filter files by name
- ✅ Storage usage bar (Drive quota)
- ✅ Toast notifications (upload success/fail, delete confirm)
- ✅ Responsive/mobile-first layout
- ✅ Confirm-before-delete dialog
- ✅ Friendly empty state

## 9. Environment variables

See `.env.local.example` in the project root for the full list and
inline explanations: `JWT_SECRET`, `APP_PASSWORD_HASH`, `FAMILY_MEMBERS`,
`DRIVE_ROOT_FOLDER_ID`, `GOOGLE_SERVICE_ACCOUNT_JSON`.

## 10. Build order (tracked here as we went)

1. ✅ Write this plan
2. ✅ Project scaffold (package.json, tsconfig, Tailwind, Next config)
3. ✅ `lib/auth.ts` — JWT session cookie helpers
4. ✅ `lib/drive.ts` — Drive service-account logic (folders, list, upload,
   download, delete, storage)
5. ✅ API routes wired to the above
6. ✅ `lib/api-client.ts` — typed client-side fetch wrapper
7. ✅ Theme + Auth contexts, Toast hook
8. ✅ Login screen, family member selector, navbar
9. ✅ File uploader (drag/drop + camera + progress)
10. ✅ Camera capture component
11. ✅ File grid + card (thumbnails, download, delete, search)
12. ✅ Storage usage bar
13. ✅ Dashboard shell tying it together, with warm/friendly visual design
14. ✅ README with full setup instructions
15. ✅ Zipped for delivery

## 11. Deployment notes

- Works on any Node hosting that supports Next.js (Vercel, Netlify,
  Railway, Render, a home server via `npm run build && npm run start`).
- On Vercel/Netlify: set all `.env.local` variables as project environment
  variables; paste the **whole service-account JSON** into
  `GOOGLE_SERVICE_ACCOUNT_JSON` (don't use a file path in serverless
  environments — there's no persistent filesystem to read from).
- Camera capture (`getUserMedia`) requires **HTTPS** in production
  (localhost is exempt) — all major hosts provide this by default.
