import { useContext } from "react";
import { OpenStory } from "./StoryReader.jsx";
import FlipControl from "./FlipControl.jsx";
export default function CardActions({ storyKey, photo }) {
  const openStory = useContext(OpenStory);
  return (
    <div className={"love-jqxuuh"} data-component={"Actions"}>
      {"\n        "}
      <div className={"love-vnepvu-container"}>
        <button
          type="button"
          className={
            "love-CD2uV love-iYSqS love-O7Tk7 love-me3sg9 love-v-me3sg9 love-19hlb94"
          }
          data-component={"Default"}
          data-highlight={"true"}
          tabIndex={"0"}
          data-diary-link={storyKey}
          aria-haspopup="dialog"
          onClick={() => openStory({ storyKey, photo })}
        >
          <div
            className={"love-1sswxsy"}
            data-component={"Container"}
            style={{ transform: "none" }}
          >
            <div
              className={"love-1wlxqae"}
              data-component-type={"RichTextContainer"}
              style={{
                "--love-link-text-color": "rgb(0, 153, 255)",
                "--love-link-text-decoration": "underline",
                transform: "none",
              }}
            >
              <p
                className={"love-text love-styles-preset-1a34w45"}
                data-styles-preset={"soDb6K_R4"}
              >
                Lisa Moments
              </p>
            </div>
            <svg
              className="love-B1YQw love-108y3yx"
              aria-hidden="true"
              viewBox="0 0 40 40"
            >
              <path
                d="M20 33C16 30 5 22 5 14.5C5 5 16 4 20 13C24 4 35 5 35 14.5C35 22 24 30 20 33Z"
                fill="#ff737e"
                stroke="#331b03"
                strokeWidth="3.3"
                strokeLinejoin="round"
              />
              <path
                d="M10 15Q10 11 14 11"
                fill="none"
                stroke="#fff3ea"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </button>
      </div>
      {"\n        "}
      <div className={"love-x0voha-container"}>
        <FlipControl />
      </div>
      {"\n      "}
    </div>
  );
}
