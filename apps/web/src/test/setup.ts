import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => cleanup());

// next/font is compiled by Next.js; in unit tests return a stable class/variable instead.
vi.mock("next/font/google", () => ({
  IBM_Plex_Sans_Arabic: () => ({ className: "font-brand", variable: "font-brand-var", style: { fontFamily: "IBM Plex Sans Arabic" } }),
}));
