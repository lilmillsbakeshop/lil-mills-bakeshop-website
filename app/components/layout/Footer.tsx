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
import { Fragment, type ReactNode } from "react";
import { FaFacebook, FaInstagram } from "react-icons/fa6";
import { NavLink } from "react-router";

import { SubscribeForm } from "~/components/SubscribeForm";
import { site } from "~/config/site";

const socialIcons = {
  Instagram: FaInstagram,
  Facebook: FaFacebook,
} as const;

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
            <Section title="Bakeshop Hours">
              <Box as="dl" display="grid" gridTemplateColumns="auto 1fr" columnGap="4" rowGap="1">
                {site.hours.map(({ day, hours }) => (
                  <Fragment key={day}>
                    <Box as="dt">{day}</Box>
                    <Box as="dd" m="0">
                      {hours}
                    </Box>
                  </Fragment>
                ))}
              </Box>
            </Section>

            <Section title="Visit Us">
              <Flex>
                {site.social.map((item) => {
                  const Icon = socialIcons[item.label];
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      aria-label={item.label}
                      display="inline-flex"
                      alignItems="center"
                      justifyContent="flex-start"
                      minW="11"
                      minH="11"
                      fontSize="2xl"
                    >
                      <Icon aria-hidden="true" />
                    </Link>
                  );
                })}
              </Flex>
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

          <Text fontSize="sm" borderTopWidth="1px" pt="5">
            © {site.name}
          </Text>
        </Stack>
      </Container>
    </Box>
  );
}
