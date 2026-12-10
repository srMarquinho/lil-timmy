import { usePresenter } from "./App.presenter.ts";
import { ChatBar } from "./components/ChatBar.tsx";
import { FaceCanvas } from "./components/FaceCanvas.tsx";
import { RemoteControl } from "./components/RemoteControl.tsx";
import { SettingsSheet } from "./components/SettingsSheet.tsx";
import { TopHud } from "./components/TopHud.tsx";

export function App() {
  usePresenter();

  return (
    <div className="app-shell">
      <FaceCanvas />
      <TopHud />
      <ChatBar />
      <RemoteControl />
      <SettingsSheet />
    </div>
  );
}
