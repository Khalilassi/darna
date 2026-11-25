import Link from "next/link";
import { ListingCard } from "@/components/ListingCard";
import { StoreButtons } from "@/components/StoreButtons";
import { fetchListings } from "@/lib/api";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { notFound } from "next/navigation";

// Landing is static but the "latest homes" strip refreshes every 5 minutes (and is skipped if the API is down).
export const revalidate = 300;

export default async function Landing({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = getDict(locale);
  const latest = await fetchListings(
    { page: 1, page_size: 6, sort: "newest" },
    locale,
  );
  const homes = latest.ok ? latest.data.items : [];
  return (
    <>
      <section className="hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="hero-photo"
          src="/brand/hero-madinaty.jpg"
          alt={t.hero.photoAlt}
          width={1500}
          height={1000}
          fetchPriority="high"
        />
        <div className="container hero-inner">
          <p className="eyebrow">{t.hero.eyebrow}</p>
          <h1>{t.hero.title}</h1>
          <p className="lead">{t.hero.subtitle}</p>
          <div className="cta-row">
            <Link className="btn btn-light btn-lg" href={`/${locale}/listings`}>
              {t.hero.ctaBrowse}
            </Link>
            <a className="btn btn-ghost-light btn-lg" href="#app">
              {t.hero.ctaApp}
            </a>
          </div>
          <dl className="facts">
            {t.hero.facts.map((f) => (
              <div key={f.label} className="fact">
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {homes.length > 0 && (
        <section className="section" aria-labelledby="latest-title">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="latest-title">{t.latest.title}</h2>
                <p className="muted">{t.latest.subtitle}</p>
              </div>
              <Link className="btn btn-outline" href={`/${locale}/listings`}>
                {t.latest.viewAll}
              </Link>
            </div>
            <div className="listing-grid">
              {homes.map((l) => (
                <ListingCard key={l.id} l={l} locale={locale} t={t} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="value-title">
        <div className="container">
          <h2 id="value-title" className="section-title">
            {t.value.title}
          </h2>
          <ul className="value-grid">
            {t.value.items.map((v, i) => (
              <li key={v.title} className="card value">
                <span className="value-num" aria-hidden>
                  {(i + 1).toLocaleString(locale === "ar" ? "ar-EG" : "en")}
                </span>
                <h3>{v.title}</h3>
                <p>{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="how"
        className="section section-muted"
        aria-labelledby="how-title"
      >
        <div className="container">
          <h2 id="how-title" className="section-title">
            {t.how.title}
          </h2>
          <div className="how-grid">
            {[t.how.buyers, t.how.owners].map((track) => (
              <div key={track.title} className="card">
                <h3>{track.title}</h3>
                <ol className="steps">
                  {track.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="trust" className="section" aria-labelledby="trust-title">
        <div className="container">
          <h2 id="trust-title" className="section-title">
            {t.trust.title}
          </h2>
          <p className="lead narrow">{t.trust.intro}</p>
          <dl className="trust-grid">
            {t.trust.labels.map((l) => (
              <div key={l.key} className="card trust-item">
                <dt>
                  <span className={`prov prov-${l.key}`}>{l.title}</span>
                </dt>
                <dd>{l.body}</dd>
              </div>
            ))}
          </dl>
          <div className="notice notice-info">
            <strong>{t.trust.disclaimerTitle}</strong>
            <p>{t.trust.disclaimer}</p>
          </div>
        </div>
      </section>

      <section
        id="faq"
        className="section section-muted"
        aria-labelledby="faq-title"
      >
        <div className="container narrow">
          <h2 id="faq-title" className="section-title">
            {t.faq.title}
          </h2>
          <div className="faq">
            {t.faq.items.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="app" className="section" aria-labelledby="app-title">
        <div className="container app-box card">
          <div>
            <h2 id="app-title" className="section-title">
              {t.app.title}
            </h2>
            <p>{t.app.body}</p>
          </div>
          <StoreButtons t={t} />
        </div>
      </section>
    </>
  );
}
