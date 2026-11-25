"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useEffect, type ReactNode } from "react";
import { brand } from "@darna/design-tokens";
import { useAuth } from "@/lib/auth";
import { BrandMark } from "./BrandMark";
import { navForRole, type Permission } from "@/lib/permissions";

/** Presentation-only grouping of the permission-filtered nav (permissions are unchanged). */
const GROUPS: { title: string; hrefs: string[] }[] = [
  { title: "Overview", hrefs: ["/"] },
  {
    title: "Trust & safety",
    hrefs: ["/verifications", "/listings", "/disputes", "/duplicates"],
  },
  { title: "Marketplace", hrefs: ["/users", "/deals", "/support"] },
  { title: "Services", hrefs: ["/services/providers", "/services/referrals"] },
  { title: "Governance", hrefs: ["/audit", "/security"] },
];

export function NavList({
  role,
  pathname,
}: {
  role: Parameters<typeof navForRole>[0];
  pathname: string;
}) {
  const items = navForRole(role);
  const grouped = GROUPS.map((g) => ({
    ...g,
    items: items.filter((i) => g.hrefs.includes(i.href)),
  })).filter((g) => g.items.length);
  const ungrouped = items.filter(
    (i) => !GROUPS.some((g) => g.hrefs.includes(i.href)),
  );
  const link = (item: (typeof items)[number]) => {
    const active =
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          aria-current={active ? "page" : undefined}
          className={active ? "nav-link active" : "nav-link"}
        >
          {item.label}
        </Link>
      </li>
    );
  };
  // One list (screen readers announce a single navigation list); group titles are presentational rows.
  return (
    <ul className="nav-list">
      {grouped.map((g) => (
        <Fragment key={g.title}>
          <li role="presentation" className="nav-group-title" aria-hidden>
            {g.title}
          </li>
          {g.items.map(link)}
        </Fragment>
      ))}
      {ungrouped.map(link)}
    </ul>
  );
}

/** Authenticated console chrome; redirects to /login when there is no staff session. */
export function Shell({ children }: { children: ReactNode }) {
  const { status, me, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (status === "anonymous")
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, router, pathname]);

  if (status !== "authenticated" || !me)
    return (
      <div className="state" role="status" aria-busy="true">
        <span className="spinner" aria-hidden /> Checking your session…
      </div>
    );

  return (
    <div className="shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <aside className="sidebar">
        <div className="brand">
          <BrandMark size={36} />
          <div className="brand-words">
            <span>
              {brand.name} <span className="brand-sub">Operations</span>
            </span>
            <span className="brand-endorse">{brand.endorsement}</span>
          </div>
        </div>
        <nav aria-label="Main">
          <NavList role={me.role} pathname={pathname} />
        </nav>
        <div className="sidebar-footer">
          <div className="me">
            <strong>{me.full_name}</strong>
            <span className="muted">
              {me.email} · <span className="role">{me.role}</span>
            </span>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={async () => {
              await logout();
              router.replace("/login");
            }}
          >
            Sign out
          </button>
        </div>
      </aside>
      <main id="main" className="main" tabIndex={-1}>
        {!me.mfa_enabled_at && pathname !== "/security" && (
          <div className="alert alert-warning mfa-banner" role="status">
            Two-factor authentication is off for your account.{" "}
            <Link href="/security" className="link">
              Set it up now
            </Link>
            .
          </div>
        )}
        {children}
      </main>
    </div>
  );
}

export function RequirePermission({
  permission,
  children,
}: {
  permission: Permission;
  children: ReactNode;
}) {
  const { can } = useAuth();
  if (!can(permission))
    return (
      <div className="state state-error" role="alert">
        <strong>No access</strong>
        <span>
          Your role doesn&apos;t include the “{permission}” permission. Ask an
          administrator if you need it.
        </span>
      </div>
    );
  return <>{children}</>;
}
