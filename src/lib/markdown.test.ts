import { describe, expect, it } from "vitest";
import { renderMarkdown } from "./markdown";

describe("renderMarkdown", () => {
  it("renders headings, lists, and emphasis", () => {
    const html = renderMarkdown("# Baljinder Singh Rai\n\n- HTML\n- CSS\n\n**Full Stack** developer");
    expect(html).toContain("<h1>Baljinder Singh Rai</h1>");
    expect(html).toContain("<li>HTML</li>");
    expect(html).toContain("<strong>Full Stack</strong>");
  });

  it("escapes raw HTML and rejects unsafe links", () => {
    const html = renderMarkdown('<script>alert(1)</script>\n[site](javascript:alert(1))');
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).not.toContain("<script>");
    expect(html).not.toContain('href="javascript:');
  });
});
