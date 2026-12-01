import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowLeft, Briefcase, Building2, Handshake, Home, TrendingUp, Users } from "lucide-react";
import { api } from "@/api/client";
import { createPageUrl } from "@/utils";
import ListingCard from "@/components/listings/ListingCard";
import ListingModal from "@/components/listings/ListingModal";
import { he } from "@/locales/he";

const { cyprusPage: t } = he;

const iconMap = {
  projects: Building2,
  partners: Handshake,
  apartments: Home,
  investments: TrendingUp,
  guidance: Users,
};

export default function Cyprus() {
  const [selected, setSelected] = useState(null);
  const { data: listings = [] } = useQuery({
    queryKey: ["listings"],
    queryFn: () => api.listings.list(),
  });
  const cyprusListings = listings.filter((l) => l.category === "projects_cyprus");

  return (
    <div className="bg-[#f4f4f4]">
      <section className="overflow-hidden bg-black text-white">
        <div className="relative flex min-h-[560px] items-center px-7 pb-20 pt-32 sm:px-10 lg:min-h-[640px] lg:px-14 lg:pt-36">
          <img
            src="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1800&q=85"
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-55"
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-black/45" />
          <div className="relative z-10 mx-auto w-full max-w-[1760px]">
            <p className="mb-4 text-sm font-black text-white/75">{t.heroEyebrow}</p>
            <h1 dir="ltr" className="max-w-5xl text-right text-5xl font-black leading-none tracking-[-0.055em] sm:text-6xl lg:text-7xl">
              {t.heroTitle}
            </h1>
            <p className="mt-6 max-w-3xl text-xl font-bold leading-relaxed text-white/85">
              {t.heroBody}
            </p>
          </div>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8 lg:py-20">
        <div className="mx-auto max-w-[1760px]">
          <div className="mb-10 max-w-3xl">
            <p className="mb-3 text-sm font-black text-[#082b86]">{t.introEyebrow}</p>
            <h2 className="text-5xl font-black leading-none tracking-[-0.055em] text-[#082b86] sm:text-6xl">
              {t.introTitle}
            </h2>
            <div className="mt-7 space-y-5 text-lg font-medium leading-relaxed text-slate-600">
              {t.introParagraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>

          <h2 className="mb-6 text-3xl font-black tracking-[-0.045em] text-[#082b86]">
            {t.activitiesTitle}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {t.activities.map((item, i) => {
              const Icon = iconMap[item.id];
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="rounded-2xl bg-white p-7"
                >
                  <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-full bg-[#082b86] text-white">
                    {Icon && <Icon className="h-5 w-5" aria-hidden="true" />}
                  </div>
                  <h3 className="text-xl font-black tracking-[-0.035em] text-[#082b86]">{item.title}</h3>
                  <p className="mt-3 font-medium leading-relaxed text-slate-600">{item.text}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="px-5 pb-12 sm:px-8 lg:pb-20">
        <div className="mx-auto max-w-[1760px]">
          <h2 className="mb-6 text-3xl font-black tracking-[-0.045em] text-[#082b86]">
            {t.listingsTitle}
          </h2>
          {cyprusListings.length === 0 ? (
            <p className="rounded-2xl bg-white p-8 text-lg font-medium text-slate-600">
              {t.listingsEmpty}
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {cyprusListings.map((listing) => (
                <button
                  key={listing.id}
                  type="button"
                  className="text-start"
                  onClick={() => setSelected(listing)}
                >
                  <ListingCard listing={listing} />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="px-5 pb-20 sm:px-8 lg:pb-28">
        <div className="mx-auto flex max-w-[1760px] flex-col gap-6 rounded-[28px] bg-[#082b86] p-8 text-white lg:flex-row lg:items-center lg:justify-between lg:p-12">
          <div className="max-w-2xl">
            <h2 className="text-4xl font-black tracking-[-0.05em]">{t.ctaTitle}</h2>
            <p className="mt-4 text-lg font-bold leading-relaxed text-white/80">{t.ctaBody}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to={`${createPageUrl("Contact")}?topic=cyprus`}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-4 text-sm font-extrabold text-[#082b86] hover:bg-slate-100"
            >
              {t.ctaPrivate}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to={`${createPageUrl("Contact")}?type=business`}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/35 bg-white/10 px-7 py-4 text-sm font-extrabold text-white hover:bg-white hover:text-[#082b86]"
            >
              <Briefcase className="h-4 w-4" aria-hidden="true" />
              {t.ctaBusiness}
            </Link>
          </div>
        </div>
      </section>

      <ListingModal listing={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
