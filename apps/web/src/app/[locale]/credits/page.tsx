import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { alternates, getDict, isLocale } from "@/lib/i18n";
import credits from "@/lib/photoCredits.json";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: getDict(locale).credits.title,
    alternates: alternates(locale, "/credits"),
    robots: { index: false },
  };
}

export default async function Credits({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale).credits;
  return (
    <div className="container section stack gap-lg">
      <header className="stack gap-sm">
        <h1>{t.title}</h1>
        <p className="muted">{t.intro}</p>
      </header>
      <div className="table-wrap">
        <table className="credits-table">
          <thead>
            <tr>
              <th scope="col">{t.photo}</th>
              <th scope="col">{t.author}</th>
              <th scope="col">{t.license}</th>
              <th scope="col">{t.source}</th>
            </tr>
          </thead>
          <tbody>
            {credits.map((c) => (
              <tr key={c.file}>
                <td dir="auto">{c.title}</td>
                <td dir="auto">{c.author}</td>
                <td>{c.license}</td>
                <td>
                  <a href={c.source} rel="noopener noreferrer" target="_blank">
                    {new URL(c.source).hostname}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
