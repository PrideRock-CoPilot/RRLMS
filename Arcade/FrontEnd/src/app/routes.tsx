/**
 * Breadcrumbs: Arcade > FrontEnd > src > app > routes
 * Purpose: Define the standalone Arcade frontend routes and keep cabinet navigation explicit.
 * Public contract: Exports the browser router used by the Arcade frontend entrypoint.
 */
import { createBrowserRouter } from "react-router";

import { App } from "./App";
import { ArcadeHubPage } from "./pages/ArcadeHubPage";
import { DeadlineDashPage } from "./pages/DeadlineDashPage";
import { NotFoundPage } from "./pages/NotFoundPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: App,
    children: [
      {
        index: true,
        Component: ArcadeHubPage,
      },
      {
        path: "cabinets/deadline-dash",
        Component: DeadlineDashPage,
      },
      {
        path: "*",
        Component: NotFoundPage,
      },
    ],
  },
]);