/**
 * Renders an announcement body, turning paired **bold** and *italic* markers
 * into styled inline elements instead of showing literal asterisks.
 * Bold pairs are resolved first, then italic pairs inside each plain segment,
 * so a bold phrase is never broken by single-asterisk matching. Line breaks and
 * spacing are kept by the caller's whitespace-pre-wrap class.
 */
function renderItalic(text, keyPrefix) {
  const nodes = [];
  const pattern = /\*([^*\n]+)\*/g;
  let last = 0;
  let match;
  let index = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    nodes.push(
      <em key={`${keyPrefix}-i${index}`} className="italic">
        {match[1]}
      </em>
    );
    last = match.index + match[0].length;
    index += 1;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export default function AnnouncementText({ text, className = "" }) {
  const source = text == null ? "" : String(text);
  const nodes = [];
  const bold = /\*\*([\s\S]+?)\*\*/g;
  let last = 0;
  let match;
  let index = 0;

  while ((match = bold.exec(source)) !== null) {
    if (match.index > last) {
      nodes.push(...renderItalic(source.slice(last, match.index), `p${index}`));
    }
    nodes.push(
      <strong key={`b${index}`} className="font-bold">
        {renderItalic(match[1], `b${index}`)}
      </strong>
    );
    last = match.index + match[0].length;
    index += 1;
  }

  if (last < source.length) nodes.push(...renderItalic(source.slice(last), "tail"));

  return <p className={className}>{nodes}</p>;
}