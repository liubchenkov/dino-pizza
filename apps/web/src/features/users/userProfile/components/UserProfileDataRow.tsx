import { cn } from "@/shared/lib/cn";
import { Text } from "@/shared/ui/text";

type UserProfileDataRowProps = {
  label: string;
  value: string | null;
  className?: string;
};

export function UserProfileDataRow({
  label,
  value,
  className,
}: UserProfileDataRowProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1 rounded-2xl bg-background px-4 py-3",
        className,
      )}
    >
      <Text as="dt" size="sm" weight="medium" className="text-muted-foreground">
        {label}
      </Text>
      <Text
        as="dd"
        weight="medium"
        className={value ? "truncate" : "text-muted-foreground"}
      >
        {value ?? "Не указан"}
      </Text>
    </div>
  );
}
