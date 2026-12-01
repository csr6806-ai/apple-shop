export default function HighlightText({
  text,
  query,
}: {
  text: string;
  query: string;
}) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const lower = text.toLowerCase();
  const needle = q.toLowerCase();
  const parts: Array<{ value: string; hit: boolean }> = [];
  let cursor = 0;
  while (cursor < text.length) {
    const idx = lower.indexOf(needle, cursor);
    if (idx === -1) {
      parts.push({ value: text.slice(cursor), hit: false });
      break;
    }
    if (idx > cursor) {
      parts.push({ value: text.slice(cursor, idx), hit: false });
    }
    parts.push({
      value: text.slice(idx, idx + needle.length),
      hit: true,
    });
    cursor = idx + needle.length;
  }
  return (
    <>
      {parts.map((part, i) =>
        part.hit ? (
          <mark
            key={`${part.value}-${i}`}
            className="rounded-sm bg-amber-100 px-0.5 text-inherit"
          >
            {part.value}
          </mark>
        ) : (
          <span key={`${part.value}-${i}`}>{part.value}</span>
        ),
      )}
    </>
  );
}
