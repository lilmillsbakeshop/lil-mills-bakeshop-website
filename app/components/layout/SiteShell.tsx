import { Box, Flex, SkipNavContent, SkipNavLink } from "@chakra-ui/react";
import type { ReactNode } from "react";

import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

/**
 * Page frame shared by every route: skip link, header/nav, main content, footer.
 */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <Flex direction="column" minH="100dvh">
      <SkipNavLink>Skip to main content</SkipNavLink>
      {/* Future: optional announcement banner goes here, above the header. */}
      <Navbar />
      <SkipNavContent asChild>
        <Flex as="main" direction="column" flex="1">
          {children}
        </Flex>
      </SkipNavContent>
      <Footer />
    </Flex>
  );
}
