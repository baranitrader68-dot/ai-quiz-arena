import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { PlayerProvider } from "./context/PlayerContext";
import { AppProvider } from "./context/AppContext";
import { setMuted } from "./lib/sound";
import { storage } from "./lib/storage";

setMuted(storage.loadMuted());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PlayerProvider>
      <AppProvider>
        <App />
      </AppProvider>
    </PlayerProvider>
  </StrictMode>,
);
