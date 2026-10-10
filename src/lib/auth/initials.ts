/** Up to two capital letters for the avatar: "Jane Q. Public" → "JP", "jane@example.com" → "J". */
export function initialsOf(name: string | null | undefined, email?: string | null): string {
  const words = (name ?? '')
    .trim()
    .split(/\s+/)
    .filter((word) => /\p{L}/u.test(word));
  const letters = (word: string) => Array.from(word.match(/\p{L}/u)?.[0] ?? '');
  if (words.length >= 2)
    return (letters(words[0]!)[0]! + letters(words[words.length - 1]!)[0]!).toUpperCase();
  if (words.length === 1) return letters(words[0]!)[0]!.toUpperCase();
  const fromEmail = (email ?? '').match(/\p{L}/u)?.[0];
  return fromEmail ? fromEmail.toUpperCase() : '?';
}
