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

export function parseStackInput(value: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const part of value.split(/[,;\n]/)) {
    const tag = part.trim();
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
  }
  return tags;
}

export function companyTags(notes: string | null, stack: string[] = []): string[] {
  const tags = stack.length > 0 ? stack : notes ? extractTech(notes) : [];
  const withUk = notes && /\bUK\b/.test(notes) ? ["UK", ...tags.filter((tag) => tag !== "UK")] : tags;
  const usesWebStack = withUk.some((tag) => WEB_STACK.has(tag));

  if (!usesWebStack) return withUk;

  const extras = ["HTML", "CSS"].filter((tag) => !withUk.includes(tag));
  if (extras.length === 0) return withUk;

  const ukPrefix = withUk[0] === "UK" ? ["UK"] : [];
  const rest = withUk.filter((tag) => tag !== "UK");
  return [...ukPrefix, ...extras, ...rest];
}
