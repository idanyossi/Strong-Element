import React, { useState } from "react";
import { api } from "@/api/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Pencil, Loader2 } from "lucide-react";
import { he } from "@/locales/he";

const { listingForm: t, propertyTypeLabels, statusLabels, listingCategoryLabels } = he;

const PROPERTY_TYPES = ["apartment", "house", "villa", "penthouse", "commercial", "land", "building"];
const ROOM_OPTIONS = ["1", "2", "3", "4", "5", "6+"];

const initialForm = {
  title: "",
  description: "",
  category: "none",
  price: "",
  price_on_request: false,
  currency: "ILS",
  floor: "",
  parking: "",
  balcony: false,
  video_url: "",
  property_type: "apartment",
  status: "for_sale",
  bedrooms: "",
  bathrooms: "",
  area_sqft: "",
  city: "",
  neighborhood: "",
  address: "",
  image_url: "",
  is_featured: false,
  total_apartments: "",
  apartment_breakdown: [],
};

const NUMBER_FIELDS = ["price", "bedrooms", "bathrooms", "area_sqft", "total_apartments", "floor", "parking"];

// Turns a saved listing into form state: numbers become strings for the inputs,
// and fields the form doesn't show (gallery, features, agent) are carried along.
const toForm = (item) => {
  if (!item) return initialForm;
  const { id, created_date, updated_date, ...rest } = item;
  // Optional fields saved as null would fail validation on save, so drop them.
  Object.keys(rest).forEach((key) => rest[key] === null && delete rest[key]);
  const form = {
    ...initialForm,
    ...rest,
    apartment_breakdown: rest.apartment_breakdown || [],
    category: rest.category || "none",
    // Listings saved before the currency field existed were priced in dollars.
    currency: rest.currency || "USD",
  };
  NUMBER_FIELDS.forEach((key) => {
    form[key] = rest[key] === undefined || rest[key] === null ? "" : String(rest[key]);
  });
  return form;
};

/** @param {{ item?: any }} props */
export default function AddListingDialog({ item } = {}) {
  const isEdit = Boolean(item);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(() => toForm(item));
  const queryClient = useQueryClient();

  const handleOpenChange = (next) => {
    if (next) setForm(toForm(item));
    setOpen(next);
  };

  const createMutation = useMutation({
    mutationFn: (data) => (isEdit ? api.listings.update(item.id, data) : api.listings.create(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listings"] });
      queryClient.invalidateQueries({ queryKey: ["featured-listings"] });
      setOpen(false);
      setForm(toForm(item));
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    /** @type {any} */
    const toNumber = (v) => (v === "" || v === undefined ? undefined : Number(v));
    const { category, ...rest } = form;
    const data = {
      ...rest,
      ...(category !== "none" ? { category } : {}),
      price: toNumber(form.price),
      floor: toNumber(form.floor),
      parking: toNumber(form.parking),
      bedrooms: form.bedrooms ? Number(form.bedrooms) : undefined,
      bathrooms: form.bathrooms ? Number(form.bathrooms) : undefined,
      area_sqft: form.area_sqft ? Number(form.area_sqft) : undefined,
      total_apartments: form.total_apartments ? Number(form.total_apartments) : undefined,
    };
    createMutation.mutate(data);
  };

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const updateBreakdown = (rooms, count) => {
    setForm((prev) => {
      const existing = prev.apartment_breakdown.filter((b) => b.rooms !== rooms);
      if (count === "" || count === "0") return { ...prev, apartment_breakdown: existing };
      return { ...prev, apartment_breakdown: [...existing, { rooms, count: Number(count) }] };
    });
  };

  const getBreakdownCount = (rooms) => {
    const entry = form.apartment_breakdown.find((b) => b.rooms === rooms);
    return entry ? String(entry.count) : "";
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {isEdit ? (
          <button
            type="button"
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#082b86] hover:bg-blue-200 transition-colors"
            aria-label={`${t.editButton} ${item.title}`}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <Button className="bg-[#C9A84C] hover:bg-[#D4B96A] text-[#0A1628] rounded-none h-11 font-semibold">
            <Plus className="ms-2 h-4 w-4" /> {t.addButton}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-none">
        <DialogHeader>
          <DialogTitle className="text-[#0A1628] text-xl font-bold">
            {isEdit ? t.editDialogTitle : t.dialogTitle}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-4">
          <div>
            <Label>{t.titleLabel}</Label>
            <Input
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              required
              className="rounded-none mt-1"
            />
          </div>
          <div>
            <Label>{t.descriptionLabel}</Label>
            <Textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              className="rounded-none mt-1 h-24"
            />
          </div>
          <div>
            <Label>{t.categoryLabel}</Label>
            <Select value={form.category} onValueChange={(v) => update("category", v)}>
              <SelectTrigger className="rounded-none mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t.noCategory}</SelectItem>
                {Object.entries(listingCategoryLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>{t.priceLabel}{form.price_on_request ? "" : " *"}</Label>
              <div className="mt-1 flex gap-2">
                <Input
                  type="number"
                  value={form.price}
                  onChange={(e) => update("price", e.target.value)}
                  required={!form.price_on_request}
                  className="rounded-none"
                />
                <Select value={form.currency} onValueChange={(v) => update("currency", v)}>
                  <SelectTrigger className="w-24 rounded-none" aria-label={t.currencyLabel}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ILS">₪</SelectItem>
                    <SelectItem value="USD">$</SelectItem>
                    <SelectItem value="EUR">€</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <label className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                <Switch
                  checked={form.price_on_request}
                  onCheckedChange={(v) => update("price_on_request", v)}
                />
                {t.priceOnRequestLabel}
              </label>
            </div>
            <div>
              <Label>{t.propertyTypeLabel}</Label>
              <Select value={form.property_type} onValueChange={(v) => update("property_type", v)}>
                <SelectTrigger className="rounded-none mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROPERTY_TYPES.map((type) => (
                    <SelectItem key={type} value={type} className="capitalize">
                      {propertyTypeLabels[type] || type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {form.property_type !== "building" && (
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>{t.bedroomsLabel}</Label>
                <Input
                  type="number"
                  value={form.bedrooms}
                  onChange={(e) => update("bedrooms", e.target.value)}
                  className="rounded-none mt-1"
                />
              </div>
              <div>
                <Label>{t.bathroomsLabel}</Label>
                <Input
                  type="number"
                  value={form.bathrooms}
                  onChange={(e) => update("bathrooms", e.target.value)}
                  className="rounded-none mt-1"
                />
              </div>
              <div>
                <Label>{t.areaLabel}</Label>
                <Input
                  type="number"
                  value={form.area_sqft}
                  onChange={(e) => update("area_sqft", e.target.value)}
                  className="rounded-none mt-1"
                />
              </div>
            </div>
          )}
          {form.property_type !== "building" && (
            <div className="grid grid-cols-3 gap-4 items-end">
              <div>
                <Label>{t.floorLabel}</Label>
                <Input
                  type="number"
                  value={form.floor}
                  onChange={(e) => update("floor", e.target.value)}
                  className="rounded-none mt-1"
                />
              </div>
              <div>
                <Label>{t.parkingLabel}</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.parking}
                  onChange={(e) => update("parking", e.target.value)}
                  className="rounded-none mt-1"
                />
              </div>
              <label className="flex h-10 items-center gap-2 text-sm">
                <Switch checked={form.balcony} onCheckedChange={(v) => update("balcony", v)} />
                {t.balconyLabel}
              </label>
            </div>
          )}
          {form.property_type === "building" && (
            <div className="border border-slate-200 p-4 space-y-4">
              <h3 className="text-sm font-semibold text-[#0A1628] uppercase tracking-wider">
                {t.buildingDetailsHeading}
              </h3>
              <div>
                <Label>{t.totalApartmentsLabel}</Label>
                <Input
                  type="number"
                  value={form.total_apartments}
                  onChange={(e) => update("total_apartments", e.target.value)}
                  placeholder={t.totalApartmentsPlaceholder}
                  className="rounded-none mt-1"
                />
              </div>
              <div>
                <Label className="mb-2 block">{t.breakdownLabel}</Label>
                <div className="grid grid-cols-3 gap-3">
                  {ROOM_OPTIONS.map((rooms) => (
                    <div key={rooms}>
                      <label className="text-xs text-slate-500 mb-1 block">
                        {rooms} {t.roomsSuffix}
                      </label>
                      <Input
                        type="number"
                        value={getBreakdownCount(rooms)}
                        onChange={(e) => updateBreakdown(rooms, e.target.value)}
                        placeholder="0"
                        className="rounded-none h-9 text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>{t.cityLabel}</Label>
              <Input
                value={form.city}
                onChange={(e) => update("city", e.target.value)}
                className="rounded-none mt-1"
              />
            </div>
            <div>
              <Label>{t.neighborhoodLabel}</Label>
              <Input
                value={form.neighborhood}
                onChange={(e) => update("neighborhood", e.target.value)}
                className="rounded-none mt-1"
              />
            </div>
          </div>
          <div>
            <Label>{t.statusLabel}</Label>
            <Select value={form.status} onValueChange={(v) => update("status", v)}>
              <SelectTrigger className="rounded-none mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="for_sale">{statusLabels.for_sale}</SelectItem>
                <SelectItem value="for_rent">{statusLabels.for_rent}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>{t.imageUrlLabel}</Label>
            <Input
              value={form.image_url}
              onChange={(e) => update("image_url", e.target.value)}
              placeholder="https://..."
              className="rounded-none mt-1"
            />
          </div>
          <div>
            <Label>{t.videoUrlLabel}</Label>
            <Input
              value={form.video_url}
              onChange={(e) => update("video_url", e.target.value)}
              placeholder="https://..."
              className="rounded-none mt-1"
            />
          </div>
          <div className="flex items-center gap-3">
            <Switch
              checked={form.is_featured}
              onCheckedChange={(v) => update("is_featured", v)}
            />
            <Label>{t.featuredLabel}</Label>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-none"
            >
              {t.cancelButton}
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending}
              className="bg-[#0A1628] hover:bg-[#1B2D4F] rounded-none"
            >
              {createMutation.isPending && <Loader2 className="ms-2 h-4 w-4 animate-spin" />}
              {isEdit ? t.saveButton : t.submitButton}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
