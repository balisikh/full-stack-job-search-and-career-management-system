import Image from "next/image";
import Link from "next/link";
import { auth, signOut } from "@/auth";
import { AppNav } from "@/components/app-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { countOverdueItems } from "@/lib/overdue";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const name = session?.user?.name ?? session?.user?.email ?? "";
  const initial = name.trim().charAt(0).toUpperCase();
  const overdueCount = session?.user?.id ? await countOverdueItems(session.user.id) : 0;

  return (
    <div className="min-h-screen bg-muted/40">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75 print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 lg:flex-nowrap">
          <Link href="/dashboard" className="flex shrink-0 items-center gap-2.5">
            <Image src="/logo.svg" alt="" width={32} height={32} priority />
            <span className="text-base font-semibold tracking-tight">Career Compass</span>
          </Link>
          <AppNav overdueCount={overdueCount} />
          <form action="/search" role="search" className="order-last w-full lg:order-none lg:w-52">
            <label htmlFor="global-q" className="sr-only">
              Search everything
            </label>
            <input
              id="global-q"
              name="q"
              type="search"
              placeholder="Search everything"
              className="h-8 w-full rounded-md border border-input bg-background px-2.5 text-sm"
            />
          </form>
          <div className="ml-auto flex shrink-0 items-center gap-3">
            <ThemeToggle />
            {name && (
              <span className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
                <span
                  aria-hidden="true"
                  className="flex size-7 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground"
                >
                  {initial}
                </span>
                <span className="max-w-40 truncate">{name}</span>
              </span>
            )}
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <Button type="submit" variant="outline" size="sm">
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 py-8">
        {children}
      </main>
    </div>
  );
}
