import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <App />
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 4500,
              style: {
                borderRadius: "14px",
                border: "1px solid var(--theme-border)",
                background: "var(--theme-card)",
                color: "var(--theme-text)",
                fontSize: "13px",
                fontWeight: 600,
                boxShadow: "0 14px 32px var(--theme-shadow)",
                padding: "12px 16px",
              },
              success: {
                iconTheme: {
                  primary: "var(--theme-green-light)",
                  secondary: "var(--theme-green-soft)",
                },
              },
              error: {
                style: {
                  border: "1px solid var(--theme-accent-border)",
                  background: "var(--theme-accent-soft)",
                  color: "var(--theme-accent-text)",
                },
                iconTheme: {
                  primary: "#f28c28",
                  secondary: "var(--theme-accent-soft)",
                },
              },
            }}
          />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
