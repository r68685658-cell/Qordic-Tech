// Converts between the simple writing format used in the admin blog editor and the
// structured blocks the site renders. The format is plain text with a few markers:
//
//   ## Heading                      ### Sub-heading
//   - bullet item                   1. numbered item
//   [cta] Box text | Button label | /start-project
//
// Paragraphs are separated by a blank line.

const CTA = /^\[cta\]\s*(.*)$/i;

export function blocksToText(blocks = []) {
  return blocks
    .map((block) => {
      switch (block.type) {
        case "h2":
          return `## ${block.text}`;
        case "h3":
          return `### ${block.text}`;
        case "ul":
          return block.items.map((item) => `- ${item}`).join("\n");
        case "ol":
          return block.items.map((item, index) => `${index + 1}. ${item}`).join("\n");
        case "cta":
          return `[cta] ${block.text} | ${block.label} | ${block.to}`;
        default:
          return block.text;
      }
    })
    .join("\n\n");
}

export function textToBlocks(text = "") {
  const blocks = [];
  let paragraph = [];
  let list = null;

  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ type: "p", text: paragraph.join(" ") });
    paragraph = [];
  };
  const flushList = () => {
    if (list?.items.length) blocks.push(list);
    list = null;
  };
  const flush = () => {
    flushParagraph();
    flushList();
  };

  for (const rawLine of text.replace(/\r\n/g, "\n").split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      flush();
      continue;
    }

    let match;
    if ((match = line.match(/^###\s+(.+)$/))) {
      flush();
      blocks.push({ type: "h3", text: match[1].trim() });
    } else if ((match = line.match(/^##\s+(.+)$/))) {
      flush();
      blocks.push({ type: "h2", text: match[1].trim() });
    } else if ((match = line.match(/^[-*•]\s+(.+)$/))) {
      flushParagraph();
      if (list?.type !== "ul") flushList();
      list ||= { type: "ul", items: [] };
      list.items.push(match[1].trim());
    } else if ((match = line.match(/^\d+[.)]\s+(.+)$/))) {
      flushParagraph();
      if (list?.type !== "ol") flushList();
      list ||= { type: "ol", items: [] };
      list.items.push(match[1].trim());
    } else if ((match = line.match(CTA))) {
      flush();
      const [boxText = "", label = "", to = ""] = match[1].split("|").map((part) => part.trim());
      blocks.push({ type: "cta", text: boxText, label, to });
    } else {
      flushList();
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}

export function wordCount(blocks = []) {
  return blocks
    .map((block) => [block.text, ...(block.items || [])].filter(Boolean).join(" "))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
}

export function readingMinutes(blocks) {
  return Math.max(1, Math.round(wordCount(blocks) / 200));
}

// Problems the author can fix before publishing, in plain language.
export function blockProblems(blocks) {
  const problems = [];
  blocks.forEach((block) => {
    if (block.type === "cta" && !(block.text && block.label && block.to)) {
      problems.push("A [cta] line needs three parts: text | button label | link.");
    }
    if (block.type === "cta" && block.to && !/^(\/|https:\/\/)/.test(block.to)) {
      problems.push(`The button link "${block.to}" must start with / or https://.`);
    }
  });
  if (!blocks.length) problems.push("The article has no content yet.");
  return [...new Set(problems)];
}
