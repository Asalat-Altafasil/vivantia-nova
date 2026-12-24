// VIVANTIA NOVA — language hook for auth pages (Stage 4).
// Same pattern as landing-page PageShell: ?lang=ar opens Arabic RTL,
// toggle switches in place; every localized string re-renders.
import { useEffect, useState } from "react";
import type { Lang } from "./authContent";

export function useLang(): [Lang, () => void] {
  const [lang, setLang] = useState<Lang>(() =>
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("lang") === "ar"
      ? "ar"
      : "en",
  );
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  return [lang, () => setLang((l) => (l === "ar" ? "en" : "ar"))];
}
