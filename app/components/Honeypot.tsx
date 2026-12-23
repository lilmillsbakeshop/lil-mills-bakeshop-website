import { Box } from "@chakra-ui/react";

import { HONEYPOT_FIELD } from "~/lib/honeypot";

/**
 * Hidden spam-trap field for forms (see `lib/honeypot.ts`).
 *
 * It is moved off-screen rather than `display: none`, because some bots skip
 * fields that are display-none. Real visitors are kept out by:
 * - `aria-hidden`: screen readers skip it
 * - `tabIndex={-1}`: keyboard users can't tab into it
 * - `autoComplete="off"`: browsers won't autofill it
 */
export function Honeypot() {
  return (
    <Box
      aria-hidden="true"
      position="absolute"
      left="-10000px"
      w="1px"
      h="1px"
      overflow="hidden"
    >
      <label>
        Leave this field empty
        <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" />
      </label>
    </Box>
  );
}
