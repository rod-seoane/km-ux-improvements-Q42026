export const SUMMARY_MIN_CHARACTERS = 500;
export const summaryCharacterCount = (content: string) => content.trim().length;
export const meetsSummaryMinimum = (content: string) => summaryCharacterCount(content) >= SUMMARY_MIN_CHARACTERS;
