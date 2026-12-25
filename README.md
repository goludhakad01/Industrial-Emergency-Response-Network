# FactorySafe — Industrial Emergency Response Network

**FactorySafe** is a modern, responsive web application designed for manufacturing plants and industrial repair technicians. It enables factories experiencing critical equipment breakdowns to submit emergency repair requests and immediately match with certified nearby technicians—minimizing costly production downtime.

## Key Features

- **Home Overview (`index.html`)**: Live network KPIs (active emergencies, available technicians, average response ETA, resolved incidents) and recent breakdown activity.
- **Factory Owner Dashboard (`factory-dashboard.html`)**: Manage all plant breakdown requests, filter by status (`Pending`, `Assigned`, `In Progress`, `Completed`), and dispatch or resolve incidents.
- **Technician Dashboard (`technician-dashboard.html`)**: View certified technician rosters, toggle availability (`Available` / `Off Duty`), and update active field job statuses.
- **Emergency Repair Request Module (`emergency-request.html`)**: Validated intake form capturing Factory Name, Location, Contact Number, Machine Type, Required Technician Skill, Emergency Level (`Critical`, `High`, `Medium`, `Low`), and Breakdown Description, with unique Request ID generation.
- **Technician Matching Engine (`matching-results.html`)**: Ranks technicians by skill match, zone proximity, and availability with one-click dispatch.
- **Zero-Backend Persistence**: Powered by browser `localStorage` with realistic pre-seeded data.

## Tech Stack

- **HTML5**
- **CSS3** (Custom industrial theme: Blue, White, Dark Grey, responsive sidebar & grid layout)
- **Vanilla JavaScript**
- **Browser `localStorage`**

## Project Structure

```text
industrial-emergency-response-network/
├── index.html                  # Home page & live network overview
├── factory-dashboard.html      # Factory owner dashboard
├── technician-dashboard.html   # Technician roster & field job updates
├── emergency-request.html      # Emergency repair request intake form
├── matching-results.html       # Technician matching & dispatch page
├── css/
│   └── styles.css              # Industrial design system & responsive styles
├── js/
│   ├── storage.js              # LocalStorage data store & seed data
│   └── app.js                  # Shared UI helpers, sidebar toggle, & badges
└── README.md
```

## Running Locally

1. **Direct Browser Open**:
   Open `index.html` directly in any modern browser (Chrome, Edge, Firefox).

2. **Local HTTP Server (Optional)**:
   ```bash
   cd industrial-emergency-response-network
   python -m http.server 8080
   ```
   Then open `http://localhost:8080/index.html`.
