import { formatRelative } from "../i18n/format";

const now = new Date("2026-11-12T12:00:00Z");
const ago = (s: number) => new Date(now.getTime() - s * 1000).toISOString();

describe("formatRelative", () => {
  const original = (Intl as { RelativeTimeFormat?: unknown }).RelativeTimeFormat;
  // Hermes (the native JS engine) has no Intl.RelativeTimeFormat; calling it crashed Messages and Deals.
  beforeAll(() => {
    delete (Intl as { RelativeTimeFormat?: unknown }).RelativeTimeFormat;
  });
  afterAll(() => {
    (Intl as { RelativeTimeFormat?: unknown }).RelativeTimeFormat = original;
  });

  it("works without Intl.RelativeTimeFormat", () => {
    expect(formatRelative(ago(5 * 60), "en", now)).toBe("5 minutes ago");
    expect(formatRelative(ago(3600), "en", now)).toBe("1 hour ago");
    expect(formatRelative(ago(86400), "en", now)).toBe("yesterday");
    expect(formatRelative(ago(10), "en", now)).toBe("just now");
  });

  it("uses Arabic plural forms", () => {
    expect(formatRelative(ago(60), "ar", now)).toBe("منذ دقيقة");
    expect(formatRelative(ago(120), "ar", now)).toBe("منذ دقيقتين");
    expect(formatRelative(ago(5 * 60), "ar", now)).toBe("منذ ٥ دقائق");
    expect(formatRelative(ago(15 * 3600), "ar", now)).toBe("منذ ١٥ ساعة");
    expect(formatRelative(ago(86400), "ar", now)).toBe("أمس");
    expect(formatRelative(ago(3 * 86400), "ar", now)).toBe("منذ ٣ أيام");
    expect(formatRelative(ago(10), "ar", now)).toBe("الآن");
  });

  it("handles future times, missing and invalid input", () => {
    expect(formatRelative(new Date(now.getTime() + 2 * 3600 * 1000).toISOString(), "en", now)).toBe("in 2 hours");
    expect(formatRelative(null, "en", now)).toBe("");
    expect(formatRelative("not-a-date", "en", now)).toBe("");
  });
});
