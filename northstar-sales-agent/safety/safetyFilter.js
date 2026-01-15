export function checkSafety(input) {
  return !['scam', 'fraud', 'fake'].some(w =>
    input.toLowerCase().includes(w)
  );
}
