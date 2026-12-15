
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./Enhancements.css";
import App from "./App";
import EnhancementLayer from "./EnhancementLayer";
import LegalPages from "./LegalPages";
import PremiumLayer from "./PremiumLayer";
import AuthLayer from "./AuthLayer";

function Root() {
  return (
    <>
      <App />
      <EnhancementLayer />
      <LegalPages />
      <PremiumLayer />
      <AuthLayer />
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
