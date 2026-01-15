export function recognizeIntent(input) {
  const match = input.match(/proposal for (.+)/i);
  return match ? match[1].trim() : null;
}
