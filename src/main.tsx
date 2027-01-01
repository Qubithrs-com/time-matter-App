import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { installMobileApiFetch } from "./lib/api";
import { App } from "./App";

installMobileApiFetch();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
