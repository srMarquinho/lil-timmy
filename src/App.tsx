import { usePresenter } from "./App.presenter.ts";
import { ChatBar } from "./components/ChatBar.tsx";
import { FaceCanvas } from "./components/FaceCanvas.tsx";
import { SettingsDrawer } from "./components/SettingsDrawer.tsx";
import { TopHud } from "./components/TopHud.tsx";

export function App() {
  usePresenter();

  return (
    <div className="app-shell">
      <FaceCanvas />
      <TopHud />
      <ChatBar />
      <SettingsDrawer />
    </div>
  );
}
