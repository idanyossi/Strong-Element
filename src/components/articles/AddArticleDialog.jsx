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
import { Plus, Pencil, Loader2 } from "lucide-react";
import { he } from "@/locales/he";

const { articleForm: t } = he;

const initialForm = {
  title: "",
  summary: "",
  content: "",
  cover_image_url: "",
  category: "market_insights",
  author_name: "",
  is_published: true,
};

const toForm = (item) => {
  if (!item) return initialForm;
  const { id, created_date, updated_date, ...rest } = item;
  // Optional fields saved as null would fail validation on save, so drop them.
  Object.keys(rest).forEach((key) => rest[key] === null && delete rest[key]);
  return { ...initialForm, ...rest };
};

/** @param {{ item?: any }} props */
export default function AddArticleDialog({ item } = {}) {
  const isEdit = Boolean(item);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(() => toForm(item));
  const queryClient = useQueryClient();

  const handleOpenChange = (next) => {
    if (next) setForm(toForm(item));
    setOpen(next);
  };

  const createMutation = useMutation({
    mutationFn: (data) => (isEdit ? api.articles.update(item.id, data) : api.articles.create(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["articles"] });
      setOpen(false);
      setForm(toForm(item));
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(/** @type {any} */ (form));
  };

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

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
            <Label>{t.summaryLabel}</Label>
            <Textarea
              value={form.summary}
              onChange={(e) => update("summary", e.target.value)}
              className="rounded-none mt-1 h-20"
              placeholder={t.summaryPlaceholder}
            />
          </div>
          <div>
            <Label>{t.contentLabel}</Label>
            <Textarea
              value={form.content}
              onChange={(e) => update("content", e.target.value)}
              required
              className="rounded-none mt-1 h-48 font-mono text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>{t.categoryLabel}</Label>
              <Select value={form.category} onValueChange={(v) => update("category", v)}>
                <SelectTrigger className="rounded-none mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {t.categories.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{t.authorLabel}</Label>
              <Input
                value={form.author_name}
                onChange={(e) => update("author_name", e.target.value)}
                className="rounded-none mt-1"
              />
            </div>
          </div>
          <div>
            <Label>{t.imageUrlLabel}</Label>
            <Input
              value={form.cover_image_url}
              onChange={(e) => update("cover_image_url", e.target.value)}
              placeholder="https://..."
              className="rounded-none mt-1"
            />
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
