# Mini AI-HRMS — Frontend

React SPA for the Mini AI-HRMS platform: organization and employee authentication, dashboard analytics, employee and task management, Kanban boards, optional MetaMask wallet linking, and optional on-chain task logging.

---

## Tech Stack

| Category      | Technology                          |
|---------------|-------------------------------------|
| **Framework** | React 18                            |
| **Build**     | Vite 5                              |
| **Routing**   | React Router v6                     |
| **Styling**   | Tailwind CSS 3                      |
| **HTTP**      | Axios                               |
| **Wallet**    | ethers.js (MetaMask)                |

No UI component library: custom design system with Tailwind (Syne + Source Sans 3, emerald primary, shared components in `src/components/ui/`).

---

## Prerequisites

- **Node.js** 18+
- **npm** (or yarn/pnpm)
- Backend API running (see [root README](../README.md) for backend setup)
- **MetaMask** browser extension (optional; only needed for wallet linking)

---

## Installation

```bash
cd frontend
npm install
```

---

## Environment Variables

Create a `.env` file in the frontend root (see `.env.example`).

| Variable        | Required | Description |
|-----------------|----------|-------------|
| `VITE_API_URL`  | No       | Backend base URL when frontend is deployed. **Leave unset for local dev**: Vite proxies `/api` to `http://localhost:3000`. When set, the app calls `{VITE_API_URL}/api/...` (e.g. `https://your-backend.onrender.com`). No trailing slash. |

**Examples**

- **Local development** (backend on localhost:3000): leave `VITE_API_URL` unset or empty.
- **Deployed frontend** (e.g. Vercel) talking to deployed backend (e.g. Render):
  ```env
  VITE_API_URL=https://your-backend.onrender.com
  ```

---

## Scripts

| Command         | Description |
|-----------------|-------------|
| `npm run dev`   | Start Vite dev server at **http://localhost:5173**. Proxies `/api` to backend. |
| `npm run build` | Production build; output in `dist/`. |
| `npm run preview` | Serve the production build locally. |

---

## Project Structure

```
frontend/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable components
│   │   ├── ui/             # Design system (Button, Card, Input, Badge, Label, Select)
│   │   ├── Layout.jsx      # App shell (sidebar / top bar, nav, user)
│   │   ├── RootOrLayout.jsx # Landing vs app layout + auth redirect
│   │   ├── KanbanBoard.jsx # Drag-and-drop Kanban (by status / by assignee)
│   │   ├── FloatingActionButton.jsx # Bottom-right quick actions
│   │   ├── EmployeeModal.jsx
│   │   ├── TaskModal.jsx
│   │   └── HomeRedirect.jsx
│   ├── context/
│   │   ├── AuthContext.jsx # Auth state, login/logout, user type
│   │   └── ToastContext.jsx # Bottom-right toast notifications
│   ├── hooks/
│   │   └── useMetaMask.js  # MetaMask connect/disconnect, account, chain
│   ├── pages/
│   │   ├── Landing.jsx     # Public landing
│   │   ├── Login.jsx       # Org / employee login, password setup
│   │   ├── Register.jsx    # Organization registration
│   │   ├── Dashboard.jsx   # Admin analytics (metrics, charts, top performers)
│   │   ├── Employees.jsx   # Admin: list, add/edit/delete, wallet link
│   │   ├── Tasks.jsx       # Admin: table + Kanban (by status / by assignee)
│   │   ├── MeTasks.jsx     # Employee: my tasks (table + Kanban)
│   │   └── MyProfile.jsx   # Employee: profile, wallet link
│   ├── services/           # API clients
│   │   ├── api.js          # Axios instance, base URL, auth header, 401 handling
│   │   ├── authService.js
│   │   ├── dashboardService.js
│   │   ├── employeeService.js
│   │   ├── taskService.js
│   │   └── meService.js
│   ├── utils/
│   │   └── constants.js    # TASK_STATUS, TASK_PRIORITY, labels
│   ├── App.jsx             # Routes, protected/public wrappers
│   ├── main.jsx            # React root, providers (Auth, Toast)
│   └── index.css           # Tailwind + design tokens, component classes
├── .env.example
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
├── vercel.json             # SPA rewrites for Vercel
└── README.md               # This file
```

---

## Features

### Authentication

- **Organizations**: Register (name, email, password), then sign in. JWT stored in `localStorage`; `AuthContext` provides `user`, `userType`, `login`, `logout`.
- **Employees**: Sign in with organization email + personal email; first time can set password. `loginAsEmployee` stores org + employee in context.
- **Protected routes**: Logged-in users only; unauthenticated users are redirected to `/login`. Public routes: `/`, `/login`, `/register`.

### Landing & Layout

- **Landing** (`/`): Public marketing page; “Sign in” and “Get started” (register). Logged-in users are redirected to dashboard or My Tasks.
- **App layout**: Sidebar (desktop) or top bar (mobile) with nav, user name, and Sign out. **Floating Action Button (FAB)** at bottom-right: quick links (Dashboard, Tasks, Create task, Employees for admin; My Tasks, My Profile for employee).

### Dashboard (Admin)

- **Key metrics**: Total/active employees, tasks assigned/completed, completion rate, average productivity score. Some cards link to Employees.
- **Analytics**: Productivity overview (completion % and avg score bars), Top performers list. Data from `GET /api/dashboard`.

### Employees (Admin)

- Paginated table: name, email, role, department, wallet, productivity score, actions (Edit, Delete).
- **Add / Edit**: Modal form (name, email, role, department, skills, password). Create/update via API.
- **Wallet**: “Connect MetaMask” and “Link this wallet” to associate an employee with a wallet address (optional, for Web3 logging).

### Tasks (Admin)

- **Table view**: Title, assignee, score, priority, status, on-chain, Edit. Status and assignee editable.
- **Kanban view**:
  - **By status**: Columns Assigned → In progress → Completed. Drag a task to another column to update status; dropdown on card also updates status.
  - **By assignee**: Columns = Unassigned + one per employee. Drag a task into an employee column to reassign. Employee’s “My Tasks” and progress update via API.
- **Create / Edit task**: Modal (assignee, title, description, priority). FAB “Create task” can open create modal via `/tasks?openCreate=1`.

### My Tasks (Employee)

- Table or Kanban by status. Change status via dropdown or by dragging to another column. Updates go through `PATCH /me/tasks/:id` (status). Progress/completion reflected on admin dashboard.

### My Profile (Employee)

- View name, email, role, department, productivity score, wallet. “Connect MetaMask & link” / “Link this wallet” to link profile to wallet.

### Toasts

- **ToastContext** and **ToastProvider**: `showToast(message, type?)` with `type` `'success'` or `'error'`.
- Toasts appear at **bottom-right** (above the FAB), auto-dismiss after a few seconds.
- Used for: task/employee create or update, status update, task reassigned, employee removed, wallet linked.

---

## API Integration

- **Base URL**: If `VITE_API_URL` is set, requests go to `{VITE_API_URL}/api`. Otherwise requests use `/api` and Vite proxies to the backend (see `vite.config.js`).
- **Auth**: `api.js` attaches `Authorization: Bearer <token>` from `localStorage` on every request. On 401, token and user are cleared and `auth:logout` is dispatched so the app can redirect to login.
- **Services**: `authService`, `dashboardService`, `employeeService`, `taskService`, `meService` use the shared Axios instance.

---

## Deployment (Vercel)

1. Build: `npm run build` (output in `dist/`).
2. **Vercel**: Connect the repo, set root to `frontend`, use default build command and output directory (`dist`). Add environment variable `VITE_API_URL` to your backend URL (e.g. Render).
3. **SPA**: `vercel.json` rewrites all routes to `/index.html` so client-side routing works.

---

## Design System (Tailwind)

- **Fonts**: Syne (display/headings), Source Sans 3 (body). Loaded via Google Fonts in `index.html`.
- **Colors**: Primary = emerald scale; neutrals = stone; semantic tokens in `tailwind.config.js` (e.g. `surface`, `ink`).
- **Components**: `.card`, `.card-hover`, `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.input-base`, `.label`, `.badge-*`, `.page-title`, `.page-subtitle` in `index.css`. Reusable React components in `src/components/ui/`.

---

## Browser Support

- Modern browsers (ES modules, fetch). MetaMask features require an environment where the MetaMask extension is available.

---

## License

See the root repository license.
