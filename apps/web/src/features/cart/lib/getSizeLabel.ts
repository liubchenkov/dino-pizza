const pizzaDiameterCm: Record<string, number> = {
  small: 20,
  medium: 25,
  large: 30,
  xlarge: 35,
};

/** API size code → what the customer sees: "small" → "20 см". */
export function getSizeLabel(size: string): string {
  const diameter = pizzaDiameterCm[size];

  return diameter ? `${diameter} см` : size;
}
