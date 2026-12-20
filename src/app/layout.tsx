import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}})()`;

// Cursor's Simple Browser stamps data-cursor-ref on nodes before React hydrates.
const CURSOR_REF_SCRIPT = `(function(){try{var strip=function(){var nodes=document.querySelectorAll("[data-cursor-ref]");for(var i=0;i<nodes.length;i++)nodes[i].removeAttribute("data-cursor-ref")};strip();var obs=new MutationObserver(strip);obs.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["data-cursor-ref"]})}catch(e){}})()`;

const HEAD_SCRIPT =
  process.env.NODE_ENV === "development"
    ? `${THEME_SCRIPT};${CURSOR_REF_SCRIPT}`
    : THEME_SCRIPT;

export const metadata: Metadata = {
  title: "Career Compass",
  description: "Job search and career management",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-GB"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
