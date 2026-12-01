import { he } from "@/locales/he";

const SYMBOLS = { ILS: "₪", USD: "$", EUR: "€" };

// Listings saved before currency existed were entered in dollars, so they keep "$".
export function formatPrice(listing) {
  if (!listing || listing.price_on_request || listing.price == null) {
    return he.listingDisplay.priceOnRequest;
  }
  const symbol = SYMBOLS[listing.currency] || "$";
  return `${symbol}${Number(listing.price).toLocaleString()}`;
}
