# Contributing to ContribHub

Thank you for your interest in contributing to **ContribHub**! This is a client-side web application that helps developers discover beginner-friendly open-source issues across CNCF/LF foundations and top GitHub repositories. Contributions — bug fixes, feature additions, documentation improvements — are all welcome.

## Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [How to Contribute](#how-to-contribute)
3. [Bug Reports](#bug-reports)
4. [Feature Requests](#feature-requests)
5. [Pull Requests](#pull-requests)
6. [Development Setup](#development-setup)
7. [Style Guide](#style-guide)

## Code of Conduct

By participating, you are expected to uphold our [Code of Conduct](CODE_OF_CONDUCT.md). Please report unacceptable behavior to the maintainers.

## How to Contribute

- Check [open issues](https://github.com/Dasmat13/contrib-hub/issues) for tasks labeled `good first issue` or `help wanted`.
- If you plan to work on a larger change, please **open an issue first** to discuss scope and avoid duplicate effort.

## Bug Reports

Use the [Bug Report](https://github.com/Dasmat13/contrib-hub/issues/new?template=bug_report.md) issue template. Include:
- Steps to reproduce
- Expected vs actual behavior
- Browser / OS version
- Screenshots if relevant

## Feature Requests

Use the [Feature Request](https://github.com/Dasmat13/contrib-hub/issues/new?template=feature_request.md) issue template. Describe the user value, alternatives considered, and a rough implementation plan if possible.

## Pull Requests

1. Fork the repo and create your branch from `main`.
2. Make your changes (no build step required — pure HTML/CSS/JS).
3. Test locally by opening `index.html` or serving via any static server (e.g. `python3 -m http.server 8000`).
4. Keep commits atomic and descriptive.
5. Open a PR and reference the issue (e.g. `Closes #4`).

## Development Setup

### Prerequisites
- Any modern web browser
- Any basic static HTTP server (Python `http.server`, `serve`, `npx serve`, etc.)

### Run Locally
```bash
cd contrib-hub
python3 -m http.server 8000
# Open http://localhost:8000
```

## Style Guide

- **Architecture:** Keep everything vanilla (no frameworks, no bundlers).
- **CSS:** Match the existing Neobrutalist aesthetic. Use CSS custom properties where sensible.
- **JS:** Use modern ES6+ syntax. Keep functions small and focused.
- **Commits:** Use clear, present-tense messages (e.g. `Add language filter dropdown`).

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
