export function formatCardExpiry(expMonth: number, expYear: number): string {
  const month = String(expMonth).padStart(2, "0");
  const year = String(expYear).slice(-2);

  return `${month}/${year}`;
}
