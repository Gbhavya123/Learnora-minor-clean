import { createRoot } from "react-dom/client";
import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "./App.tsx";
import "./index.css";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

// Validate Google Client ID
if (!GOOGLE_CLIENT_ID) {
    console.error("⚠️ VITE_GOOGLE_CLIENT_ID is not set in environment variables!");
    console.error("Please add VITE_GOOGLE_CLIENT_ID to your frontend/.env file");
    console.error("See FIX_GOOGLE_OAUTH_403.md for setup instructions");
}

if (GOOGLE_CLIENT_ID && !GOOGLE_CLIENT_ID.includes("apps.googleusercontent.com")) {
    console.warn("⚠️ Google Client ID format seems incorrect. It should end with .apps.googleusercontent.com");
}

createRoot(document.getElementById("root")!).render(
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <App />
    </GoogleOAuthProvider>
);
