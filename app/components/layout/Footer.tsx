import {
  Box,
  Container,
  Flex,
  Heading,
  Link,
  SimpleGrid,
  Stack,
  Text,
} from "@chakra-ui/react";
import type { ReactNode } from "react";
import { NavLink } from "react-router";

import { SubscribeForm } from "~/components/SubscribeForm";
import { site } from "~/config/site";

function Section({
  title,
  children,
}: {
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <Stack gap="2">
      <Heading as="h2" size="md">
        {title}
      </Heading>
      {children}
    </Stack>
  );
}

export function Footer() {
  return (
    <Box as="footer" bg="bg.footer" borderTopWidth="1px">
      <Container maxW="5xl" py={{ base: "8", md: "10" }}>
        <Stack gap={{ base: "8", md: "10" }}>
          <SubscribeForm />

          <SimpleGrid columns={{ base: 1, md: 3 }} gap="8">
            <Section title="Hours">
              {site.hours.map((line) => (
                <Text key={line}>{line}</Text>
              ))}
            </Section>

            <Section title="Find us">
              <Text>
                {site.address.lines.map((line, i) => (
                  <span key={line}>
                    {i > 0 && <br />}
                    {line}
                  </span>
                ))}
              </Text>
              <Link href={site.address.mapUrl} variant="underline" w="fit-content">
                View map
              </Link>
            </Section>

            <Section
              title={
                <Link asChild variant="underline">
                  <NavLink to="/contact">Contact</NavLink>
                </Link>
              }
            >
              <Link
                href={`tel:${site.phone.tel}`}
                variant="underline"
                w="fit-content"
              >
                {site.phone.display}
              </Link>
              <Link
                href={`mailto:${site.email}`}
                variant="underline"
                w="fit-content"
              >
                {site.email}
              </Link>
            </Section>
          </SimpleGrid>

          <Flex
            justify="space-between"
            wrap="wrap"
            gap="3"
            fontSize="sm"
            borderTopWidth="1px"
            pt="5"
          >
            <Flex gap="4" wrap="wrap">
              {site.social.map((item) => (
                <Link key={item.label} href={item.href} variant="underline">
                  {item.label}
                </Link>
              ))}
            </Flex>
            <Text>© {site.name}</Text>
          </Flex>
        </Stack>
      </Container>
    </Box>
  );
}
