# Contributing to Family Vault

Thank you for helping improve Family Vault. Contributions should be secure, reproducible, and focused on the project.

## Before you start

- Check existing issues and pull requests for an active discussion.
- Open an issue for significant behavior or architecture changes before implementation.
- Do not include credentials, Drive IDs, passwords, personal files, or real family data in reports or commits.

## Development setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Configure `.env.local` using test credentials and a dedicated, non-production Google Drive folder.

## Making changes

1. Create a focused branch.
2. Keep changes small and consistent with the existing App Router structure.
3. Follow TypeScript strict-mode conventions.
4. Add or update focused tests where test infrastructure exists.
5. Update documentation directly affected by the change.
6. Run the relevant validation commands before submitting.

```bash
npm run lint
npm run build
```

## Pull requests

Include:

- A clear summary of the problem and solution
- Steps to reproduce for bug fixes
- Screenshots or a short recording for user-facing UI changes
- A list of validation commands run
- Any environment or migration requirements

Keep unrelated refactors out of the pull request.

## Security

Do not report vulnerabilities in public issues. Follow [SECURITY.md](SECURITY.md).
