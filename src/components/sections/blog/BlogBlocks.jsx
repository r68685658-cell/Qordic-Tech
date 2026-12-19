import { ArrowUpRight } from "lucide-react";
import { Button } from "../../ui/Button.jsx";

export function headingId(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function BlogBlock({ block }) {
  switch (block.type) {
    case "h2":
      return <h2 id={headingId(block.text)}>{block.text}</h2>;
    case "h3":
      return <h3>{block.text}</h3>;
    case "ul":
      return <ul>{block.items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>;
    case "ol":
      return <ol>{block.items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ol>;
    case "cta":
      return (
        <aside className="blog-cta">
          <p>{block.text}</p>
          <Button to={block.to}>
            {block.label}
            <ArrowUpRight aria-hidden="true" size={16} />
          </Button>
        </aside>
      );
    default:
      return <p>{block.text}</p>;
  }
}

export function BlogBody({ blocks }) {
  return (
    <div className="blog-prose">
      {blocks.map((block, index) => (
        <BlogBlock block={block} key={`${block.type}-${index}`} />
      ))}
    </div>
  );
}
