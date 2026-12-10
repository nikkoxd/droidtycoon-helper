import { Bot } from "lucide-react";
import { Link } from "react-router";
import { PageContainer } from "./page-container";

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-card">
      <PageContainer className="flex h-18.5 items-center gap-6 mobile:gap-3.25">
        <Link
          className="flex items-center gap-2.5 text-[19px] font-extrabold tracking-[-0.8px]"
          to="/"
        >
          <span className="grid size-9.25 place-items-center rounded-xl bg-accent text-[#bcafff]">
            <Bot />
          </span>
          Droid Tycoon
        </Link>
        <span className="h-5 border-l border-border mobile:hidden" />
      </PageContainer>
    </header>
  );
}
