import Link from "next/link";
import { brand } from "@darna/design-tokens";
import type { Dict, Locale } from "@/lib/i18n";
import { BrandMark } from "./BrandMark";

export function SiteFooter({ locale, t }: { locale: Locale; t: Dict }) {
  return (
    <footer className="site-footer">
      <div className="container stack gap-md">
        <div className="footer-top">
          <div className="footer-brand">
            <BrandMark size={44} />
            <div className="stack">
              <strong className="footer-name">
                {locale === "ar" ? brand.nameAr : brand.name}
              </strong>
              <span className="muted small">
                {locale === "ar" ? brand.taglineAr : brand.tagline}
              </span>
            </div>
          </div>
          <nav aria-label="Footer" className="footer-nav">
            <Link href={`/${locale}/listings`}>{t.nav.listings}</Link>
            <Link href={`/${locale}#trust`}>{t.nav.trust}</Link>
            <Link href={`/${locale}#faq`}>{t.nav.faq}</Link>
            <Link href={`/${locale}/credits`}>{t.footer.credits}</Link>
          </nav>
        </div>
        <p className="footer-endorse">{t.footer.endorsement}</p>
        <p className="disclaimer">{t.footer.disclaimer}</p>
        <p className="muted small">
          {t.footer.demo} © {new Date().getFullYear()} {brand.name}.{" "}
          {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
