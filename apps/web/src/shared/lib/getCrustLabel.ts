const crustLabels: Record<string, string> = {
  crust_traditional: "Традиционное",
  crust_thin: "Тонкое",
};

export function getCrustLabel(crust: string): string {
  return crustLabels[crust] ?? crust;
}
