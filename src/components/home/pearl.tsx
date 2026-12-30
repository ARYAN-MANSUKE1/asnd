/** The inside of a pearl button: <Link className="pearl"><Pearl>Text</Pearl></Link>. Styles are in dot-landing.css. */
export function Pearl({ children }: { children: string }) {
  return (
    <span className="pearl__body">
      <span className="pearl__cap" />
      <span className="pearl__text">{children}</span>
    </span>
  );
}
