# FaceAttend — Face Recognition Attendance System

A corporate-grade, AI-powered attendance management system built with React.

## Quick Start (Mac)

### Option 1 — Run the setup script (easiest)
```bash
bash setup-mac.sh
```
This auto-installs Homebrew, Node.js, dependencies, and launches the app.

### Option 2 — Manual setup
```bash
# Install Node.js if you don't have it (requires Homebrew)
brew install node

# Install dependencies
npm install

# Start the app
npm start
```

The app opens at [http://localhost:3000](http://localhost:3000).

---

## Features

- **Live Face Scanner** — Simulated biometric face recognition with animated camera feed
- **Activity Log** — Real-time table of all scanned entries with timestamps and late/present status
- **Staff Roster** — Full employee directory showing attendance status at a glance
- **KPI Dashboard** — Live counters for total staff, present, on-time, and absent employees
- **Corporate UI** — Professional navy/white design with IBM Plex fonts

## Project Structure

```
face-attendance/
├── public/
│   └── index.html          # HTML entry point
├── src/
│   ├── App.jsx             # Main application (all components)
│   ├── index.js            # React root render
│   └── index.css           # Global base styles
├── setup-mac.sh            # One-click Mac setup script
├── package.json
└── README.md
```

## Build for Production

```bash
npm run build
```

Output goes to `build/` — deploy to Netlify, Vercel, or any static host.

## Extending with Real Face Recognition

| Library | Use Case |
|---|---|
| [face-api.js](https://github.com/justadudewhohacks/face-api.js) | In-browser face detection & recognition |
| [TensorFlow.js](https://www.tensorflow.org/js) | Custom ML models in the browser |

### Key steps:
1. `npm install face-api.js`
2. Load models from `/public/models/`
3. Replace simulated scan in `App.jsx` with real webcam via `getUserMedia()`
4. Match detected face descriptors against enrolled staff profiles

## Add New Employees

Edit the `STAFF` array in `src/App.jsx`:

```js
{ id: 7, name: "New Employee", role: "Engineer", dept: "Engineering",
  emp: "EMP-1070", avatar: "NE", color: "#2563eb" }
```

## License

MIT
