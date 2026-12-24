import { Box, Container, type BoxProps } from "@chakra-ui/react";
import type { ReactNode } from "react";

type BandProps = Omit<BoxProps, "children"> & {
  children: ReactNode;
  /** Max width of the centered content, as a Chakra container size. */
  contentWidth?: "3xl" | "5xl";
};

/**
 * One full-width section ("band") of a page: a background color across the
 * whole width, with the content centered in a container. Home is a stack of
 * these. Pass `aria-labelledby` (pointing at the band's heading) so the band
 * is announced as a landmark region.
 */
export function Band({ children, contentWidth = "5xl", ...props }: BandProps) {
  return (
    <Box as="section" py={{ base: "10", md: "16" }} {...props}>
      <Container maxW={contentWidth}>{children}</Container>
    </Box>
  );
}
