# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| `master` / latest | :white_check_mark: |

This project is under active development. Security fixes are applied to the
default branch.

## Reporting a Vulnerability

Please **do not** open a public issue for security vulnerabilities.

Preferred options:

1. Use [GitHub Private Vulnerability Reporting](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability) if enabled on this repository.
2. Otherwise, contact the maintainers privately via the contact method listed on the repository profile.

Please include:

- A short description of the issue
- Steps to reproduce
- Potential impact
- Any suggested fix (optional)

We aim to acknowledge reports within **7 days** and provide a remediation plan
or fix timeline when possible.

## Security Notes for Self-Hosters

- Never commit real `.env` files or secrets.
- Rotate `SESSION_SECRET` before production use.
- Prefer HTTPS (`COOKIE_SECURE=true`) in production.
- Treat Douyin cookies and other third-party credentials as secrets.
- Back up the SQLite file (`kidwatch.db`) regularly; on Azure Web App, mount
  persistent storage at `/data` so the database survives restarts.
- Keep database files and backups off public URLs.
