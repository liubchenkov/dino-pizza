const pizzaDiameterCm: Record<string, number> = {
  small: 20,
  medium: 25,
  large: 30,
  xlarge: 35,
};

const sideSizeLabels: Record<string, string> = {
  portion: "1 порция",
  pieces_6: "6 шт",
  pieces_12: "12 шт",
  volume_300: "0,3 л",
  volume_450: "0,45 л",
};

export function getSizeLabel(size: string): string {
  const diameter = pizzaDiameterCm[size];
  if (diameter) {
    return `${diameter} см`;
  }

  return sideSizeLabels[size] ?? size;
}
