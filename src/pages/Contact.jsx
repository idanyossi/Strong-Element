import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Briefcase, CheckCircle, Clock, Loader2, MapPin, Phone, User } from "lucide-react";
import { api } from "@/api/client";
import { createPageUrl } from "@/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { he } from "@/locales/he";

const { contactPage: t, footer } = he;

const MAP_SRC =
  "https://www.google.com/maps?q=%D7%90%D7%91%D7%9F+%D7%92%D7%91%D7%99%D7%A8%D7%95%D7%9C+53+%D7%AA%D7%9C+%D7%90%D7%91%D7%99%D7%91&output=embed";

const selectClass =
  "mt-1 flex h-11 w-full rounded-xl border border-input bg-white px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#082b86]";

const emptyForm = (type, topic, listing) => ({
  name: "",
  phone: "",
  email: "",
  company: "",
  role: "investor",
  topic: (type === "business" ? t.businessTopics : t.privateTopics).some((o) => o.value === topic)
    ? topic
    : type === "business"
      ? "partnership"
      : "consultation",
  listing: listing || "",
  message: "",
  marketing_consent: false,
  website: "",
});

export default function Contact() {
  const params = new URLSearchParams(useLocation().search);
  const initialType = params.get("type") === "business" ? "business" : "private";
  const initialTopic = params.get("topic") || "";
  const initialListing = params.get("listing") || "";

  const [type, setType] = useState(initialType);
  const [form, setForm] = useState(() =>
    emptyForm(initialType, initialListing ? "property" : initialTopic, initialListing)
  );

  const mutation = useMutation({ mutationFn: (data) => api.inquiries.create(data) });

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const switchType = (next) => {
    if (next === type) return;
    setType(next);
    setForm((prev) => ({ ...emptyForm(next), name: prev.name, phone: prev.phone, email: prev.email }));
    mutation.reset();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      type,
      topic: form.topic,
      name: form.name,
      phone: form.phone,
      email: form.email,
      message: form.message,
      marketing_consent: form.marketing_consent,
      website: form.website,
      ...(type === "business"
        ? { company: form.company, role: form.role }
        : form.topic === "property"
          ? { listing: form.listing }
          : {}),
    };
    mutation.mutate(data);
  };

  const topics = type === "business" ? t.businessTopics : t.privateTopics;

  return (
    <div className="bg-[#f4f4f4]">
      <section className="bg-[#082b86] px-7 pb-16 pt-32 text-white sm:px-10 lg:px-14 lg:pb-20 lg:pt-40">
        <div className="mx-auto max-w-[1760px]">
          <p className="mb-4 text-sm font-black text-white/75">{t.heroEyebrow}</p>
          <h1 className="text-5xl font-black leading-none tracking-[-0.055em] sm:text-6xl lg:text-7xl">
            {t.heroTitle}
          </h1>
          <p className="mt-6 max-w-3xl text-xl font-bold leading-relaxed text-white/85">{t.heroBody}</p>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8 lg:py-20">
        <div className="mx-auto grid max-w-[1760px] gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-[28px] bg-white p-7 lg:p-10">
            <div role="tablist" aria-label={t.tabsAria} className="mb-8 grid gap-3 sm:grid-cols-2">
              {[
                { key: "private", label: t.privateTab, hint: t.privateTabHint, Icon: User },
                { key: "business", label: t.businessTab, hint: t.businessTabHint, Icon: Briefcase },
              ].map(({ key, label, hint, Icon }) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={type === key}
                  onClick={() => switchType(key)}
                  className={`flex items-start gap-3 rounded-2xl p-5 text-start transition-colors ${
                    type === key ? "bg-[#082b86] text-white" : "bg-[#f4f4f4] text-[#082b86] hover:bg-slate-200"
                  }`}
                >
                  <Icon className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  <span>
                    <span className="block font-black">{label}</span>
                    <span className={`block text-sm font-bold ${type === key ? "text-white/75" : "text-slate-500"}`}>
                      {hint}
                    </span>
                  </span>
                </button>
              ))}
            </div>

            {mutation.isSuccess ? (
              <div className="py-10 text-center" role="status">
                <CheckCircle className="mx-auto h-12 w-12 text-[#082b86]" aria-hidden="true" />
                <h2 className="mt-4 text-3xl font-black tracking-[-0.045em] text-[#082b86]">{t.successTitle}</h2>
                <p className="mt-3 text-lg font-medium text-slate-600">{t.successBody}</p>
                <button
                  type="button"
                  onClick={() => {
                    mutation.reset();
                    setForm(emptyForm(type));
                  }}
                  className="mt-8 rounded-full bg-[#082b86] px-7 py-3 text-sm font-extrabold text-white hover:bg-[#06216b]"
                >
                  {t.sendAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
                <div>
                  <h2 className="text-3xl font-black tracking-[-0.045em] text-[#082b86]">
                    {type === "business" ? t.businessTitle : t.privateTitle}
                  </h2>
                  <p className="mt-2 font-medium text-slate-600">
                    {type === "business" ? t.businessBody : t.privateBody}
                  </p>
                  <p className="mt-2 text-xs font-bold text-slate-400">{t.requiredHint}</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="contact-name">{t.nameLabel} *</Label>
                    <Input
                      id="contact-name"
                      value={form.name}
                      onChange={(e) => update("name", e.target.value)}
                      autoComplete="name"
                      required
                      minLength={2}
                      className="mt-1 h-11 rounded-xl"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contact-phone">{t.phoneLabel} *</Label>
                    <Input
                      id="contact-phone"
                      type="tel"
                      dir="ltr"
                      value={form.phone}
                      onChange={(e) => update("phone", e.target.value)}
                      autoComplete="tel"
                      required
                      pattern="[0-9+\-()\s]{7,30}"
                      className="mt-1 h-11 rounded-xl text-end"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="contact-email">{t.emailLabel}</Label>
                    <Input
                      id="contact-email"
                      type="email"
                      dir="ltr"
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                      autoComplete="email"
                      className="mt-1 h-11 rounded-xl text-end"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contact-topic">{t.topicLabel}</Label>
                    <select
                      id="contact-topic"
                      value={form.topic}
                      onChange={(e) => update("topic", e.target.value)}
                      className={selectClass}
                    >
                      {topics.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {type === "business" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="contact-role">{t.roleLabel}</Label>
                      <select
                        id="contact-role"
                        value={form.role}
                        onChange={(e) => update("role", e.target.value)}
                        className={selectClass}
                      >
                        {t.roles.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="contact-company">{t.companyLabel}</Label>
                      <Input
                        id="contact-company"
                        value={form.company}
                        onChange={(e) => update("company", e.target.value)}
                        autoComplete="organization"
                        className="mt-1 h-11 rounded-xl"
                      />
                    </div>
                  </div>
                )}

                {type === "private" && form.topic === "property" && (
                  <div>
                    <Label htmlFor="contact-listing">{t.listingLabel}</Label>
                    <Input
                      id="contact-listing"
                      value={form.listing}
                      onChange={(e) => update("listing", e.target.value)}
                      className="mt-1 h-11 rounded-xl"
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="contact-message">{t.messageLabel}</Label>
                  <Textarea
                    id="contact-message"
                    value={form.message}
                    onChange={(e) => update("message", e.target.value)}
                    placeholder={t.messagePlaceholder}
                    maxLength={3000}
                    className="mt-1 h-32 rounded-xl"
                  />
                </div>

                {/* Honeypot for spam bots: hidden from people and screen readers. */}
                <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => update("website", e.target.value)}
                  />
                </div>

                <label className="flex items-start gap-3 text-sm font-medium text-slate-600">
                  <input
                    type="checkbox"
                    checked={form.marketing_consent}
                    onChange={(e) => update("marketing_consent", e.target.checked)}
                    className="mt-1 h-4 w-4 flex-shrink-0 accent-[#082b86]"
                  />
                  {t.marketingConsent}
                </label>

                <p className="text-xs font-medium text-slate-500">
                  {t.privacyNote}
                  <Link to={createPageUrl("Privacy")} className="font-bold text-[#082b86] underline">
                    {t.privacyLink}
                  </Link>
                  .
                </p>

                {mutation.isError && (
                  <p className="text-sm font-bold text-red-600" role="alert">
                    {t.error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={mutation.isPending}
                  className="inline-flex items-center gap-2 rounded-full bg-[#082b86] px-9 py-4 text-sm font-extrabold text-white hover:bg-[#06216b] disabled:opacity-60"
                >
                  {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {mutation.isPending ? t.submitting : t.submit}
                </button>
              </form>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-[28px] bg-[#082b86] p-7 text-white lg:p-10">
              <h2 className="text-2xl font-black tracking-[-0.04em]">{t.detailsTitle}</h2>
              <ul className="mt-6 space-y-5 font-bold text-white/85">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  <span>
                    {footer.addressLine1}, {footer.addressLine2}
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  <a
                    href={`tel:+972${footer.phone.replace(/\D/g, "").replace(/^0/, "")}`}
                    className="hover:text-white"
                    aria-label={`${t.callUs}: ${footer.phone}`}
                    dir="ltr"
                  >
                    {footer.phone}
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  <div>
                    <span className="sr-only">{footer.hoursTitle}: </span>
                    {footer.hours.map((h) => (
                      <p key={h.days}>
                        {h.days}: <span dir="ltr">{h.time}</span>
                      </p>
                    ))}
                  </div>
                </li>
              </ul>
            </div>
            <div className="overflow-hidden rounded-[28px] bg-white">
              <iframe
                title={t.mapTitle}
                src={MAP_SRC}
                className="h-[360px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
