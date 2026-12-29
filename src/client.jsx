import { useLayoutEffect } from "react";
import { hydrateRoot } from "react-dom/client";
import { init } from "./js/main.js";

export function mount(Page) {
  function Scrapbook() {
    useLayoutEffect(init, []);
    return <Page />;
  }
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) window.location.reload();
  });
  hydrateRoot(document.getElementById("main"), <Scrapbook />);
}
