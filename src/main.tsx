import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Button } from "./design-system";
import "./design-system/global.css";

const container = document.getElementById("root");
if (!container) {
  throw new Error("Root element #root not found");
}

createRoot(container).render(
  <StrictMode>
    <h1>Run-IQ</h1>
    <Button disabled>Das Spiel folgt bald</Button>
  </StrictMode>,
);
