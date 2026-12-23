import { describe, expect, it } from "vitest";
import { interviewPlaceParts, parseMeetingUrl } from "./interview-details";

describe("interview details", () => {
  it("accepts http meeting links and rejects other values", () => {
    expect(parseMeetingUrl("https://meet.example.com/monzo")).toBe("https://meet.example.com/monzo");
    expect(parseMeetingUrl("")).toBeNull();
    expect(parseMeetingUrl("not-a-url")).toBeNull();
    expect(parseMeetingUrl("javascript:alert(1)")).toBeNull();
  });

  it("joins interviewer, location, and meeting link", () => {
    expect(
      interviewPlaceParts({
        interviewer: "Priya Sharma",
        location: "Video call",
        meetingUrl: "https://meet.example.com/monzo",
      }),
    ).toEqual(["Priya Sharma", "Video call", "https://meet.example.com/monzo"]);
  });
});
