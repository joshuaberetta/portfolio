import React, { useCallback, useLayoutEffect, useState } from "react";

import SimpleView from "./simple/SimpleView";
import Tmux from "./terminal/Tmux";
import { track } from "./shared/analytics";
import { View, initialView, saveView } from "./shared/view";

const App: React.FC = () => {
  const [view, setView] = useState<View>(initialView);

  // The simple page scrolls like any other; the terminal fills the window.
  useLayoutEffect(() => {
    document.documentElement.dataset.view = view;
  }, [view]);

  const open = useCallback((next: View) => {
    saveView(next);
    track(`view/${next}`);
    setView(next);
  }, []);

  return view === "simple" ? (
    <SimpleView onTerminal={() => open("terminal")} />
  ) : (
    <Tmux onSimple={() => open("simple")} />
  );
};

export default App;
