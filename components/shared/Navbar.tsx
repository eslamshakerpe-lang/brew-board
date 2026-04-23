"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const staffLinks = [
  { href: "/", label: "Menu" },
  { href: "/admin", label: "Admin" },
  { href: "/kitchen", label: "Kitchen" },
];

export function Navbar() {
  const pathname = usePathname();
  const isStaffView =
    pathname === "/admin" ||
    pathname === "/kitchen" ||
    pathname.startsWith("/admin/") ||
    pathname.startsWith("/kitchen/");

  const cartHref = pathname === "/" ? "#cart" : "/#cart";

  return (
    <header className="sticky top-0 z-40 border-b border-[color:var(--line)] bg-[color:rgba(255,249,242,0.86)] backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div>
          <Link href="/" className="text-xl font-bold tracking-[-0.04em]">
            BrewBoard
          </Link>
          <p className="text-sm text-[color:var(--muted)]">
            {isStaffView
              ? "Realtime cafe operations, from cashier to kitchen."
              : "Browse the menu and send your order to the bar."}
          </p>
        </div>

        {isStaffView ? (
          <nav className="flex items-center gap-2 rounded-full border border-[color:var(--line)] bg-white/70 p-1">
            {staffLinks.map((link) => {
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-[color:var(--primary)] text-white"
                      : "text-[color:var(--muted)] hover:bg-[color:var(--primary)] hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        ) : (
          <nav>
            <Link
              href={cartHref}
              className="rounded-full border border-[color:var(--line)] bg-white/80 px-4 py-2 text-sm font-semibold text-[color:var(--primary)] transition hover:bg-white"
            >
              Cart
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
