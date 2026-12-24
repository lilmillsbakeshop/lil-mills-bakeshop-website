import { SubscribeForm } from "~/components/SubscribeForm";
import { Band } from "./Band";

/** Home band 4 (last, just above the footer): mailing list signup. */
export function SubscribeSection() {
  return (
    <Band
      bg="bg.subscribe"
      contentWidth="3xl"
      aria-labelledby="subscribe-heading"
      // Soak up leftover height while Home is short, so the footer stays at
      // the bottom of the screen without a blank gap.
      flex="1"
      display="flex"
      alignItems="center"
    >
      <SubscribeForm />
    </Band>
  );
}
