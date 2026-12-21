import katex from "katex";
import "katex/dist/katex.min.css";

// Server-rendered KaTeX: the math is turned into HTML at build time, so the
// page ships no math JavaScript, only the stylesheet and fonts.
export default function TeX({
  children,
  block = false,
}: {
  children: string;
  block?: boolean;
}) {
  const html = katex.renderToString(children, {
    displayMode: block,
    throwOnError: true,
    output: "html",
  });
  if (block) {
    return (
      <div
        className="overflow-x-auto py-1 text-foreground"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
