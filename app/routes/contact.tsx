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
import {
  checkEmail,
  checkRequired,
  compactErrors,
  getText,
  type FieldErrors,
} from "~/lib/validation.server";
import type { Route } from "./+types/contact";

type ContactField = "firstName" | "lastName" | "email" | "message";
type ContactValues = Record<ContactField, string>;

export const meta: Route.MetaFunction = () => [
  { title: `Contact | ${site.name}` },
  { name: "description", content: `Get in touch with ${site.name}.` },
];

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const values: ContactValues = {
    firstName: getText(formData, "firstName"),
    lastName: getText(formData, "lastName"),
    email: getText(formData, "email"),
    message: getText(formData, "message"),
  };

  const errors: FieldErrors<ContactField> = compactErrors({
    firstName: checkRequired(values.firstName, "First name", 100),
    lastName: checkRequired(values.lastName, "Last name", 100),
    email: checkEmail(values.email),
    message: checkRequired(values.message, "Message", 5000),
  });

  if (Object.keys(errors).length > 0) {
    return data({ ok: false as const, errors, values }, { status: 400 });
  }

  // TODO: send the message to the owner by email once an email service is
  // chosen. Until then submissions are validated and discarded. Do not log
  // the submitted values (personal information).
  console.log("[contact] submission received (sending not implemented yet)");

  return { ok: true as const };
}

export default function Contact({ actionData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const sending = navigation.state === "submitting";
  const formRef = useRef<HTMLFormElement>(null);

  const errors = actionData?.ok === false ? actionData.errors : {};
  const values: Partial<ContactValues> =
    actionData?.ok === false ? actionData.values : {};
  const hasErrors = Object.keys(errors).length > 0;

  // Clear the form after a successful submission.
  useEffect(() => {
    if (actionData?.ok) formRef.current?.reset();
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
        {hasErrors && (
          <Box role="alert" borderWidth="1px" borderColor="border.error" p="3">
            <Text>Please fix the errors below and try again.</Text>
          </Box>
        )}

        <Form method="post" ref={formRef}>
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
