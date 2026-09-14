# 🏡 Family Vault

A cozy, private web app for your family's photos and documents — backed by
**your own Google Drive**. One shared password, a folder per person, camera
capture built in, dark & light mode. Built with **Next.js 14 + TypeScript**
— no separate backend server to run or host.

See [`PROJECT_PLAN.md`](./PROJECT_PLAN.md) for the full architecture and
business logic.

---

## 1. What you'll need

- Node.js 18.18+ installed
- A Google account (this becomes where all files are stored)
- ~10 minutes for the one-time Google Cloud setup below

## 2. Google Cloud setup (one time)

1. Go to [console.cloud.google.com](https://console.cloud.google.com/) and
   create a new project (or use an existing one).
2. Go to **APIs & Services → Library**, search for **Google Drive API**,
   and click **Enable**.
3. Go to **APIs & Services → Credentials → Create Credentials → Service
   Account**. Give it any name (e.g. `family-vault`). You don't need to
   grant it project roles — click through to **Done**.
4. Click into the new service account → **Keys** tab → **Add Key → Create
   new key → JSON**. This downloads a `.json` file — keep it safe, it's a
   credential.
5. Open that JSON file and copy the `client_email` value (looks like
   `family-vault@your-project.iam.gserviceaccount.com`).
6. In your **normal Google Drive** (the one you want files stored in),
   create a folder — e.g. `Family Vault`. Right-click it → **Share** →
   paste the service account's email → give it **Editor** access → Send.
7. Open that folder in Drive and copy its ID from the URL:
   `https://drive.google.com/drive/folders/`**`THIS_PART_IS_THE_ID`**

## 3. Configure the app

```bash
cp .env.local.example .env.local
```

Open `.env.local` and fill in:

| Variable | Value |
|---|---|
| `JWT_SECRET` | any long random string (e.g. run `openssl rand -hex 32`) |
| `APP_PASSWORD_HASH` | see below — don't type a plain password here |
| `FAMILY_MEMBERS` | comma-separated names, e.g. `Mom,Dad,Zainab,Musa` |
| `DRIVE_ROOT_FOLDER_ID` | the folder ID from step 7 above |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | paste the **entire contents** of the JSON key file as one line |

To generate the password hash:

```bash
npm install
npm run hash-password
```

It will ask you to type the shared family password once, then print a line
like `APP_PASSWORD_HASH=$2a$10$...` — paste that into `.env.local`.

## 4. Run it locally

```bash
npm install   # if you haven't already
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Log in with your
shared password, pick a family member, and start uploading.

> **Camera tip:** to test the camera from your phone, run `npm run dev` and
> visit your computer's local network IP (e.g. `http://192.168.1.5:3000`)
> from your phone — camera access needs HTTPS in production but is allowed
> over plain HTTP on `localhost` and, in most mobile browsers, on the same
> local network during development.

## 5. Deploy it

Any Node/Next.js host works (Vercel is easiest):

1. Push this project to a GitHub repo.
2. Import it into [Vercel](https://vercel.com/new).
3. Add every variable from `.env.local` as a **Project Environment
   Variable** in Vercel's dashboard. For `GOOGLE_SERVICE_ACCOUNT_JSON`,
   paste the full JSON (not a file path — serverless hosts don't have a
   persistent filesystem to read a key file from).
4. Deploy. Camera capture will work automatically since Vercel serves over
   HTTPS.

## 6. Project structure

```
app/                Next.js App Router: pages + API routes
lib/                 Auth, Google Drive service, shared types/utilities
context/              Theme + Auth React contexts
hooks/                Toast notifications
components/           All UI components
PROJECT_PLAN.md        Full architecture & business-logic reference
.env.local.example     Every environment variable, explained
```

## 7. How security works, in plain terms

- Everyone shares **one password** — there's no per-person login.
- After entering it, the app remembers you're "in" for 7 days via a secure,
  httpOnly cookie (JavaScript on the page can't read it, which protects
  against many common attacks).
- Picking a family member's name is just a personal shortcut — it's *not*
  a second password. Anyone who knows the shared password can see any
  folder. This app is meant for a trusted household, not strangers.
- The app itself is the only thing that ever talks to Google — family
  members never see a Google login screen, and nobody needs a Google
  account of their own.

## 8. Troubleshooting

- **"APP_PASSWORD_HASH not set"** — you skipped `npm run hash-password`,
  or forgot to paste the result into `.env.local`.
- **"GOOGLE_SERVICE_ACCOUNT_JSON is not set"** — make sure you pasted the
  full JSON key (starts with `{"type": "service_account", ...`) as a
  single line, with no line breaks.
- **Files don't appear / "Unknown family member"** — double check the name
  you're uploading as matches an entry in `FAMILY_MEMBERS` exactly
  (case-sensitive).
- **Camera doesn't open** — most browsers block camera access outside of
  `localhost` or HTTPS. Deploy the app or use `localhost` while testing.
