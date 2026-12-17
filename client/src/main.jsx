import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 4500,
            style: {
              borderRadius: "14px",
              border: "1px solid #e2eee5",
              background: "#ffffff",
              color: "#163a2a",
              fontSize: "13px",
              fontWeight: 600,
              boxShadow: "0 12px 30px rgba(22, 58, 42, 0.12)",
              padding: "12px 16px",
            },
            success: {
              iconTheme: {
                primary: "#15803d",
                secondary: "#dcfce7",
              },
            },
            error: {
              style: {
                border: "1px solid #fecdd3",
                background: "#fff1f2",
                color: "#9f1239",
              },
              iconTheme: {
                primary: "#e11d48",
                secondary: "#ffe4e6",
              },
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
