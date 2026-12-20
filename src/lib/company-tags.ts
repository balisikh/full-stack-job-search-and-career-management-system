import { extractTech } from "@/lib/tech";

const WEB_STACK = new Set([
  "HTML",
  "CSS",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Vue",
  "Angular",
  "Svelte",
  "PHP",
  "Laravel",
  "WordPress",
  "Drupal",
  "Node.js",
  "jQuery",
  "Tailwind",
  "Bootstrap",
  "Sass",
]);

export function companyTags(notes: string | null): string[] {
  if (!notes) return [];

  const tags = extractTech(notes);
  const withUk = /\bUK\b/.test(notes) ? ["UK", ...tags] : tags;
  const usesWebStack = withUk.some((tag) => WEB_STACK.has(tag));

  if (!usesWebStack) return withUk;

  const extras = ["HTML", "CSS"].filter((tag) => !withUk.includes(tag));
  if (extras.length === 0) return withUk;

  const ukPrefix = withUk[0] === "UK" ? ["UK"] : [];
  const rest = withUk.filter((tag) => tag !== "UK");
  return [...ukPrefix, ...extras, ...rest];
}
