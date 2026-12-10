import { useEffect } from "react";
import { PageContainer } from "./components/page-container";
import { SiteFooter } from "./components/site-footer";
import { SiteHeader } from "./components/site-header";
import { modules, TrackerSection } from "./components/tracker-section";

export function App() {
  const slug = new URLSearchParams(window.location.search).get("module");
  const module = modules.find((entry) => entry.slug === slug);

  useEffect(() => {
    if (module) document.title = `${module.title} | Droid Tycoon`;
  }, [module]);

  return (
    <div className={module ? "flex min-h-screen flex-col" : undefined}>
      <SiteHeader homeHref={module ? "?" : undefined} />
      <PageContainer as="main" aria-label={module?.title} className={module ? "flex-1" : undefined}>
        {!module && <TrackerSection />}
      </PageContainer>
      <SiteFooter />
    </div>
  );
}
