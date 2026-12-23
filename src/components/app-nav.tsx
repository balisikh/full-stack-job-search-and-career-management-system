"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const primaryNav = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/today", label: "Today" },
  { href: "/jobs", label: "Jobs" },
  { href: "/applications", label: "Applications" },
  { href: "/companies", label: "Companies" },
  { href: "/contacts", label: "Contacts" },
];

const moreNav = [
  { href: "/calendar", label: "Calendar" },
  { href: "/interviews", label: "Interviews" },
  { href: "/assessments", label: "Assessments" },
  { href: "/compare", label: "Compare" },
  { href: "/offers", label: "Offers" },
  { href: "/salaries", label: "Salaries" },
  { href: "/analytics", label: "Analytics" },
  { href: "/review", label: "Weekly review" },
  { href: "/match", label: "Skills match" },
  { href: "/goals", label: "Goals" },
  { href: "/reminders", label: "Reminders" },
  { href: "/notes", label: "Notes" },
  { href: "/profile", label: "Profile" },
  { href: "/tools", label: "Project tools" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({
  href,
  label,
  pathname,
}: {
  href: string;
  label: string;
  pathname: string;
}) {
  const active = isActive(pathname, href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
        active
          ? "bg-accent text-accent-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      {label}
    </Link>
  );
}

export function AppNav({ overdueCount = 0 }: { overdueCount?: number }) {
  const pathname = usePathname();
  const moreActive = moreNav.some((item) => isActive(pathname, item.href));

  return (
    <nav
      aria-label="Main"
      className="order-last -mx-4 flex w-full items-center gap-1 overflow-x-auto px-4 [scrollbar-width:none] lg:order-none lg:mx-0 lg:w-auto lg:overflow-visible lg:px-0"
    >
      {primaryNav.map((item) => (
        <NavLink key={item.href} {...item} pathname={pathname} />
      ))}
      {overdueCount > 0 && (
        <Link
          href="/today"
          className="shrink-0 rounded-full bg-destructive px-2 py-0.5 text-xs font-medium text-white"
        >
          {overdueCount} overdue
        </Link>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            moreActive
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          More
          <ChevronDown className="size-3.5" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-44">
          {moreNav.map((item) => (
            <DropdownMenuItem key={item.href} className="p-0">
              <Link
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className="flex w-full rounded-md px-1.5 py-1"
              >
                {item.label}
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}
