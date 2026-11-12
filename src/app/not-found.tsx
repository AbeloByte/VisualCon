import Link from "next/link";
import { pill } from "@/components/ui/pill";

// Any address that isn't a page, including /fig/<unknown id>.
export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <div className="max-w-md text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">404 · no such figure</p>
        <h1 className="mt-2 text-xl font-semibold">This page isn&apos;t on the bench.</h1>
        <p className="mt-2 text-sm leading-relaxed">The link may be old, or the address has a typo.</p>
        <Link href="/fig/browser" className={pill("off", "mt-5 inline-block")}>
          Open Fig. 01 · The Browser Chassis
        </Link>
      </div>
    </main>
  );
}
