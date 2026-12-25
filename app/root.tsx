import { Button, Container, Heading, Text } from "@chakra-ui/react";
import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import type { ReactNode } from "react";

import type { Route } from "./+types/root";
import { site } from "~/config/site";
import { SiteShell } from "~/components/layout/SiteShell";
import { Provider } from "~/components/ui/provider";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <Provider>{children}</Provider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <SiteShell>
      <Outlet />
    </SiteShell>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const status = isRouteErrorResponse(error) ? error.status : undefined;
  const text =
    (status === 429 && site.errors[429]) ||
    (status === 404 && site.errors[404]) ||
    site.errors.fallback;

  return (
    <SiteShell>
      <title>{`${text.title} | ${site.name}`}</title>
      <Container py="16">
        <Heading as="h1" size="3xl" mb="4">
          {text.title}
        </Heading>
        <Text mb="6" fontSize="lg">
          {text.body}
        </Text>
        <Button asChild minH="11">
          <Link to="/">{site.errors.homeLink}</Link>
        </Button>
      </Container>
    </SiteShell>
  );
}
