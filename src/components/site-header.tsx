import { Bot } from "lucide-react";
import { PageContainer } from "./page-container";

export function SiteHeader({ homeHref = "#" }: { homeHref?: string }) {
  return (
    <header className="border-b border-[#333550] bg-[#191b32]">
      <PageContainer className="flex h-18.5 items-center gap-6 mobile:gap-3.25">
        <a className="flex items-center gap-2.5 text-[19px] font-extrabold tracking-[-0.8px]" href={homeHref}>
          <span className="grid size-9.25 place-items-center rounded-xl bg-[#28253e] text-[#bcafff]">
            <Bot />
          </span>
          Droid Tycoon
        </a>
        <span className="h-5 border-l border-[#333550] mobile:hidden" />
      </PageContainer>
    </header>
  );
}
