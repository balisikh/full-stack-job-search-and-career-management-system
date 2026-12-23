import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const MAX_BYTES = 500_000;
const MAX_REDIRECTS = 5;
const FETCH_TIMEOUT_MS = 8000;
const BLOCKED_HOSTS = new Set(["localhost", "metadata.google.internal"]);

export function isPrivateIp(ip: string) {
  const value = ip.toLowerCase();
  if (value === "::1" || value === "0.0.0.0") return true;
  if (value.startsWith("127.") || value.startsWith("10.") || value.startsWith("192.168.")) {
    return true;
  }
  if (value.startsWith("169.254.")) return true;
  const mapped = value.match(/^172\.(\d+)\./);
  if (mapped) {
    const second = Number(mapped[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return value.startsWith("fc") || value.startsWith("fd") || value.startsWith("fe80");
}

export function parsePublicHttpUrl(value: string): URL | null {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (url.username || url.password) return null;
    const host = url.hostname.toLowerCase();
    if (!host || BLOCKED_HOSTS.has(host) || host.endsWith(".localhost") || host.endsWith(".local")) {
      return null;
    }
    if (isIP(host) && isPrivateIp(host)) return null;
    return url;
  } catch {
    return null;
  }
}

export async function assertPublicHost(url: URL) {
  const host = url.hostname;
  if (isIP(host)) {
    if (isPrivateIp(host)) throw new Error("That URL is not allowed.");
    return;
  }

  const records = await lookup(host, { all: true });
  if (records.length === 0 || records.some((record) => isPrivateIp(record.address))) {
    throw new Error("That URL is not allowed.");
  }
}

function decodeEntities(text: string) {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

export function htmlToText(html: string) {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<\/(p|div|h[1-6]|li|tr|section|article|header|footer)>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function extractHtmlTitle(html: string) {
  const og = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);
  if (og?.[1]) return decodeEntities(og[1]).trim();
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return title?.[1] ? decodeEntities(title[1]).replace(/\s+/g, " ").trim() : "";
}

async function readLimitedBody(response: Response) {
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength > MAX_BYTES) {
    throw new Error("That posting is too large to import.");
  }
  return buffer.toString("utf8");
}

export async function fetchJobPostingText(rawUrl: string): Promise<
  | { url: string; text: string }
  | { error: string }
> {
  let current = parsePublicHttpUrl(rawUrl);
  if (!current) return { error: "Enter a public http or https job URL." };

  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      await assertPublicHost(current);
      const response = await fetch(current, {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: {
          Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8",
          "User-Agent": "CareerCompass/1.0",
        },
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) return { error: "The posting URL redirected without a destination." };
        const next = parsePublicHttpUrl(new URL(location, current).toString());
        if (!next) return { error: "The posting URL redirected to a blocked address." };
        current = next;
        continue;
      }

      if (!response.ok) {
        return { error: `Could not fetch that posting (${response.status}).` };
      }

      const html = await readLimitedBody(response);
      const title = extractHtmlTitle(html);
      const text = htmlToText(html);
      if (!text) return { error: "That page did not contain readable job text." };

      return {
        url: current.toString(),
        text: title && !text.startsWith(title) ? `${title}\n\n${text}` : text,
      };
    }

    return { error: "That posting URL redirected too many times." };
  } catch (error) {
    if (error instanceof Error && error.message === "That URL is not allowed.") {
      return { error: error.message };
    }
    if (error instanceof Error && error.message === "That posting is too large to import.") {
      return { error: error.message };
    }
    return { error: "Could not fetch that job URL." };
  }
}
