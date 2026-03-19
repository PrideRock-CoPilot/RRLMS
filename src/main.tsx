import { createRoot } from "react-dom/client";
import App from "./app/App";
import { AppThemeProvider } from "./app/components/AppThemeProvider";
import "./styles/index.css";

createRoot(document.getElementById("root")!).render(
  <AppThemeProvider>
    <App />
  </AppThemeProvider>,
);
