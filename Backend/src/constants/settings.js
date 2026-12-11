// Defaults for the admin settings ("Overzicht Website") when the database has no value yet.
// Migration 13-settings-defaults writes them in, so the admin page shows what is really stored.
export const SETTING_DEFAULTS = {
  bufferDays: 0,
  maxBufferDays: 16 * 7,  // 16 weeks: how far ahead a rental may start
  maxRentalDays: 365,     // longest rental period
  minimumPrice: 0,       // in cents
  arletteEmail: '',      // gets the order, pickup and return mails; '' = none
  minimumPriceCheckedAt: null, // 'YYYY-MM-DD' an admin last set or confirmed the minimum price; dashboard asks yearly
};
