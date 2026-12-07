"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = {
  href: string;
  label: string;
  icon:
    | "grid"
    | "user"
    | "school"
    | "book"
    | "calendar"
    | "megaphone"
    | "task"
    | "check"
    | "users"
    | "graduation"
    | "chart";
};

function NavIcon({ name, active }: { name: NavItem["icon"]; active: boolean }) {
  const cls = `h-4 w-4 shrink-0 ${active ? "text-teal-400" : "text-slate-400 group-hover:text-slate-200"}`;
  const props = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: cls,
    "aria-hidden": true,
  };

  switch (name) {
    case "grid":
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "user":
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="4" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      );
    case "users":
      return (
        <svg {...props}>
          <circle cx="9" cy="8" r="3.5" />
          <path d="M3 20a6 6 0 0 1 12 0" />
          <circle cx="17" cy="9" r="2.5" />
          <path d="M17 14a5 5 0 0 1 4 6" />
        </svg>
      );
    case "school":
      return (
        <svg {...props}>
          <path d="M3 10L12 4l9 6" />
          <path d="M5 10v10h14V10" />
          <path d="M10 20v-5h4v5" />
        </svg>
      );
    case "book":
      return (
        <svg {...props}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
          <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...props}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      );
    case "megaphone":
      return (
        <svg {...props}>
          <path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1z" />
          <path d="M17 9a4 4 0 0 1 0 6" />
        </svg>
      );
    case "task":
      return (
        <svg {...props}>
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M9 8h6M9 12h6M9 16h4" />
        </svg>
      );
    case "check":
      return (
        <svg {...props}>
          <path d="M9 11l3 3L21 5" />
          <path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      );
    case "graduation":
      return (
        <svg {...props}>
          <path d="M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 2 9 2 12 0v-5" />
        </svg>
      );
    case "chart":
      return (
        <svg {...props}>
          <path d="M4 19h16" />
          <path d="M8 16v-5M12 16V7M16 16v-8" />
        </svg>
      );
  }
}

export function SidebarNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="flex-1 space-y-1 p-3" aria-label="Menu utama">
      {items.map((item) => {
        const isRootDashboard =
          item.href.split("/").length === 3; // e.g. /dashboard/guru
        const active = isRootDashboard
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
              active
                ? "bg-teal-950/90 text-teal-200 ring-1 ring-teal-700/60"
                : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
            }`}
          >
            <NavIcon name={item.icon} active={active} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav
      className="flex gap-1.5 overflow-x-auto border-b border-slate-800 bg-[#11161d] px-4 py-2.5 md:hidden"
      aria-label="Menu seluler"
    >
      {items.map((item) => {
        const isRootDashboard = item.href.split("/").length === 3;
        const active = isRootDashboard
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              active
                ? "bg-teal-600 text-white"
                : "border border-slate-800 bg-[#161c24] text-slate-300 hover:text-white"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
