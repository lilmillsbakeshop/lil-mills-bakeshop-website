import { Box, Container, Flex, Heading, Text } from "@chakra-ui/react";

import { OrderButton } from "~/components/OrderButton";
import { site } from "~/config/site";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  { title: site.name },
  { name: "description", content: `${site.name}: ${site.message}` },
];

export default function Home() {
  return (
    <Flex bg="bg.hero" flex="1" align="center" justify="center" py="16">
      <Container maxW="3xl">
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
      </Container>
    </Flex>
  );
}
