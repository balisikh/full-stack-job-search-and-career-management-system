import { describe, expect, it } from "vitest";
import { htmlToText, isPrivateIp, parsePublicHttpUrl } from "./fetch-job-posting";

describe("parsePublicHttpUrl", () => {
  it("accepts public https job URLs", () => {
    expect(parsePublicHttpUrl("https://careers.sky.com/jobs")?.hostname).toBe("careers.sky.com");
  });

  it("rejects local and private addresses", () => {
    expect(parsePublicHttpUrl("http://localhost:8766/jobs")).toBeNull();
    expect(parsePublicHttpUrl("http://127.0.0.1/jobs")).toBeNull();
    expect(parsePublicHttpUrl("http://192.168.0.10/jobs")).toBeNull();
    expect(parsePublicHttpUrl("file:///etc/passwd")).toBeNull();
  });
});

describe("isPrivateIp", () => {
  it("flags loopback and LAN addresses", () => {
    expect(isPrivateIp("127.0.0.1")).toBe(true);
    expect(isPrivateIp("10.0.0.4")).toBe(true);
    expect(isPrivateIp("8.8.8.8")).toBe(false);
  });
});

describe("htmlToText", () => {
  it("strips tags and keeps readable posting text", () => {
    expect(htmlToText("<h1>Web Developer</h1><p>Build pages with HTML &amp; CSS.</p>")).toContain(
      "Web Developer",
    );
    expect(htmlToText("<h1>Web Developer</h1><p>Build pages with HTML &amp; CSS.</p>")).toContain(
      "HTML & CSS",
    );
  });
});
