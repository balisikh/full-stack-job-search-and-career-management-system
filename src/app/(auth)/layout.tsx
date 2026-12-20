import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-muted/40 p-4">
      <Link href="/login" className="flex items-center gap-2.5">
        <Image src="/logo.svg" alt="" width={36} height={36} priority />
        <span className="text-lg font-semibold tracking-tight">Career Compass</span>
      </Link>
      {children}
    </div>
  );
}
