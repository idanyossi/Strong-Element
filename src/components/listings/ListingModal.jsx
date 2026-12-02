import React, { useEffect, useRef, useState } from "react";
import { Bed, Bath, Building, Car, ChevronLeft, ChevronRight, Maximize, MapPin, PlayCircle, Sun, X, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { he } from "@/locales/he";
import { formatPrice } from "@/lib/listing-format";

const { listingModal: t, propertyTypeLabels, statusLabels, listingCategoryLabels, listingDisplay: d } = he;

export default function ListingModal({ listing, onClose }) {
  const closeButtonRef = useRef(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  // Main photo first, then the gallery, without duplicates.
  const photos = listing
    ? [...new Set([listing.image_url, ...(listing.gallery_urls || [])].filter(Boolean))]
    : [];

  useEffect(() => {
    setPhotoIndex(0);
  }, [listing]);

  useEffect(() => {
    if (!listing) return undefined;

    closeButtonRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [listing, onClose]);

  if (!listing) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="listing-dialog-title"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-[#0A1628]">
          <img
            src={photos[photoIndex] || "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80"}
            alt={photos.length > 1 ? `${listing.title} – ${t.photo} ${photoIndex + 1} ${t.photoOf} ${photos.length}` : listing.title}
            className="w-full h-full object-contain"
          />
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setPhotoIndex((i) => (i - 1 + photos.length) % photos.length)}
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
                aria-label={t.prevPhoto}
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setPhotoIndex((i) => (i + 1) % photos.length)}
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
                aria-label={t.nextPhoto}
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <span dir="ltr" className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white" aria-live="polite">
                {photoIndex + 1} / {photos.length}
              </span>
            </>
          )}
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center bg-black/50 text-white transition-colors hover:bg-black/70"
            type="button"
            aria-label={t.closeAria}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
          <div className="absolute right-3 top-3 flex gap-2">
            <span className="bg-[#0A1628]/90 text-white text-[10px] font-semibold px-3 py-1 tracking-wider uppercase">
              {statusLabels[listing.status] || listing.status?.replace("_", " ") || t.forSale}
            </span>
            {listing.is_featured && (
              <span className="bg-white/90 text-[#0A1628] text-[10px] font-semibold px-3 py-1 tracking-wider uppercase">
                {t.featured}
              </span>
            )}
          </div>
        </div>

        {photos.length > 1 && (
          <div className="flex gap-2 overflow-x-auto px-6 pt-4">
            {photos.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setPhotoIndex(i)}
                aria-label={`${t.photo} ${i + 1}`}
                aria-current={i === photoIndex ? "true" : undefined}
                className={`h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border-2 ${
                  i === photoIndex ? "border-[#082b86]" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[#082b86] font-bold text-2xl">
                {formatPrice(listing)}
              </p>
              <h2 id="listing-dialog-title" className="mt-1 text-xl font-bold text-[#0A1628] leading-tight">
                {listing.title}
              </h2>
            </div>
            <span className="bg-slate-100 text-slate-600 text-xs px-3 py-1 font-medium capitalize whitespace-nowrap">
              {propertyTypeLabels[listing.property_type] || listing.property_type?.replace("_", " ")}
            </span>
          </div>

          {(listing.neighborhood || listing.city) && (
            <p className="mt-2 text-slate-400 text-sm flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              {listing.neighborhood}
              {listing.city ? `, ${listing.city}` : ""}
            </p>
          )}

          {listing.address && (
            <p className="mt-1 text-slate-400 text-sm">{listing.address}</p>
          )}

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-6 text-slate-600 text-sm">
            {listing.bedrooms != null && (
              <span className="flex items-center gap-1.5">
                <Bed className="w-4 h-4" aria-hidden="true" /> {listing.bedrooms} {t.bedroomsSuffix}
              </span>
            )}
            {listing.bathrooms != null && (
              <span className="flex items-center gap-1.5">
                <Bath className="w-4 h-4" aria-hidden="true" /> {listing.bathrooms} {t.bathroomsSuffix}
              </span>
            )}
            {listing.area_sqft != null && (
              <span className="flex items-center gap-1.5">
                <Maximize className="w-4 h-4" aria-hidden="true" /> {listing.area_sqft} {t.sqm}
              </span>
            )}
          </div>

          {(listing.floor != null || listing.balcony || listing.parking > 0) && (
            <div className="mt-3 flex flex-wrap items-center gap-6 text-slate-600 text-sm">
              {listing.floor != null && (
                <span className="flex items-center gap-1.5">
                  <Building className="w-4 h-4" aria-hidden="true" /> {d.floor} {listing.floor}
                </span>
              )}
              {listing.balcony && (
                <span className="flex items-center gap-1.5">
                  <Sun className="w-4 h-4" aria-hidden="true" /> {d.balcony}
                </span>
              )}
              {listing.parking > 0 && (
                <span className="flex items-center gap-1.5">
                  <Car className="w-4 h-4" aria-hidden="true" /> {d.parkingCount(listing.parking)}
                </span>
              )}
            </div>
          )}

          {listing.category && listingCategoryLabels[listing.category] && (
            <p className="mt-3 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-[#082b86]">
              {listingCategoryLabels[listing.category]}
            </p>
          )}

          {listing.property_type === "building" && (listing.total_apartments || listing.apartment_breakdown?.length > 0) && (
            <div className="mt-5">
              <h3 className="text-sm font-semibold text-[#0A1628] uppercase tracking-wider mb-3">
                {t.buildingDetails}
              </h3>
              {listing.total_apartments && (
                <p className="text-slate-600 text-sm mb-3">
                  <span className="font-medium">{t.totalApartments}</span> {listing.total_apartments}
                </p>
              )}
              {listing.apartment_breakdown?.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {listing.apartment_breakdown.map((b) => (
                    <div key={b.rooms} className="bg-slate-50 px-3 py-2 text-center">
                      <p className="text-lg font-bold text-[#0A1628]">{b.count}</p>
                      <p className="text-xs text-slate-500">{b.rooms} {t.roomsSuffix}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {listing.description && (
            <div className="mt-5">
              <h3 className="text-sm font-semibold text-[#0A1628] uppercase tracking-wider mb-2">
                {t.descriptionHeading}
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed whitespace-pre-line">
                {listing.description}
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              to={`${createPageUrl("Contact")}?topic=property&listing=${encodeURIComponent(listing.title)}`}
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#082b86] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#06216b]"
            >
              {t.inquireButton}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            {/^https?:\/\//.test(listing.video_url || "") && (
              <a
                href={listing.video_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-100 px-6 py-3 text-sm font-extrabold text-[#082b86] hover:bg-slate-200"
              >
                <PlayCircle className="h-4 w-4" aria-hidden="true" />
                {d.video}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
