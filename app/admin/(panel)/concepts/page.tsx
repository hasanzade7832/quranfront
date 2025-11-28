// app/admin/concepts/page.tsx
"use client";

import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import useRequireAuth from "../../../../hooks/useRequireAuth";
import {
  getCategories,
  getConcepts,
  createConcept,
  updateConcept,
  deleteConcept,
  type CategoryDto,
  type ConceptDto,
  type ConceptForm,
} from "../../../../services/api";

// آدرس پایه برای نمایش تصاویر
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5184";

// تبدیل مسیر ذخیره شده در دیتابیس به URL قابل نمایش
const getImageUrl = (path?: string | null): string | null => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;

  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
};

export default function ConceptsPage() {
  // گارد ادمین
  useRequireAuth();

  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [concepts, setConcepts] = useState<ConceptDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const [editingId, setEditingId] = useState<number | null>(null);

  const [form, setForm] = useState({
    title: "",
    shortDescription: "",
    verseArabic: "",
    verseTranslation: "",
    explanation: "",
    categoryId: "",
  });

  const [imagePreview, setImagePreview] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [cats, cons] = await Promise.all([getCategories(), getConcepts()]);
      setCategories(cats);
      setConcepts(cons);
    } catch (err) {
      console.error(err);
      setError("خطا در دریافت داده‌ها از سرور.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
  };

  // انتخاب تصویر (فقط در فرانت نگه می‌داریم، آپلود همراه با فرم انجام می‌شود)
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) {
      setImageFile(null);
      setImagePreview("");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      title: "",
      shortDescription: "",
      verseArabic: "",
      verseTranslation: "",
      explanation: "",
      categoryId: "",
    });
    setImagePreview("");
    setImageFile(null);
  };

  const handleEdit = (c: ConceptDto) => {
    setEditingId(c.id);
    setForm({
      title: c.title ?? "",
      shortDescription: c.shortDescription ?? "",
      verseArabic: c.verseArabic ?? "",
      verseTranslation: c.verseTranslation ?? "",
      explanation: c.explanation ?? "",
      categoryId: String(c.categoryId ?? ""),
    });
    setImagePreview(getImageUrl(c.imageUrl) ?? "");
    setImageFile(null); // فایل اصلی در دسترس نیست؛ فقط پیش‌نمایش سرور را داریم
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedTitle = form.title.trim();

    if (!trimmedTitle) {
      setError("عنوان مفهوم نباید خالی باشد.");
      return;
    }

    if (!form.categoryId) {
      setError("لطفاً یک دسته برای مفهوم انتخاب کنید.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload: ConceptForm = {
        title: trimmedTitle,
        shortDescription: form.shortDescription || null,
        verseArabic: form.verseArabic || null,
        verseTranslation: form.verseTranslation || null,
        explanation: form.explanation || null,
        categoryId: Number(form.categoryId),
        imageFile: imageFile ?? undefined,
      };

      if (editingId) {
        await updateConcept(editingId, payload);
      } else {
        await createConcept(payload);
      }

      resetForm();
      await loadData();
    } catch (err) {
      console.error(err);
      setError("خطا در ذخیره مفهوم.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("این مفهوم حذف شود؟")) return;
    try {
      await deleteConcept(id);
      await loadData();
    } catch (err) {
      console.error(err);
      setError("حذف مفهوم انجام نشد.");
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
          {error}
        </div>
      )}

      {/* فرم ایجاد / ویرایش مفهوم */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-4 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">
              عنوان مفهوم
            </label>
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={form.title}
              onChange={(e) => handleChange("title", e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">
              دسته (Category)
            </label>
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={form.categoryId}
              onChange={(e) => handleChange("categoryId", e.target.value)}
              required
            >
              <option value="">انتخاب دسته...</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">
              توضیح کوتاه
            </label>
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={form.shortDescription}
              onChange={(e) => handleChange("shortDescription", e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">
              تصویر مفهوم (اختیاری)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-sm text-slate-900 file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-emerald-600 file:text-white hover:file:bg-emerald-700 cursor-pointer"
            />
            {imagePreview && (
              <div className="mt-2 flex justify-center">
                <img
                  src={imagePreview}
                  alt="پیش‌نمایش مفهوم"
                  className="h-16 rounded-md object-cover border border-slate-200"
                />
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">
              آیه عربی
            </label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={form.verseArabic}
              onChange={(e) => handleChange("verseArabic", e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">
              ترجمه آیه
            </label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={form.verseTranslation}
              onChange={(e) => handleChange("verseTranslation", e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-700">
            توضیح کامل مفهوم
          </label>
          <textarea
            rows={4}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            value={form.explanation}
            onChange={(e) => handleChange("explanation", e.target.value)}
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving
              ? "در حال ذخیره..."
              : editingId
              ? "ذخیره ویرایش"
              : "افزودن مفهوم"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 hover:bg-slate-100"
            >
              لغو و ایجاد جدید
            </button>
          )}
        </div>
      </form>

      {/* جدول مفاهیم */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-slate-700 text-sm">
            <tr>
              <th className="py-2 px-3 text-right">#</th>
              <th className="py-2 px-3 text-right">عنوان</th>
              <th className="py-2 px-3 text-right">دسته</th>
              <th className="py-2 px-3 text-right">توضیح کوتاه</th>
              <th className="py-2 px-3 text-right">آیه</th>
              <th className="py-2 px-3 text-right">تصویر</th>
              <th className="py-2 px-3 text-center">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-slate-500">
                  در حال بارگیری...
                </td>
              </tr>
            ) : concepts.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-slate-500">
                  هنوز مفهومی ثبت نشده است.
                </td>
              </tr>
            ) : (
              concepts.map((c, index) => {
                const src = getImageUrl(c.imageUrl);
                return (
                  <tr
                    key={c.id}
                    className="border-t border-slate-100 hover:bg-slate-50 align-top"
                  >
                    <td className="py-2 px-3 text-slate-500 text-sm">
                      {index + 1}
                    </td>
                    <td className="py-2 px-3 font-medium text-slate-800 text-sm">
                      {c.title}
                    </td>
                    <td className="py-2 px-3 text-slate-700 text-sm">
                      {c.categoryTitle}
                    </td>
                    <td className="py-2 px-3 text-slate-600 text-sm">
                      {c.shortDescription || "-"}
                    </td>
                    <td className="py-2 px-3 text-slate-600 text-sm">
                      {c.verseArabic ? (
                        <span className="block text-xs text-slate-800 mb-1">
                          {c.verseArabic}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">بدون آیه</span>
                      )}
                    </td>
                    <td className="py-2 px-3 text-center">
                      {src ? (
                        <img
                          src={src}
                          alt={c.title}
                          className="h-10 w-10 rounded-md object-cover border border-slate-200 inline-block"
                        />
                      ) : (
                        <span className="text-xs text-slate-400">
                          بدون تصویر
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleEdit(c)}
                          className="px-3 py-1 rounded-lg bg-sky-500 text-white text-xs hover:bg-sky-600"
                        >
                          ویرایش
                        </button>
                        <button
                          onClick={() => handleDelete(c.id)}
                          className="px-3 py-1 rounded-lg bg-red-500 text-white text-xs hover:bg-red-600"
                        >
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
