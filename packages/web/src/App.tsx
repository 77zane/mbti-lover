import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AppShell } from "./foundation/layout/app-shell";
import { RequireAuth, SessionProvider } from "./foundation/session/session";
import { HubPage } from "./pages/hub/hub-page";
import { LoginPage } from "./pages/login/login-page";

/**
 * Composition root: wires providers + the route table. This is the one place allowed
 * to reach across layers (foundation + pages), so the route table — which references
 * pages (L3) — lives here, not in foundation (L1 may not import L3).
 */
const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: <RequireAuth />, // everything below requires a session
    children: [{ element: <AppShell />, children: [{ path: "/", element: <HubPage /> }] }],
  },
]);

export function App() {
  return (
    <SessionProvider>
      <RouterProvider router={router} />
    </SessionProvider>
  );
}
