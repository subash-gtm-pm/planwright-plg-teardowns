export function money(amount: number | null, currency: "USD" | "EUR"): string {
  if (amount === null) return "Custom";
  const symbol = currency === "USD" ? "$" : "€";
  const rounded = Math.round(amount * 100) / 100;
  const whole = Math.abs(rounded - Math.round(rounded)) < 1e-9;
  return (
    symbol +
    rounded.toLocaleString("en-US", {
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2,
    })
  );
}

export function num(value: number): string {
  return value.toLocaleString("en-US");
}
