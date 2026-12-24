import { Box, Flex, Heading, Text } from "@chakra-ui/react";

import { OrderButton } from "~/components/OrderButton";
import { site } from "~/config/site";
import { Band } from "./Band";

/** Home band 1: logo, name (the page's only h1), message and order button. */
export function Hero() {
  return (
    <Band bg="bg.hero" contentWidth="3xl" py={{ base: "12", md: "20" }}>
      <Flex direction="column" align="center" gap="5" textAlign="center">
        {/* Decorative placeholder; replace with the real logo (add alt text). */}
        <Flex
          aria-hidden="true"
          boxSize="20"
          align="center"
          justify="center"
          borderWidth="1px"
          borderColor="border.emphasized"
          bg="bg.panel"
          fontSize="sm"
        >
          Logo
        </Flex>
        <Heading as="h1" size={{ base: "3xl", md: "5xl" }}>
          {site.name}
        </Heading>
        <Text fontSize={{ base: "md", md: "lg" }}>{site.message}</Text>
        <Box>
          <OrderButton size="lg" />
        </Box>
      </Flex>
    </Band>
  );
}
