export default function Document({ route, Page, Sprites }) {
  const { id, title, description } = route;
  return (
    <html lang="en" dir="ltr">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <meta name="description" content={description} />
        {["fonts", "tokens", "routes/" + id, "site"].map((name) => (
          <link key={name} rel="stylesheet" href={"/styles/" + name + ".css"} />
        ))}
      </head>
      <body data-page-id={id}>
        <div id="main">
          <Page />
        </div>
        <Sprites />
        {["gsap", "ScrollTrigger", "Flip"].map((name) => (
          <script key={name} defer src={"/vendor/" + name + ".min.js"} />
        ))}
        <script type="module" src={"/app/" + id + ".js"} />
      </body>
    </html>
  );
}
