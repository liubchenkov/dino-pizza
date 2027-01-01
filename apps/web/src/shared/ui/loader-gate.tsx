import type { ReactNode } from "react";

type LoaderGateProps = {
  isLoading: boolean;
  loader: ReactNode;
  children: ReactNode;
};

function LoaderGate({ isLoading, loader, children }: LoaderGateProps) {
  return isLoading ? loader : children;
}

export { LoaderGate };
