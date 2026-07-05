# ContribHub

ContribHub is a client-side web application designed to help developers discover high-quality, beginner-friendly open-source issues. It acts as an aggregator for "Good First Issues" and "Help Wanted" tags across both curated CNCF/LF foundations and the most popular global repositories on GitHub.

## Features

- **Global Issue Aggregation:** Concurrently fetches live issues from a curated list of CNCF/LF projects (Kubernetes, Envoy, Keycloak, etc.) alongside any global GitHub repository with over 5,000 stars.
- **Dynamic Filtering:** 
  - Filter by Foundation (CNCF, LF AI, Top GitHub).
  - Filter by Status (Available, Has PRs/Taken, Bookmarked).
  - Filter by Programming Language (Go, TypeScript, Java, C++, Python, Rust).
  - Filter by Project (Dynamically generated list based on fetched results).
- **Persistent Bookmarking:** Save issues directly to your browser's local storage to build a personal backlog of tasks to tackle.
- **UI State Persistence:** Your search queries and active filters are saved locally, ensuring you don't lose context upon page refresh.
- **Rate Limit Handling:** Built-in capability to accept a GitHub Personal Access Token to drastically increase your hourly API request limit from 60 to 5,000.
- **Language Detection:** Implements a heuristic algorithm to parse issue labels and correctly identify the programming language, even when the GitHub Search API omits repository metadata.

## Design Aesthetic (Neobrutalism)

The UI was heavily customized to fit a modern **Neobrutalist** design system:
- High contrast, unshaded primary colors (Bright Yellow, Red, Blue, Green).
- Hard black borders (`3px solid #000`) and flat black offset shadows (`5px 5px 0px #000`).
- Bold, utilitarian typography using **Space Grotesk** for headers and **JetBrains Mono** for technical tags.
- Tactile interactive elements that physically "depress" when clicked (translating X/Y and reducing shadow offset).
- A subtle radial grid background texture to emphasize the raw, structured feel.

## Tech Stack

ContribHub is built entirely with vanilla web technologies to ensure maximum performance and simplicity:
- **HTML5:** Semantic layout and structure.
- **CSS3:** Custom variables, CSS Grid/Flexbox, and pure CSS Neobrutalist styling.
- **Vanilla JavaScript (ES6+):** Asynchronous API fetching (`fetch`), DOM manipulation, Event Delegation, and `localStorage` integration. No external frameworks or bundlers are required.

## How to Run

Because it uses standard web technologies, you can run it using any basic local HTTP server.

```bash
# Clone or navigate to the directory
cd contrib-hub

# Start a local python web server
python3 -m http.server 8000

# Open your browser
http://localhost:8000
```
