import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Globe2,
  Handshake,
  Home,
  Megaphone,
  TrendingUp,
} from "lucide-react";
import { createPageUrl } from "@/utils";
import { he } from "@/locales/he";

const { services: t } = he;

const iconMap = {
  residential: Home,
  commercial: Building2,
  investments: TrendingUp,
  development: Briefcase,
  marketing: Megaphone,
  advisory: Handshake,
};

export default function ServicesSection() {
  return (
    <section className="bg-[#f4f4f4] pb-20 lg:pb-28">
      <div className="mx-auto max-w-[1760px] px-5 sm:px-8">
        <div className="mb-10 max-w-3xl">
          <p className="mb-3 text-sm font-black text-[#082b86]">{t.eyebrow}</p>
          <h2 className="text-5xl font-black leading-[0.98] tracking-[-0.055em] text-[#082b86] sm:text-6xl">
            {t.title}
          </h2>
          <p className="mt-6 text-lg font-medium leading-relaxed text-slate-600">{t.body}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.main.map((item, i) => {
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

        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_2fr]">
          <div className="rounded-2xl bg-white p-7">
            <h3 className="text-sm font-black text-[#082b86]">{t.moreTitle}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {t.more.map((item) => (
                <li
                  key={item}
                  className="rounded-full bg-[#f4f4f4] px-4 py-2 text-sm font-extrabold text-[#082b86]"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <Link
            to={createPageUrl("Cyprus")}
            className="group flex flex-col justify-between gap-6 rounded-2xl bg-[#082b86] p-7 text-white sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-white text-[#082b86]">
                <Globe2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-xl font-black tracking-[-0.035em]">{t.cyprusTitle}</h3>
                <p className="mt-2 font-bold text-white/80">{t.cyprusText}</p>
              </div>
            </div>
            <span className="inline-flex flex-shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-extrabold text-[#082b86] transition-colors group-hover:bg-slate-100">
              {t.cyprusLink}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
