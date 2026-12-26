export function parseFaq(value: string, fallback: { question: string; answer: string }[]) {
  const items = value
    .split(/\n---+\n/)
    .map((block) => {
      const [q, ...rest] = block.split(/\n/);
      const question = (q ?? "").trim();
      const answer = rest.join("\n").trim();
      if (!question || !answer) return null;
      return { question, answer };
    })
    .filter((v): v is { question: string; answer: string } => Boolean(v));
  return items.length > 0 ? items : fallback;
}