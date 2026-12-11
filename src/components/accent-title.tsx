/** Renders "Drapes woven with *tradition*" with the starred words in italic serif. */
export function AccentTitle({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/).map((part, i) =>
        part.startsWith("*") && part.endsWith("*") ? (
          <em key={i} className="accent">{part.slice(1, -1)}</em>
        ) : (
          part
        ),
      )}
    </>
  );
}

/** The same title as plain text, for labels and alt text. */
export const plainTitle = (text: string) => text.replace(/\*/g, "");
