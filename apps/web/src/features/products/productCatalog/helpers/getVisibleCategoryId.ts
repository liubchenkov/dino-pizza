export type CategoryPosition = {
  id: string;
  top: number;
};

type GetVisibleCategoryIdParams = {
  positions: CategoryPosition[];
  activationLine: number;
  isPageEnd: boolean;
};

export function getVisibleCategoryId(
  params: GetVisibleCategoryIdParams,
): string | undefined {
  if (params.isPageEnd) {
    return params.positions.at(-1)?.id;
  }

  const passedPosition = params.positions.findLast(
    (position) => position.top <= params.activationLine,
  );

  return passedPosition?.id ?? params.positions[0]?.id;
}
