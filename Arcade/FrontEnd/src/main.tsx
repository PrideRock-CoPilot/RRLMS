/**
 * Breadcrumbs: Arcade > FrontEnd > src > main
 * Purpose: Bootstrap the standalone Arcade frontend application.
 * Public contract: Mounts the Arcade router into the browser DOM root.
 */
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";

import { router } from "./app/routes";
import "./app/app.css";

createRoot(document.getElementById("root")!).render(<RouterProvider router={router} />);