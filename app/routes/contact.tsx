import {
  Box,
  Button,
  Container,
  Field,
  Heading,
  Input,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
} from "@chakra-ui/react";
import { useEffect, useRef } from "react";
import { data, Form, useNavigation } from "react-router";

import { site } from "~/config/site";
import { Honeypot } from "~/components/Honeypot";
import { sendContactEmail } from "~/lib/email.server";
import { isHoneypotTripped } from "~/lib/honeypot";
import { contactSchema } from "~/lib/schemas.server";
import { validateForm, type FormErrors } from "~/lib/validation.server";
import type { Route } from "./+types/contact";

export const meta: Route.MetaFunction = () => [
  { title: `Contact | ${site.name}` },
  { name: "description", content: `Get in touch with ${site.name}.` },
];

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();

  // Spam trap: a bot filled in the hidden field. Pretend it worked so the bot
  // learns nothing, but send nothing.
  if (isHoneypotTripped(formData)) {
    console.log("[contact] honeypot tripped, submission ignored");
    return { ok: true as const };
  }

  const result = validateForm(contactSchema, formData);

  if (!result.success) {
    const { errors, values } = result;
    return data(
      { ok: false as const, sendFailed: false, errors, values },
      { status: 400 },
    );
  }

  // Never log the submitted values (personal information).
  const sent = await sendContactEmail(result.data);
  if (!sent.ok) {
    // Do not claim success when nothing was sent. Keep what the visitor typed.
    return data(
      {
        ok: false as const,
        sendFailed: true,
        errors: {} as FormErrors,
        values: result.data as Record<string, string>,
      },
      { status: 500 },
    );
  }

  return { ok: true as const };
}

export default function Contact({ actionData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const sending = navigation.state === "submitting";
  const formRef = useRef<HTMLFormElement>(null);

  const errors: FormErrors = actionData?.ok === false ? actionData.errors : {};
  const values: Record<string, string> =
    actionData?.ok === false ? actionData.values : {};
  const hasErrors = Object.keys(errors).length > 0;

  // After each submission: clear the form on success, or move focus to the
  // first invalid field (in page order) so keyboard and screen reader users
  // land on the problem. Runs on every new response, so repeat failures
  // refocus too.
  useEffect(() => {
    if (!actionData) return;
    if (actionData.ok) {
      formRef.current?.reset();
    } else {
      formRef.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"]')
        ?.focus();
    }
  }, [actionData]);

  return (
    <Container maxW="lg" py={{ base: "8", md: "12" }}>
      <Stack gap="6">
        <Stack gap="2">
          <Heading as="h1" size="3xl">
            Contact
          </Heading>
          <Text>{site.contactIntro}</Text>
        </Stack>

        {/* Always rendered so screen readers announce changes to it. */}
        <Box role="status">
          {actionData?.ok && (
            <Text borderWidth="1px" p="3">
              Thanks! Your message has been sent.
            </Text>
          )}
        </Box>
        {actionData?.ok === false && actionData.sendFailed && (
          <Box
            role="alert"
            borderWidth="1px"
            borderColor="border.error"
            bg="bg.error"
            p="3"
          >
            <Text>
              Sorry, we couldn't send your message. Please try again in a
              moment, or email us at {site.email}.
            </Text>
          </Box>
        )}
        {hasErrors && (
          <Box
            role="alert"
            borderWidth="1px"
            borderColor="border.error"
            bg="bg.error"
            p="3"
          >
            <Text>Please fix the errors below and try again.</Text>
          </Box>
        )}

        {/* noValidate: skip the browser's own popups so visitors always see
            our messages (validated on the server, see contactSchema). */}
        <Form method="post" ref={formRef} noValidate>
          <Honeypot />
          <Stack gap="5">
            <SimpleGrid columns={{ base: 1, md: 2 }} gap="5">
              <Field.Root required invalid={!!errors.firstName}>
                <Field.Label>
                  First name <Field.RequiredIndicator />
                </Field.Label>
                <Input
                  name="firstName"
                  autoComplete="given-name"
                  defaultValue={values.firstName}
                />
                <Field.ErrorText>{errors.firstName}</Field.ErrorText>
              </Field.Root>
              <Field.Root required invalid={!!errors.lastName}>
                <Field.Label>
                  Last name <Field.RequiredIndicator />
                </Field.Label>
                <Input
                  name="lastName"
                  autoComplete="family-name"
                  defaultValue={values.lastName}
                />
                <Field.ErrorText>{errors.lastName}</Field.ErrorText>
              </Field.Root>
            </SimpleGrid>

            <Field.Root required invalid={!!errors.email}>
              <Field.Label>
                Email <Field.RequiredIndicator />
              </Field.Label>
              <Input
                name="email"
                type="email"
                autoComplete="email"
                defaultValue={values.email}
              />
              <Field.ErrorText>{errors.email}</Field.ErrorText>
            </Field.Root>

            <Field.Root required invalid={!!errors.message}>
              <Field.Label>
                Message <Field.RequiredIndicator />
              </Field.Label>
              <Textarea name="message" rows={6} defaultValue={values.message} />
              <Field.ErrorText>{errors.message}</Field.ErrorText>
            </Field.Root>

            <Box>
              <Button
                type="submit"
                minH="11"
                loading={sending}
                loadingText="Sending…"
              >
                Submit
              </Button>
            </Box>
          </Stack>
        </Form>
      </Stack>
    </Container>
  );
}
