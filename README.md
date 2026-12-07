# Family Vault

Family Vault is a private, self-hostable web vault for family photos and documents. Each family member signs in with their own password and can access only their own Google Drive folder.

The application runs as a single Next.js app. Next.js Route Handlers provide the server API, and configured Google credentials provide Drive access; there is no separate application database or backend service.

## Features

- Per-member bcrypt password hashes stored in server-side environment configuration
- Member-bound HTTP-only session cookies; server routes enforce folder ownership
- Family member folders created and managed in Google Drive
- Drag-and-drop and multi-file upload
- Camera capture with front/back camera switching
- Image thumbnails and document file icons
- Search, download, and confirm-before-delete actions
- Drive storage usage indicator
- Responsive light and dark themes
- TypeScript, React, Next.js App Router, and Tailwind CSS

## Security model

Family Vault is designed for a trusted household, not as a public identity or account-management service.

- Each member selects their name and enters that member's password.
- Password hashes are configured on the server; passwords are not stored in plaintext.
- A session is bound to the authenticated member, and Drive routes reject requests for another member's folder.
- Google credentials remain on the server and are never sent to browser clients.
- The JWT secret, password-hash map, Drive folder ID, and Google credentials are configured through environment variables.

Review [SECURITY.md](SECURITY.md) before deployment. Rotate any credential that has been committed to source control.

## Technology

| Area | Technology |
|---|---|
| Framework | Next.js 14, App Router |
| Language | TypeScript |
| UI | React 18, Tailwind CSS |
| Authentication | bcrypt password hash, signed JWT cookie |
| Storage | Google Drive API with OAuth 2.0 or a Shared Drive service account |
| Deployment | Any Node.js host that supports Next.js |

## Requirements

- Node.js 18.18 or newer
- npm
- A Google Cloud project with Google Drive API enabled
- A Google Drive folder and OAuth credentials for its owner, or a Google Workspace Shared Drive
- HTTPS for browser camera capture in deployed environments

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Google Drive access

For a personal Google account and a folder in **My Drive**, use OAuth. Google service accounts do not have storage quota to own uploaded files in My Drive; sharing a My Drive folder with a service account is not sufficient.

1. Create or select a Google Cloud project.
2. Enable the Google Drive API.
3. Configure the OAuth consent screen and add your Google account as a test user if the app is in Testing mode.
4. Create an OAuth client ID with application type **Desktop app**.
5. Create or select a folder in the Google Drive account you will authorize.
6. Copy the folder ID from the Drive URL:
   `https://drive.google.com/drive/folders/<folder-id>`

For a Google Workspace **Shared Drive**, you can instead use a service account: create the Shared Drive, add the service account as a member with permission to add content, and set `GOOGLE_SERVICE_ACCOUNT_JSON`. Do not use a service account for uploads into a personal My Drive.

### 3. Create local environment settings

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Generate a JWT secret:

```bash
openssl rand -hex 32
```

Create a separate password for each family member:

```bash
npm run hash-member-passwords
```

Enter the exact names used in `FAMILY_MEMBERS`, then enter each member's password when prompted. Password input is hidden. The script prints one `FAMILY_MEMBER_PASSWORD_HASHES` line containing bcrypt hashes; add it to `.env.local` and keep it private. Update the hash map whenever `FAMILY_MEMBERS` changes.

Generate Google OAuth credentials and a refresh token:

```bash
npm run setup-drive-oauth
```

Enter the OAuth client ID and secret when prompted, then open the authorization URL printed in the terminal. Sign in as the Google account that owns the folder and approve Drive access. Copy the three `GOOGLE_OAUTH_*` values printed by the script into `.env.local`.

The OAuth refresh token grants access to the authorized Google account's Drive. Keep it private and server-side. While an external OAuth consent screen is in Testing mode, Google may expire refresh tokens after seven days; configure the consent screen appropriately for ongoing use.

Then set all values in `.env.local`:

| Variable | Description |
|---|---|
| `JWT_SECRET` | Long random value used to sign session JWTs |
| `FAMILY_MEMBERS` | Comma-separated, exact folder/member names |
| `FAMILY_MEMBER_PASSWORD_HASHES` | JSON object mapping each exact member name to its bcrypt hash |
| `DRIVE_ROOT_FOLDER_ID` | Google Drive folder ID |
| `GOOGLE_OAUTH_CLIENT_ID` | OAuth client ID for personal My Drive access |
| `GOOGLE_OAUTH_CLIENT_SECRET` | OAuth client secret |
| `GOOGLE_OAUTH_REFRESH_TOKEN` | Refresh token printed by `npm run setup-drive-oauth` |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Optional alternative for Shared Drives only |

When OAuth variables are configured, the app uses OAuth. Otherwise it falls back to service-account credentials for a Shared Drive. Set `DRIVE_ROOT_FOLDER_ID` to a folder the authorized user (OAuth) or service account (Shared Drive) can access.

### 4. Start the app

```bash
npm run dev
```

Open `http://localhost:3000`.

Camera capture usually requires localhost or HTTPS. For phone testing on a local network, use a trusted development setup; browser support and permissions vary.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run Next.js lint checks |
| `npm run hash-member-passwords` | Generate a bcrypt password hash for every configured member |
| `npm run setup-drive-oauth` | Obtain Google OAuth credentials for Drive access |

## Deployment

1. Push a clean copy of the repository to your source provider.
2. Import the project into a Node.js/Next.js hosting platform.
3. Add `JWT_SECRET`, `FAMILY_MEMBERS`, `FAMILY_MEMBER_PASSWORD_HASHES`, `DRIVE_ROOT_FOLDER_ID`, and either all three `GOOGLE_OAUTH_*` values or `GOOGLE_SERVICE_ACCOUNT_JSON` as secret environment variables.
4. Build and deploy with `npm run build`.
5. Ensure the deployed origin uses HTTPS.

Example for a self-hosted Node.js server:

```bash
npm ci
npm run build
npm run start
```

Never configure Drive credentials as public browser variables or place private credentials in `NEXT_PUBLIC_*` variables.

## Project structure

```text
app/
  api/             Authentication and Google Drive route handlers
  layout.tsx       Application shell and metadata
  page.tsx         Login and dashboard routing
components/        Reusable interface components
context/           Authentication and theme providers
hooks/             Toast notification hook
lib/               Authentication, Drive, API, type, and UI utilities
scripts/           Local setup helpers
public/            Static assets
PROJECT_PLAN.md    Architecture and behavior reference
```

## Architecture notes

- Route handlers run in the Node.js runtime.
- The in-memory Drive-folder cache is process-local and resets on restart.
- Family member names are validated against `FAMILY_MEMBERS` on every Drive operation.
- Download and delete operations verify that a file belongs to the selected member folder.
- The authenticated member is stored in the signed session; the browser cannot switch the session to another member.

See [PROJECT_PLAN.md](PROJECT_PLAN.md) for API routes and implementation design.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request.

Please report security vulnerabilities privately according to [SECURITY.md](SECURITY.md). Do not open public issues for undisclosed vulnerabilities.

## Code of conduct

Participation is governed by [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## License

Licensed under the [MIT License](LICENSE).
