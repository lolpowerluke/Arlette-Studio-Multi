// Prices are stored as integer cents, the API speaks euros
export const toCents = (euros) => Math.round(euros * 100);
export const toEuros = (cents) => (cents == null ? cents : Number(cents) / 100);

/** "€15" or "€15,60", like the frontend's formatEuros. Takes euros. */
export const formatEuros = (euros) => {
  const cents = toCents(euros);
  return cents % 100 === 0 ? `€${cents / 100}` : `€${(cents / 100).toFixed(2).replace('.', ',')}`;
};
