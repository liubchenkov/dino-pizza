const pizzaDiameterCm: Record<string, number> = {
  small: 20,
  medium: 25,
  large: 30,
  xlarge: 35,
};

export function getSizeLabel(size: string): string {
  const diameter = pizzaDiameterCm[size];

  return diameter ? `${diameter} см` : size;
}
