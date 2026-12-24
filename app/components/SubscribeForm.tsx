import {
  Box,
  Button,
  Field,
  Flex,
  Heading,
  Input,
  Text,
  VisuallyHidden,
} from "@chakra-ui/react";
import { useEffect, useRef } from "react";
import { useFetcher } from "react-router";

import { Honeypot } from "~/components/Honeypot";
import { site } from "~/config/site";
import type { action } from "~/routes/subscribe";

/**
 * Mailing list signup. Submits in the background (fetcher) to the /subscribe
 * route, so it can sit in any band on any page. Requires JavaScript.
 */
export function SubscribeForm() {
  const fetcher = useFetcher<typeof action>();
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const result = fetcher.data;
  const error = result?.ok === false ? result.errors.email : undefined;
  const email = result?.ok === false ? result.values.email : undefined;

  // After each response: clear on success, or focus the email field on error.
  useEffect(() => {
    if (!result) return;
    if (result.ok) formRef.current?.reset();
    else inputRef.current?.focus();
  }, [result]);

  return (
    <Box textAlign="center">
      <Heading as="h2" id="subscribe-heading" size="2xl" mb="4">
        {site.subscribe.heading}
      </Heading>
      <Text mb="5" fontSize={{ base: "md", md: "lg" }}>
        {site.subscribe.intro}
      </Text>
      <fetcher.Form method="post" action="/subscribe" ref={formRef} noValidate>
        <Honeypot />
        <Field.Root required invalid={!!error} maxW={{ md: "lg" }} mx="auto">
          <VisuallyHidden asChild>
            <Field.Label>Email address</Field.Label>
          </VisuallyHidden>
          <Flex
            gap="3"
            direction={{ base: "column", md: "row" }}
            align={{ md: "flex-start" }}
            w="full"
          >
            <Input
              ref={inputRef}
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Email address"
              bg="bg"
              defaultValue={email}
            />
            <Button
              type="submit"
              minH="11"
              flexShrink={0}
              loading={fetcher.state === "submitting"}
              loadingText="Joining…"
            >
              {site.subscribe.button}
            </Button>
          </Flex>
          <Field.ErrorText>{error}</Field.ErrorText>
        </Field.Root>
      </fetcher.Form>
      {site.subscribe.fineprint && (
        <Text fontSize="sm" mt="3">
          {site.subscribe.fineprint}
        </Text>
      )}
      {/* Always rendered so screen readers announce changes to it. */}
      <Box role="status" mt="2">
        {result?.ok && (
          <Text fontWeight="medium">
            Thanks! Check your email and click the link to confirm your
            subscription.
          </Text>
        )}
      </Box>
      {result?.ok === false && result.failed && (
        <Box role="alert" mt="2">
          <Text color="fg.error">
            Sorry, we couldn't sign you up right now. Please try again in a
            moment.
          </Text>
        </Box>
      )}
    </Box>
  );
}
