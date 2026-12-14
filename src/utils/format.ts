/**
 * Safely escapes HTML and converts backtick-wrapped spans (`code`) into styled <code> elements.
 */
export function formatInlineCode(input: string): string {
  const escaped = input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  return escaped.replace(/`([^`]+)`/g, '<code>$1</code>');
}
