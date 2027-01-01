export function AuthCardSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Загружаем форму"
      className="flex w-full max-w-sm animate-pulse flex-col gap-6"
    >
      <div className="flex flex-col items-center gap-2">
        <div className="h-8 w-28 rounded-full bg-secondary" />
        <div className="h-5 w-56 rounded-full bg-secondary" />
      </div>
      <div className="h-16 rounded-xl bg-secondary" />
      <div className="h-16 rounded-xl bg-secondary" />
      <div className="h-10 rounded-full bg-secondary" />
    </div>
  );
}
