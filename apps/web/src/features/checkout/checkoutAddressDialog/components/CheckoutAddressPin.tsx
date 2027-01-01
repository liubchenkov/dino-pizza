export function CheckoutAddressPin() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-full flex-col items-center"
    >
      <span className="size-8 rounded-full bg-primary shadow-md" />
      <span className="h-4 w-1 rounded-b-full bg-black" />
    </div>
  );
}
