import { useApp } from "./context/AppContext";
import { usePlayer } from "./context/PlayerContext";
import { NavBar } from "./components/NavBar";
import { Onboarding } from "./pages/Onboarding";
import { Home } from "./pages/Home";
import { Setup } from "./pages/Setup";
import { Game } from "./pages/Game";
import { Results } from "./pages/Results";
import { Leaderboard } from "./pages/Leaderboard";
import { Achievements } from "./pages/Achievements";
import { Settings } from "./pages/Settings";

function Shell() {
  const { view } = useApp();
  return (
    <div className="min-h-full">
      <NavBar />
      <main className="mx-auto max-w-3xl px-4 pb-24 pt-5 md:pb-10">
        {view === "home" && <Home />}
        {view === "setup" && <Setup />}
        {view === "game" && <Game />}
        {view === "results" && <Results />}
        {view === "leaderboard" && <Leaderboard />}
        {view === "achievements" && <Achievements />}
        {view === "settings" && <Settings />}
      </main>
    </div>
  );
}

export default function App() {
  const { player } = usePlayer();

  if (!player.name) {
    return (
      <div className="bg-arena min-h-full">
        <Onboarding />
      </div>
    );
  }

  return (
    <div className="bg-arena min-h-full text-white">
      <Shell />
    </div>
  );
}
