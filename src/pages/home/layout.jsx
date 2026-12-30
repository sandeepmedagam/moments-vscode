import StoryReader from "../../components/StoryReader.jsx";
import PartBgTextureTable9c4da51e75 from "../../components/bg-texture-table-9c4da51e75.jsx";
import Part01BgTextureTable from "./sections/01-bg-texture-table.jsx";
import Part02Body from "./sections/02-body.jsx";
import Part03SsrVariant from "./sections/03-ssr-variant.jsx";
import Part04SsrVariant from "./sections/04-ssr-variant.jsx";
import Part05SsrVariant from "./sections/05-ssr-variant.jsx";
import Part06SsrVariant from "./sections/06-ssr-variant.jsx";
import Part07SsrVariant from "./sections/07-ssr-variant.jsx";
import FooterProp from "../../components/FooterProp.jsx";
import PartFooterB00d6c711b from "../../components/footer-b00d6c711b.jsx";
import PartShadowBg97bb16ebaa from "../../components/shadow-bg-97bb16ebaa.jsx";
import PartLayoutD78f3b6c96 from "../../components/layout-d78f3b6c96.jsx";
import PartLayout0687822859 from "../../components/layout-0687822859.jsx";
import PartLayout0555275247 from "../../components/layout-0555275247.jsx";
import PartLayoutD92f4338dc from "../../components/layout-d92f4338dc.jsx";
import WeatherClock from "../../components/WeatherClock.jsx";
export default function Page() {
  return (
    <StoryReader>
      {"\n  "}
      <style data-love-html-style={""}>
        {":root body { background: none; }"}
      </style>
      {"\n  "}
      <div
        className={"love-NIIx2 love-F7yDN love-3vEok love-sSmEL love-j8g9jp"}
        data-layout-template={"true"}
        style={{
          "--l7i37j": "var(--overflow-clip-fallback, clip)",
          minHeight: "100vh",
          width: "auto",
        }}
      >
        {"\n    "}
        <PartBgTextureTable9c4da51e75 />
        <style data-love-html-style={""}>
          {"html body { background: none; }"}
        </style>
        {"\n    "}
        <div
          data-love-root={""}
          className={"love-BZPvJ love-F7yDN love-S42R5 love-72rtr7"}
          style={{ minHeight: "100vh", width: "auto", display: "contents" }}
        >
          <Part01BgTextureTable />
          <Part02Body />
          <Part03SsrVariant />
          <Part04SsrVariant />
          <Part05SsrVariant />
          <Part06SsrVariant />
          <Part07SsrVariant />
        </div>
        {"\n    "}
        <div id={"overlay"} />
        {"\n    "}
        <div className={"love-yujnm"} />
        {"\n  "}
        <PartFooterB00d6c711b>
          <FooterProp
            kind="magnet"
            name="Fridge magnet"
            note="I’ll always use this sticker to irritate her."
            image="/assets/images/a3e035cd-9808-48e9-80d9-4b27a8a60eaf.png"
          />
          <FooterProp
            kind="bracelet"
            name="Lisa’s Homemade Sourdough Pizza"
            note="Lisa made this whole sourdough pizza from scratch, with love."
            image="/assets/images/38eca62f-47ca-4390-a0bf-01a5c9ac6bf4.png"
          />
          <form method="post" action="/logout" className="lock-site">
            <button type="submit">Lock scrapbook</button>
          </form>
        </PartFooterB00d6c711b>
        <PartShadowBg97bb16ebaa />
        <PartLayoutD78f3b6c96 />
        <PartLayout0687822859 />
        <PartLayout0555275247 />
        <PartLayoutD92f4338dc />
        <WeatherClock />
      </div>
      {"\n  "}
      <div id={"template-overlay"} />
      {"\n"}
    </StoryReader>
  );
}
