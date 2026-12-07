# Security Policy

## Supported versions

Security fixes are applied to the latest source on the default branch. Released versions and tags, if added, will be documented separately.

## Reporting a vulnerability

Please do not open a public issue for an unresolved security vulnerability.

Report suspected vulnerabilities privately through the repository's private security-advisory process or to the repository maintainer listed on the project page. Include:

- A clear description and impact
- Steps to reproduce or a proof of concept
- Affected versions or commits
- Suggested remediation, if available
- Relevant logs or screenshots without credentials or personal files

After review, the maintainer will acknowledge the report and coordinate disclosure when possible.

## Secret handling

Never commit:

- Google service-account JSON or private keys
- Google OAuth client secrets or refresh tokens
- JWT secrets
- Family member password hashes
- Production Drive folder IDs
- Personal or family files

If a credential is committed, revoke or rotate it immediately. Then remove the secret from repository history before publishing or continuing distribution.

## Deployment guidance

- Use HTTPS in production.
- Use a unique, strong password for each family member.
- Store one bcrypt hash per member in `FAMILY_MEMBER_PASSWORD_HASHES`; never store plaintext passwords.
- Store environment variables with the hosting provider's secret mechanism.
- Keep OAuth refresh tokens and service-account keys server-side; do not share them through tickets, screenshots, logs, or public examples.
- For personal My Drive uploads, use OAuth. Service accounts have no storage quota; use them only with Shared Drives.
- Review Google Cloud audit and sharing settings regularly.
