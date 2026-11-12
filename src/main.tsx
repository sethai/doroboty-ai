import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./features/prototype/app";
import "./app/globals.css";
createRoot(document.getElementById("root")!, {
  // Error messages may quote private scenario text; keep the console generic.
  onCaughtError: () => console.error("Render error: recovery screen shown."),
}).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
