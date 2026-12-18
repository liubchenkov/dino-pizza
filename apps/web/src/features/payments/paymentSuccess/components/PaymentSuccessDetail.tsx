import { Text } from "@/shared/ui/text";

type PaymentSuccessDetailProps = {
  label: string;
  value: string;
};

export function PaymentSuccessDetail({
  label,
  value,
}: PaymentSuccessDetailProps) {
  return (
    <div className="flex flex-col">
      <Text as="dt" weight="medium" className="text-muted-foreground">
        {label}
      </Text>
      <Text as="dd" weight="medium">
        {value}
      </Text>
    </div>
  );
}
