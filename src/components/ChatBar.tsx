import { createElement } from "react";
import { BRAIN_STATUS_ICONS } from "./brainStatusIcons.ts";
import { usePresenter } from "./ChatBar.presenter.ts";

export function ChatBar() {
  const { speechText, replyTag } = usePresenter();

  return (
    <footer className="hud-bottom">
      {replyTag && (
        <span className={`speech-source-tag speech-source-${replyTag.tone}`}>
          {createElement(BRAIN_STATUS_ICONS[replyTag.visualKey], { size: 12 })}
          <span>{replyTag.label}</span>
        </span>
      )}
      <div className="speech-bubble">{speechText}</div>
    </footer>
  );
}
