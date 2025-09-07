# Song List (HTML/CSS/JS + Firebase)

A minimal, production-ready web app to save song titles with Google Sign-In. Features real-time updates, add/edit/delete, case-insensitive duplicate prevention, loading indicators, sticky controls, client-side search with debounce, and mobile-first responsive UI.

## Features

- Google Sign-In via Firebase Authentication
- Real-time song list using Firestore listeners
- Add/Edit/Delete song titles
- Case-insensitive duplicate check using a normalized field
- Global loading overlay for async operations
- Sticky controls bar with separate Add and Search sections
- Client-side search with debounce for smooth filtering
- Mobile-first responsive UI with safe-area support


## Tech Stack

- Pure HTML, CSS, JavaScript (no frameworks)
- Firebase Web SDK v9 modular (Auth + Firestore)
- Firestore Security Rules with data validation


## Project Structure

- `index.html` — Markup, English UI labels, sticky controls
- `styles.css` — Mobile-first responsive styles, input groups, sticky safe-area
- `app.js` — Auth, Firestore real-time sync, CRUD, duplicate check, search debounce, loading overlay


## Getting Started

- GitHub Pages documentation:
    - https://docs.github.com/pages
    - https://docs.github.com/pages/getting-started-with-github-pages/creating-a-github-pages-site
 
[![View on GitHub Pages](https://img.shields.io/badge/View%20Demo-GitHub%20Pages-blue)](https://trongnhan73.github.io/list-name-song/)

## Data Model

- Collection per user: `users/{uid}/songs`
- Document fields:
    - `name`: string (original title)
    - `nameLower`: string (lowercased title for case-insensitive checks)
    - `createdAt`: `serverTimestamp()`





### Uniqueness note

- Rules can’t enforce cross-document uniqueness by field. For stronger guarantees, consider using document ID = `nameLower`; on rename, create the new document and delete the old one in a batch/transaction.


## Accessibility and UX

- Clear labels (“Add Song”, “Search”) and concise English microcopy
- Touch targets ≥ 44px and 16px font-size on mobile
- Sticky controls with safe-area padding for iOS notches
- Debounced search for smooth filtering


## Troubleshooting

- If Google Sign-In fails, ensure the GitHub Pages domain is added to Authorized domains in Firebase Authentication
- If modules fail to load locally, serve over HTTP(S) using a simple static server (not `file://`)




## License

MIT

## Acknowledgements

Firebase Web SDK and community best practices around search UX and mobile-friendly touch targets
