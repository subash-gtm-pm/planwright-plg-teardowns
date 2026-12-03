# Security

Planwright is a static site. It has no accounts, no database, and no server-side execution in production. GitHub Pages (or any static host) serves the built `dist` folder.

## What to report

- A cross-site scripting bug in the simulator or the markdown renderer.
- A dependency vulnerability that is exploitable from the built site.
- Accidental inclusion of a secret. None are required to build or run this project.

## What not to report

- The fact that vendor prices can change. That is a data-freshness issue. Open a bug with the new public URL.
- Missing enterprise prices. Those are intentionally absent.

## How to report

Open a private security advisory on the GitHub repository if the host supports it, or a bug issue if the problem is already visible in the public code and is not actively exploitable. Please include a reproduction and the version from `package.json`.

There is no bug bounty.
