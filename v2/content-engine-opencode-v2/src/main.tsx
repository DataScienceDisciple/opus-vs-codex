import { ConvexProvider } from "convex/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { convexClient } from "./convexClient";
import "./index.css";

function MissingConvexUrl() {
  return (
    <div className="mx-auto mt-20 max-w-xl rounded-md border border-red-400/40 bg-slate-900 p-6 text-slate-100">
      <h1 className="text-lg font-semibold text-red-300">Missing VITE_CONVEX_URL</h1>
      <p className="mt-2 text-sm text-slate-300">
        Add your Convex deployment URL to <code>.env.local</code> as <code>VITE_CONVEX_URL</code>, then
        restart <code>npm run dev</code>.
      </p>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {convexClient ? (
      <ConvexProvider client={convexClient}>
        <App />
      </ConvexProvider>
    ) : (
      <MissingConvexUrl />
    )}
  </StrictMode>,
);
