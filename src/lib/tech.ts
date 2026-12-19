type Tech = { name: string; patterns: RegExp[] };

const word = (source: string) =>
  new RegExp(`(?<![a-z0-9])${source}(?![a-z0-9])`, "i");

const TECH: Tech[] = [
  { name: "HTML", patterns: [word("html5?")] },
  { name: "CSS", patterns: [word("css3?")] },
  { name: "JavaScript", patterns: [word("javascript"), word("js"), word("es6"), word("ecmascript")] },
  { name: "TypeScript", patterns: [word("typescript")] },
  { name: "React", patterns: [word("react(?:\\.js|js)?")] },
  { name: "Next.js", patterns: [word("next\\.?js")] },
  { name: "Vue", patterns: [word("vue(?:\\.js|js)?")] },
  { name: "Angular", patterns: [word("angular(?:js)?")] },
  { name: "Svelte", patterns: [word("svelte(?:kit)?")] },
  { name: "Node.js", patterns: [word("node(?:\\.js|js)?")] },
  { name: "Express", patterns: [word("express\\.?js")] },
  { name: "PHP", patterns: [word("php")] },
  { name: "Laravel", patterns: [word("laravel")] },
  { name: "Symfony", patterns: [word("symfony")] },
  { name: "WordPress", patterns: [word("wordpress")] },
  { name: "Drupal", patterns: [word("drupal")] },
  { name: "MySQL", patterns: [word("mysql")] },
  { name: "PostgreSQL", patterns: [word("postgres(?:ql)?")] },
  { name: "MongoDB", patterns: [word("mongo(?:db)?")] },
  { name: "Redis", patterns: [word("redis")] },
  { name: "SQL", patterns: [word("sql")] },
  { name: "Java", patterns: [word("java")] },
  { name: "Spring", patterns: [word("spring(?: boot)?")] },
  { name: "Kotlin", patterns: [word("kotlin")] },
  { name: "Python", patterns: [word("python")] },
  { name: "Django", patterns: [word("django")] },
  { name: "Flask", patterns: [word("flask")] },
  { name: "Ruby", patterns: [word("ruby")] },
  { name: "Rails", patterns: [word("rails")] },
  { name: "Go", patterns: [word("golang"), /(?<![A-Za-z0-9])Go(?![A-Za-z0-9])/] },
  { name: "Rust", patterns: [word("rust")] },
  { name: "C#", patterns: [/(?<![a-z0-9])c#/i, word("csharp")] },
  { name: ".NET", patterns: [/(?<![a-z0-9])\.net(?![a-z0-9])/i, word("asp\\.net"), word("dotnet")] },
  { name: "C++", patterns: [/(?<![a-z0-9])c\+\+/i] },
  { name: "Scala", patterns: [word("scala")] },
  { name: "Clojure", patterns: [word("clojure")] },
  { name: "Swift", patterns: [word("swift")] },
  { name: "Git", patterns: [word("git")] },
  { name: "GitHub", patterns: [word("github")] },
  { name: "GitLab", patterns: [word("gitlab")] },
  { name: "Bitbucket", patterns: [word("bitbucket")] },
  { name: "Docker", patterns: [word("docker")] },
  { name: "Kubernetes", patterns: [word("kubernetes"), word("k8s")] },
  { name: "AWS", patterns: [word("aws"), word("amazon web services")] },
  { name: "Azure", patterns: [word("azure")] },
  { name: "GCP", patterns: [word("gcp"), word("google cloud")] },
  { name: "Linux", patterns: [word("linux")] },
  { name: "REST APIs", patterns: [word("restful"), word("rest apis?")] },
  { name: "GraphQL", patterns: [word("graphql")] },
  { name: "Tailwind", patterns: [word("tailwind(?:\\s?css)?")] },
  { name: "Bootstrap", patterns: [word("bootstrap")] },
  { name: "Sass", patterns: [word("sass"), word("scss")] },
  { name: "jQuery", patterns: [word("jquery")] },
  { name: "Webpack", patterns: [word("webpack")] },
  { name: "Vite", patterns: [word("vite")] },
  { name: "Jest", patterns: [word("jest")] },
  { name: "Cypress", patterns: [word("cypress")] },
  { name: "Playwright", patterns: [word("playwright")] },
  { name: "CI/CD", patterns: [word("ci/cd"), word("continuous integration")] },
  { name: "Agile", patterns: [word("agile"), word("scrum")] },
  { name: "Figma", patterns: [word("figma")] },
];

export function extractTech(text: string): string[] {
  return TECH.filter((t) => t.patterns.some((p) => p.test(text))).map((t) => t.name);
}

function canonicalSkill(skill: string): string {
  const trimmed = skill.trim();
  const found = extractTech(trimmed);
  return found.length === 1 ? found[0] : trimmed;
}

function mentions(text: string, skill: string): boolean {
  const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "i").test(text);
}

export type SkillMatch = {
  required: string[];
  matched: string[];
  missing: string[];
  score: number;
};

export function matchSkills(userSkills: string[], jobText: string): SkillMatch {
  const mine = userSkills.map(canonicalSkill).filter(Boolean);
  const mineLower = new Set(mine.map((s) => s.toLowerCase()));

  const required = extractTech(jobText);
  for (const skill of mine) {
    const isKnown = TECH.some((t) => t.name === skill);
    if (!isKnown && mentions(jobText, skill) && !required.includes(skill)) {
      required.push(skill);
    }
  }

  const matched = required.filter((s) => mineLower.has(s.toLowerCase()));
  const missing = required.filter((s) => !mineLower.has(s.toLowerCase()));
  const score = required.length === 0 ? 0 : Math.round((matched.length / required.length) * 100);

  return { required, matched, missing, score };
}
