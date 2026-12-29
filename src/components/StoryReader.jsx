import { createContext, useLayoutEffect, useRef, useState } from "react";
import stories from "../data/stories.json";

export const OpenStory = createContext(null);

export default function StoryReader({ children }) {
  const [selection, open] = useState(null);
  const dialog = useRef(null);
  const story = stories[selection?.storyKey];
  function close() {
    dialog.current.close();
    open(null);
  }
  useLayoutEffect(() => {
    if (story) {
      dialog.current.showModal();
      dialog.current.scrollTop = 0;
    }
  }, [story]);
  return (
    <OpenStory.Provider value={open}>
      {children}
      <dialog
        className="story-reader"
        ref={dialog}
        aria-labelledby="story-title"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={(event) => {
          if (event.target === dialog.current) close();
        }}
      >
        {story && (
          <article>
            <div className="story-controls">
              <button type="button" onClick={close} aria-label="Close story">
                ×
              </button>
            </div>
            <time>{story.date}</time>
            <h2 id="story-title">{story.title}</h2>
            <img src={selection.photo.src} alt={selection.photo.alt} />
            {story.blocks.map(([Tag, text], index) => (
              <Tag key={index}>{text}</Tag>
            ))}
          </article>
        )}
      </dialog>
    </OpenStory.Provider>
  );
}
