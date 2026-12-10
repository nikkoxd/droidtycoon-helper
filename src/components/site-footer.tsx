import { ScanLine } from "lucide-react";
import { PageContainer } from "./page-container";

export function SiteFooter() {
  return (
    <PageContainer
      as="footer"
      className="flex items-center gap-2 border-t border-border py-4.75 text-[12px] text-muted-foreground"
    >
      <ScanLine size={15} /> Droid Tycoon Helper{" "}
      <span className="ml-auto">Unofficial fan project</span>
    </PageContainer>
  );
}
