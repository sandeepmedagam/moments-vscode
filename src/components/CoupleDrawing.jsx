const image = "/assets/images/42b9e488-eaaf-4b74-abb3-2f171f9dfcc8.png";

export default function CoupleDrawing({ style }) {
  return (
    <a className="love-1pjdrqc couple-drawing" data-component="Kitty and poppy"
      href="/assets/images/couple-drawing-original.webp" target="_blank" rel="noopener" draggable={false} style={style}>
      <img src={image} width={1474} height={1067} alt="Our drawing together" draggable={false} />
      <span className="drawing-hint">We drew this together. Tap to see the original. ♡</span>
    </a>
  );
}
