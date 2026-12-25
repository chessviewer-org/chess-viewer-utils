# Security Policy

## Supported versions

| Version | Security updates |
|---------|------------------|
| 0.1.x   | Yes |

Before 1.0, only the latest `0.x` minor receives fixes.

## Security properties

`problemist` has **no runtime dependencies**, makes no network requests and needs no DOM. Its security surface is the text it parses and the markup it produces:

- FEN is capped at 93 characters (`MAX_FEN_LENGTH`), Fairy FEN and Popeye documents have their own bounded limits (`MAX_FFEN_LENGTH`, `MAX_POSITION_LENGTH`, `MAX_COMPOSITION_LENGTH`), and PGN input size and variation depth are bounded, all before any parsing.
- Malformed input is rejected with a named error instead of being partially accepted.
- SVG output escapes every attribute and text value, and colours are validated with `sanitizeHexColor()`, so diagrams can be embedded in HTML.
- LaTeX output escapes user text with `escapeLatex()` and rejects FEN that could inject commands.

## Reporting a vulnerability

**Do not open a public GitHub issue for security vulnerabilities.**

1. Go to the [Security tab](https://github.com/chessviewer-org/problemist/security).
2. Click **Report a vulnerability**.
3. Fill in the private advisory form.

### What to include

- Type of vulnerability (XSS, LaTeX injection, ReDoS, unbounded input and so on)
- Affected version and function
- Steps to reproduce with a minimal code snippet
- Potential impact

### Response timeline

| Stage | Target |
|-------|--------|
| Initial acknowledgment | ≤ 48 hours |
| Severity assessment | ≤ 5 business days |
| Fix and patch release | ≤ 10 business days for high or critical |
| Public disclosure | After the patch is released |

## Development dependencies

Development dependencies are monitored by [Dependabot](.github/dependabot.yml) and `npm audit`. They are never shipped: the published package contains only `dist/`, the README, the changelog, the licence and the third-party notices.
