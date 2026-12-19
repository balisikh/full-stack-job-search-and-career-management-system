import { describe, expect, it } from "vitest";
import { extractTech, matchSkills } from "./tech";

describe("extractTech", () => {
  it("finds technologies and aliases", () => {
    const found = extractTech(
      "We use HTML5, CSS3, JS (ES6), React and Node.js with a MySQL database. Git/GitHub, k8s.",
    );
    expect(found).toEqual(
      expect.arrayContaining([
        "HTML",
        "CSS",
        "JavaScript",
        "React",
        "Node.js",
        "MySQL",
        "Git",
        "GitHub",
        "Kubernetes",
      ]),
    );
  });

  it("does not confuse Java with JavaScript or SQL with MySQL", () => {
    expect(extractTech("JavaScript and MySQL")).toEqual(["JavaScript", "MySQL"]);
    expect(extractTech("Java and SQL")).toEqual(["SQL", "Java"]);
  });

  it("only matches Go as a capitalised word or golang", () => {
    expect(extractTech("Stack: Java, Go, Kotlin")).toContain("Go");
    expect(extractTech("ready to go live")).not.toContain("Go");
    expect(extractTech("golang services")).toContain("Go");
  });

  it("handles symbols in C#, C++ and .NET", () => {
    expect(extractTech("C#, C++ and ASP.NET")).toEqual(["C#", ".NET", "C++"]);
  });
});

describe("matchSkills", () => {
  const job =
    "Looking for a PHP developer with MySQL, JavaScript, Docker and Git. Bonus: Laravel.";

  it("scores matched and missing skills", () => {
    const result = matchSkills(["php", "MySQL", "JS", "Git"], job);
    expect(result.matched).toEqual(["JavaScript", "PHP", "MySQL", "Git"]);
    expect(result.missing).toEqual(["Laravel", "Docker"]);
    expect(result.score).toBe(67);
  });

  it("includes custom profile skills mentioned in the job", () => {
    const result = matchSkills(["Stripe API"], "Experience with the Stripe API is a plus.");
    expect(result.required).toEqual(["Stripe API"]);
    expect(result.score).toBe(100);
  });

  it("returns zero when the job mentions no skills", () => {
    expect(matchSkills(["PHP"], "Great team, flexible hours.").score).toBe(0);
  });
});
