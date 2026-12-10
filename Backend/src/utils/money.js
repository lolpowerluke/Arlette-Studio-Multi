// Prices are stored as integer cents, the API speaks euros
export const toCents = (euros) => Math.round(euros * 100);
export const toEuros = (cents) => (cents == null ? cents : Number(cents) / 100);
