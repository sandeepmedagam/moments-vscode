import photos from "../../../data/photos.json";
import CardActions from "../../../components/CardActions.jsx";
import CardInscription from "../../../components/CardInscription.jsx";
import FlipControl from "../../../components/FlipControl.jsx";
import MemoryCard from "../../../components/MemoryCard.jsx";
const photo = photos[10];

export default function Part18YesDayAtUniversal() {
  return (
    <>
      <MemoryCard
        className={"love-pZr0U love-sSmEL love-fUkow love-5n46vr love-v-5n46vr"}
        data-component={"Default · Left"}
        data-highlight={"true"}
        draggable={"false"}
        tabIndex={"0"}
        style={{
          opacity: "1",
          transform: "none",
          WebkitTouchCallout: "none",
          WebkitUserSelect: "none",
          userSelect: "none",
          touchAction: "none",
        }}
        data-memory-key={"lucky-day"}
        data-card={"true"}
      >
        {(flipped) => (
          <>
            {"\n  "}
            <div
              className={"love-1hh6qbn"}
              data-component={"Container"}
              style={{ transform: "rotate(-8deg)" }}
            >
              {"\n    "}
              <div
                className={"love-16tposv"}
                data-component={"Front"}
                inert={flipped}
                style={{
                  background:
                    "linear-gradient(180deg, rgb(255, 255, 255) 0%, rgb(252, 248, 242) 100%)",
                  boxShadow:
                    "0px 5.840335845947266px 15.184873580932617px 0px rgba(81, 58, 19, 0.2), 0px 1px 4px 0px rgba(36, 22, 7, 0.13)",
                }}
              >
                {"\n      "}
                <div
                  className={"love-13m02s3"}
                  data-component={"Img"}
                  data-highlight={"true"}
                  tabIndex={"0"}
                >
                  {"\n        "}
                  <div
                    className={"love-gk0zcp"}
                    data-component={"Photo"}
                    style={{
                      boxShadow: "inset 1px 1px 2px 0px rgba(0, 0, 0, 0.25)",
                    }}
                  >
                    {"\n          "}
                    <div
                      style={{
                        "--photo-backdrop": `url(${photo.src})`,
                        position: "absolute",
                        borderRadius: "inherit",
                        cornerShape: "inherit",
                        top: "0",
                        right: "0",
                        bottom: "0",
                        left: "0",
                      }}
                      data-image-wrapper={"true"}
                    >
                      {"\n            "}
                      <img
                        decoding={"async"}
                        width={photo.width}
                        height={photo.height}
                        src={photo.src}
                        alt={photo.alt}
                        style={{
                          display: "block",
                          width: "100%",
                          height: "100%",
                          borderRadius: "inherit",
                          cornerShape: "inherit",
                          objectPosition: photo.position,
                          objectFit: "contain",
                          position: "relative",
                        }}
                      />
                      {"\n          "}
                    </div>
                    {"\n        "}
                  </div>
                  {"\n      "}
                </div>
                {"\n      "}
                <div
                  className={"love-1lhjggt"}
                  data-component={"Photo info"}
                  style={{ opacity: "0.6" }}
                >
                  {"\n        "}
                  <div
                    className={"love-9ol9v5"}
                    data-component={"Photo Name"}
                    data-component-type={"RichTextContainer"}
                    style={{
                      justifyContent: "center",
                      "--love-paragraph-spacing": "0px",
                      transform: "none",
                    }}
                  >
                    <h2
                      className={"love-text love-styles-preset-1xs3rrc"}
                      data-styles-preset={"LB6HVf_Hh"}
                      style={{ "--love-text-alignment": "left" }}
                    >
                      {"Ramen With You"}
                    </h2>
                  </div>
                  {"\n        "}
                  <div className={"love-1nhp0ii"}>
                    {"\n          "}
                    <div
                      className={"love-1msglqg"}
                      data-component={"Date"}
                      data-component-type={"RichTextContainer"}
                      style={{
                        justifyContent: "center",
                        "--extracted-1of0zx5":
                          "var(--token-a6df3ba0-360c-4319-9f95-9bd4141b2553, rgb(163, 143, 123))",
                        "--love-paragraph-spacing": "0px",
                        transform: "none",
                      }}
                    >
                      <h2
                        className={"love-text love-styles-preset-1xs3rrc"}
                        data-styles-preset={"LB6HVf_Hh"}
                        style={{
                          "--love-text-color":
                            "var(--extracted-1of0zx5, var(--token-a6df3ba0-360c-4319-9f95-9bd4141b2553, rgb(163, 143, 123)))",
                        }}
                      >
                        {"Nov 14, 2026"}
                      </h2>
                    </div>
                    {"\n          "}
                    <div className={"love-d6mzfm-container"}>
                      <FlipControl />
                    </div>
                    {"\n        "}
                  </div>
                  {"\n      "}
                </div>
                {"\n    "}
              </div>
              {"\n    "}
              <div
                className={"love-1ijmwq8"}
                data-component={"Back"}
                inert={!flipped}
                style={{
                  background:
                    "linear-gradient(180deg, rgb(255, 255, 255) 0%, rgb(252, 248, 242) 100%)",
                  boxShadow:
                    "0px 5.840335845947266px 15.184873580932617px 0px rgba(81, 58, 19, 0.2), 0px 1px 4px 0px rgba(36, 22, 7, 0.13)",
                  transform: "rotateY(-180deg)",
                }}
              >
                {"\n      "}
                <div className={"love-1jmw68c"} data-component={"Notes"}>
                  {"\n        "}
                  <div
                    className={"love-wizspr"}
                    data-component={"Photo info back"}
                  >
                    {"\n          "}
                    <div
                      className={"love-dm0vu5"}
                      data-component={"Date"}
                      data-component-type={"RichTextContainer"}
                      style={{
                        justifyContent: "center",
                        "--extracted-1of0zx5":
                          "var(--token-a6df3ba0-360c-4319-9f95-9bd4141b2553, rgb(163, 140, 122))",
                        "--love-paragraph-spacing": "0px",
                        transform: "none",
                      }}
                    >
                      <h2
                        className={"love-text love-styles-preset-1xs3rrc"}
                        data-styles-preset={"LB6HVf_Hh"}
                        style={{
                          "--love-text-color":
                            "var(--extracted-1of0zx5, var(--token-a6df3ba0-360c-4319-9f95-9bd4141b2553, rgb(163, 140, 122)))",
                        }}
                      >
                        {"Nov 14, 2026"}
                      </h2>
                    </div>
                    {"\n          "}
                    <div
                      className={"love-ukcmll"}
                      data-component={"Photo Name"}
                      data-component-type={"RichTextContainer"}
                      style={{
                        justifyContent: "center",
                        "--love-paragraph-spacing": "0px",
                        transform: "none",
                      }}
                    >
                      <h2
                        className={"love-text love-styles-preset-162xxsw"}
                        data-styles-preset={"lBMQ8oeVU"}
                      >
                        {"Ramen With You"}
                      </h2>
                    </div>
                    {"\n        "}
                  </div>
                  {"\n        "}
                  <div
                    className={"love-qgu33j"}
                    data-component={"Photo Description"}
                    data-component-type={"RichTextContainer"}
                    style={{
                      "--extracted-1of0zx5":
                        "var(--token-f752d237-2cad-45dd-8dac-aecb14ed2bbe, rgb(85, 79, 74))",
                      "--love-link-text-color": "rgb(0, 153, 255)",
                      "--love-link-text-decoration": "underline",
                      "--love-paragraph-spacing": "0px",
                      transform: "none",
                    }}
                  >
                    <h2
                      className={"love-text love-styles-preset-1xs3rrc"}
                      data-styles-preset={"LB6HVf_Hh"}
                      style={{
                        "--love-text-color":
                          "var(--extracted-1of0zx5, var(--token-f752d237-2cad-45dd-8dac-aecb14ed2bbe, rgb(85, 79, 74)))",
                      }}
                    >
                      {
                        "A street-side ramen stop in Bengaluru: your favorite kind of food, a surprising taste for me, and a selfie together."
                      }
                    </h2>
                  </div>
                  <CardInscription />
                </div>
                <CardActions photo={photo} storyKey="lucky-day" />
                {"\n    "}
              </div>
              {"\n  "}
            </div>
            {"\n"}
          </>
        )}
      </MemoryCard>
    </>
  );
}
