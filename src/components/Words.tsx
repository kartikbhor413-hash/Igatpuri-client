import { Fragment } from "react";

interface WordsProps {
  text: string;
}

export function Words({ text }: WordsProps) {
  const parts = text.split(/(\s+)/);
  return (
    <>
      {parts.map((part, i) => {
        if (/^\s+$/.test(part)) {
          return <Fragment key={i}>{part}</Fragment>;
        }
        if (part.length === 0) return null;
        return (
          <span
            key={i}
            data-word=""
            style={{ display: "inline-block" }}
          >
            {part}
          </span>
        );
      })}
    </>
  );
}
