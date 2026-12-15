
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./Enhancements.css";
import App from "./App";
import EnhancementLayer from "./EnhancementLayer";
import LegalPages from "./LegalPages";

function Root() {
  return (
    <>
      <App />
      <EnhancementLayer />
      <LegalPages />
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
