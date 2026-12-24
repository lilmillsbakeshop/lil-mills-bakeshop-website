import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

/**
 * Basic placeholder theme. Brand colors, fonts and component styling are
 * revisited later (see "brand styling pass" in CLAUDE.md).
 *
 * Components should use these tokens (e.g. bg="bg.hero") instead of raw
 * colors, so rebranding is mostly a change to this file.
 */
const fontStack =
  'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

const config = defineConfig({
  theme: {
    tokens: {
      fonts: {
        heading: { value: fontStack },
        body: { value: fontStack },
      },
    },
    semanticTokens: {
      colors: {
        bg: {
          hero: { value: "{colors.gray.200}" },
          subscribe: { value: "{colors.gray.50}" },
          footer: { value: "{colors.gray.100}" },
        },
        fg: {
          // Darker than Chakra's default so error text meets 4.5:1 on white
          // and on the light-gray footer (red.600 is only 4.4:1 there).
          error: { value: "{colors.red.700}" },
        },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
