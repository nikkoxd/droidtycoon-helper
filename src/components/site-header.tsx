import { House } from "lucide-react";
import { Link, useParams } from "react-router";
import { PageContainer } from "./page-container";
import { modules } from "./tracker-section";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "./ui/navigation-menu";

const navLinkClassName =
  "flex-row items-center gap-2 px-3 font-medium whitespace-nowrap text-muted-foreground";

export function SiteHeader() {
  const { slug: activeSlug } = useParams();

  return (
    <header className="border-b border-border bg-card">
      <PageContainer className="flex min-h-18.5 items-center py-3">
        <NavigationMenu aria-label="Main navigation" viewport={false}>
          <NavigationMenuList className="flex-wrap justify-start">
            <NavigationMenuItem>
              <NavigationMenuLink
                asChild
                active={activeSlug === undefined}
                className={navLinkClassName}
              >
                <Link to="/">
                  <House aria-hidden="true" />
                  Home
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
            {modules.map(({ icon: Icon, slug, title }) =>
              slug ? (
                <NavigationMenuItem key={slug}>
                  <NavigationMenuLink
                    asChild
                    active={slug === activeSlug}
                    className={navLinkClassName}
                  >
                    <Link to={`/trackers/${slug}`}>
                      <Icon aria-hidden="true" />
                      {title}
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ) : null,
            )}
          </NavigationMenuList>
        </NavigationMenu>
      </PageContainer>
    </header>
  );
}
