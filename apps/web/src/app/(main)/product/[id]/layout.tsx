import { Container } from "@/shared/ui/container";

export default function ProductLayout({
  children,
}: LayoutProps<"/product/[id]">) {
  return (
    <Container className="pt-10 pb-[102px]">
      <div className="overflow-hidden rounded-[1.5rem] bg-background">
        {children}
      </div>
    </Container>
  );
}
