export function Grain() {
  return <div className="grain" aria-hidden />;
}
export function GridLines() {
  return (
    <div className="grid-lines" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => <i key={i} />)}
    </div>
  );
}
export function ChromeEdges() {
  return (
    <>
      <div className="chrome-edge chrome-edge--top" aria-hidden />
      <div className="chrome-edge chrome-edge--bottom" aria-hidden />
    </>
  );
}
