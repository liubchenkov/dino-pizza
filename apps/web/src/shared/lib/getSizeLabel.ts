const pizzaDiameterCm: Record<string, number> = {
  small: 20,
  medium: 25,
  large: 30,
  xlarge: 35,
};

const sideSizeLabels: Record<string, string> = {
  portion: "1 порция",
  pieces_1: "1 шт",
  pieces_4: "4 шт",
  pieces_6: "6 шт",
  pieces_8: "8 шт",
  pieces_12: "12 шт",
  pieces_16: "16 шт",
  volume_300: "0,3 л",
  volume_330: "0,33 л",
  volume_450: "0,45 л",
  volume_500: "0,5 л",
  volume_850: "0,85 л",
  volume_1000: "1 л",
};

export function getSizeLabel(size: string): string {
  const diameter = pizzaDiameterCm[size];
  if (diameter) {
    return `${diameter} см`;
  }

  return sideSizeLabels[size] ?? size;
}
