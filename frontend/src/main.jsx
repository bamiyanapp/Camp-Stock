import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// WebフォントはCDNではなく@fontsourceで同梱する（issue #584）。
// 太さはCDN時代と同じ400・500・700。
import "@fontsource/m-plus-rounded-1c/400.css";
import "@fontsource/m-plus-rounded-1c/500.css";
import "@fontsource/m-plus-rounded-1c/700.css";
import "./index.css";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx"; // symlink先
import ErrorFallback from "./components/ErrorFallback.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* 共有版の既定表示はBootstrap前提のため、daisyUI表示へ差し替える（#582） */}
    <ErrorBoundary
      reportUrl={`${import.meta.env.VITE_API_BASE_URL}/report-client-error`}
      renderFallback={({ reload }) => <ErrorFallback reload={reload} />}
    >
      <App />
    </ErrorBoundary>
  </StrictMode>
);
