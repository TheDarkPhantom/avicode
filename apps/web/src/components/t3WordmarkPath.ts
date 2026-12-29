import { AVICODE_MARK_PATH } from "~/avicode/aviCodeMarkPath";

/** The "T3" glyphs, in the 15.5309 37 94.3941 56.96 view box. Shared with canvas renderers. */
export const T3_WORDMARK_VIEWBOX = {
  x: 15.5309,
  y: 37,
  width: 94.3941,
  height: 56.96,
} as const;

// Avi Code addition: surfaces that draw the T3 glyphs from their path draw the Avi Code mark.
export const T3_WORDMARK_PATH = AVICODE_MARK_PATH;
