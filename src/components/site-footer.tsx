import { ScanLine } from "lucide-react";
import { PageContainer } from "./page-container";

export function SiteFooter() {
  return (
    <PageContainer
      as="footer"
      className="flex items-center gap-2 border-t border-[#333550] py-4.75 text-[12px] text-[#b4b5cb]"
    >
      <ScanLine size={15} /> Droid Tycoon Helper{" "}
      <span className="ml-auto">Unofficial fan project</span>
    </PageContainer>
  );
}
