export const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);

export const formatNumber = (value: number, fractionDigits = 0) =>
  Number.isFinite(value)
    ? value.toFixed(fractionDigits)
    : (0).toFixed(fractionDigits);
