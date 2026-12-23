import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Screen, Stack } from "./design-system";
import "./design-system/global.css";

const container = document.getElementById("root");
if (!container) {
  throw new Error("Root element #root not found");
}

createRoot(container).render(
  <StrictMode>
    <Screen>
      <Stack gap="4">
        <h1>Run-IQ</h1>
        <p>Das Spiel folgt bald.</p>
      </Stack>
    </Screen>
  </StrictMode>,
);
