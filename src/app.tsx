import { useEffect, type ReactNode } from "react";
import { Navigate, Route, Routes, useParams } from "react-router";
import { CritCalculator } from "./components/crit-calculator";
import { PageContainer } from "./components/page-container";
import { RebirthPlanner } from "./components/rebirth-planner";
import { SiteFooter } from "./components/site-footer";
import { SiteHeader } from "./components/site-header";
import { modules, TrackerSection } from "./components/tracker-section";
import { UpgradeCosts } from "./components/upgrade-costs";

export function App() {
  return (
    <Routes>
      <Route
        index
        element={
          <Page>
            <TrackerSection />
          </Page>
        }
      />
      <Route
        path="trackers/droid-planner"
        element={<Navigate to="/trackers/rebirth-planner" replace />}
      />
      <Route path="trackers/:slug" element={<TrackerPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function TrackerPage() {
  const { slug } = useParams();
  const module = modules.find((entry) => entry.slug === slug);
  if (!module) return <Navigate to="/" replace />;

  return (
    <Page trackerTitle={module.title}>
      {slug === "rebirth-planner" && <RebirthPlanner />}
      {slug === "crit-calculator" && <CritCalculator />}
      {slug === "upgrade-costs" && <UpgradeCosts />}
    </Page>
  );
}

function Page({
  children,
  trackerTitle,
}: {
  children?: ReactNode;
  trackerTitle?: string;
}) {
  useEffect(() => {
    document.title = trackerTitle
      ? `${trackerTitle} | Droid Tycoon`
      : "Droid Tycoon | Tracker Hub";
  }, [trackerTitle]);

  return (
    <div className={trackerTitle ? "flex min-h-screen flex-col" : undefined}>
      <SiteHeader />
      <PageContainer
        as="main"
        aria-label={trackerTitle}
        className={trackerTitle ? "flex-1" : undefined}
      >
        {children}
      </PageContainer>
      <SiteFooter />
    </div>
  );
}
