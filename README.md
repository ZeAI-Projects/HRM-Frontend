# ZeKA HR Management — Frontend

React 18 + TypeScript + Vite frontend implementing the ZeKA Employee Workspace from the design specifications in `visuals/`.

## Implemented Modules

- **Authentication (SSO)**: Split brand showcase + Single Sign-On login card with HR support modal (`02_Emp - SSO.svg`, `03_Emp - SSO.svg`).
- **Module 1: Dashboard**:
  - Persistent header navigation with dropdown submenus (`Leave & Permission`, `Performance`, `Recruitment`, `General`), light/dark theme toggle, notifications popover, and user profile/logout popover (`09`, `10`, `10.1`).
  - Interactive attendance clock-in / take break / end break / clock-out workflow across all 4 dashboard states (`05`, `06`, `07`, `08`).
  - KPI cards, Attendance Hours bar chart (`Last 5 days`, `Last 3 months`, `Last 12 months`), Attendance Summary donut chart, Work Schedule Insights, Announcements preview, Upcoming Holidays, and Team Birthdays carousel.
- **Module 2: Leaves & Permissions**:
  - Leave balance cards and searchable/filterable, paginated leave, permission, and WFH request lists (`11`–`13`, `17`–`20`, `24`, `26`–`27`, `31`).
  - Leave, permission, and WFH application forms with validation, review/confirmation, submission states, and approval progress (`14`–`16`, `21`–`23`, `28`–`30`).
  - Request detail pages with approval history and pending-request cancellation (`25`, `32`).
  - Mock request data persists in browser storage and is served through the shared API client.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run in development mode (uses built-in mock API responses in `src/services/api/endpoints.ts`):
   ```bash
   npm run dev
   ```
3. Run typecheck, lint, tests, and production build:
   ```bash
   npm run lint
   npm run test
   npm run build
   ```

## Connecting a Real Backend API

Copy `.env.example` to `.env` and configure:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

In production builds (`import.meta.env.DEV === false`), `apiClient` in `src/services/api/client.ts` automatically issues HTTP requests against `VITE_API_BASE_URL`.
