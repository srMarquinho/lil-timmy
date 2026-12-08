import { usePresenter } from "./ChatBar.presenter.ts";

export function ChatBar() {
  const { speechText } = usePresenter();

  return (
    <footer className="hud-bottom">
      <div className="speech-bubble">{speechText}</div>
    </footer>
  );
}
