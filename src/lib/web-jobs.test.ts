import { describe, expect, it } from "vitest";
import {
  WEB_JOB_TITLES,
  WEB_JOBS,
  filterWebJobs,
  formatWebJobDescription,
  getWebJob,
} from "./web-jobs";

const REQUIRED_TITLES = [
  "Web Developer",
  "Full Stack Developer",
  "Junior Developer",
  "Web Designer",
  "Junior Web Developer",
  "Software Tester",
  "Software Developer",
  "Software Engineer",
  "Frontend Developer",
  "Junior Frontend Developer",
];

describe("web jobs catalog", () => {
  it("includes the requested web development titles", () => {
    const titles = new Set(WEB_JOBS.map((job) => job.title));
    for (const title of REQUIRED_TITLES) {
      expect(titles.has(title)).toBe(true);
      expect(WEB_JOB_TITLES).toContain(title);
    }
  });

  it("gives every job skills, experience, duties, and responsibilities", () => {
    for (const job of WEB_JOBS) {
      expect(job.skills.length).toBeGreaterThan(0);
      expect(job.experience.length).toBeGreaterThan(0);
      expect(job.duties.length).toBeGreaterThan(0);
      expect(job.responsibilities.length).toBeGreaterThan(0);
      expect(formatWebJobDescription(job)).toContain("Duties");
      expect(formatWebJobDescription(job)).toContain(job.skills[0]);
    }
  });

  it("filters by role and search text", () => {
    expect(filterWebJobs("", "Frontend Developer").every((job) => job.title === "Frontend Developer")).toBe(
      true,
    );
    expect(filterWebJobs("playwright", "").some((job) => job.title === "QA Engineer")).toBe(true);
    expect(getWebJob("web-developer-sky")?.company).toBe("Sky");
  });

  it("gives every job an official apply link", () => {
    for (const job of WEB_JOBS) {
      expect(job.applyUrl.startsWith("https://")).toBe(true);
    }
  });

  it("includes HTML, CSS, JavaScript, and MySQL roles", () => {
    const skills = WEB_JOBS.flatMap((job) => job.skills);
    expect(skills).toEqual(expect.arrayContaining(["HTML", "CSS", "JavaScript", "MySQL", "PHP"]));
    expect(WEB_JOBS.length).toBeGreaterThan(18);
    expect(filterWebJobs("mysql", "").length).toBeGreaterThan(0);
    expect(getWebJob("php-developer-booking")?.applyUrl).toContain("jobs.booking.com");
  });

  it("filters by workplace and minimum salary", () => {
    expect(filterWebJobs("", "", "REMOTE").every((job) => job.workplace === "REMOTE")).toBe(true);
    expect(filterWebJobs("", "", "", 60000).every((job) => job.salaryNotes.includes("£"))).toBe(true);
    expect(filterWebJobs("", "", "", 60000).some((job) => job.company === "Wise")).toBe(true);
    expect(filterWebJobs("", "", "", 60000).some((job) => job.company === "CGI")).toBe(false);
  });
});
