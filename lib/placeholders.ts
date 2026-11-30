/** Matches a "[PLACEHOLDER: ...]" marker inside a copy string. */
export const PLACEHOLDER = /(\[PLACEHOLDER:[^\]]*\])/;

export const isPlaceholder = (text: string) => PLACEHOLDER.test(text);

/** Markers show while developing. A production build outputs nothing for them. */
export const SHOW_PLACEHOLDERS = process.env.NODE_ENV !== "production";
