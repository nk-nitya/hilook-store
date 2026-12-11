import { Fragment } from "react";

/**
 * Renders "Drapes woven with *tradition*" with the starred words in italic
 * serif. With `split`, each word is wrapped so it can rise in on scroll
 * (put data-words on the heading).
 */
export function AccentTitle({ text, split = false }: { text: string; split?: boolean }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/).map((part, i) => {
        const accent = part.startsWith("*") && part.endsWith("*");
        const body = accent ? part.slice(1, -1) : part;
        const content = split ? <Words text={body} /> : body;
        return accent ? <em key={i} className="accent">{content}</em> : <Fragment key={i}>{content}</Fragment>;
      })}
    </>
  );
}

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\s+)/).map((w, i) =>
        /^\s+$/.test(w) || w === "" ? (
          w
        ) : (
          <span key={i} className="word">
            <span className="word-inner">{w}</span>
          </span>
        ),
      )}
    </>
  );
}

/** The same title as plain text, for labels and alt text. */
export const plainTitle = (text: string) => text.replace(/\*/g, "");
