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
        "bg.hero": { value: "{colors.gray.200}" },
        "bg.footer": { value: "{colors.gray.100}" },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
