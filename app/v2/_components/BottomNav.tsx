"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./Icon";

const tabs: { href: string; label: string; icon: IconName; match: (p: string) => boolean }[] = [
  { href: "/v2", label: "الرئيسية", icon: "home", match: (p) => p === "/v2" || p.startsWith("/v2/situations") },
  { href: "/v2/outils", label: "الأدوات", icon: "calculator", match: (p) => p.startsWith("/v2/outils") },
  { href: "/v2/guides", label: "الأدلة", icon: "map", match: (p) => p.startsWith("/v2/guides") },
  { href: "/v2/lois", label: "المكتبة", icon: "book", match: (p) => p.startsWith("/v2/lois") },
  { href: "/v2/services", label: "خدمات", icon: "grid", match: (p) => p.startsWith("/v2/services") || p.startsWith("/v2/conduite") },
];

/** App-style tab bar, in the thumb zone. On desktop it becomes a top bar (md:). */
export function BottomNav() {
  const pathname = usePathname() ?? "/v2";
  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E7E3DA] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:sticky md:top-0 md:bottom-auto md:border-t-0 md:border-b"
    >
      <ul className="mx-auto grid max-w-3xl grid-cols-5">
        {tabs.map((t) => {
          const active = t.match(pathname);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-[68px] flex-col items-center justify-center gap-1 text-xs ${active ? "font-semibold text-[#0A6B4F]" : "text-[#5A6474]"}`}
              >
                <Icon name={t.icon} size={24} strokeWidth={1.9} />
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
