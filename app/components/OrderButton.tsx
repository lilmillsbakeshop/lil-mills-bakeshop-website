import { Button, type ButtonProps } from "@chakra-ui/react";

import { site } from "~/config/site";

/** Link to the external ordering page, styled as a button. */
export function OrderButton(props: ButtonProps) {
  return (
    <Button asChild minH="11" fontWeight="bold" {...props}>
      <a href={site.orderUrl}>Order online</a>
    </Button>
  );
}
