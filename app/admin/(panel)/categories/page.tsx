"use client";

import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import {
  type CategoryDto,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  uploadCategoryImage,
} from "../../../../services/api";

/**
 * آدرس ریشه‌ی بک‌اند برای نمایش تصاویر
 * (NEXT_PUBLIC_API_BASE_URL مثل "http://localhost:5184/api")
 */
const API_ORIGIN = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5184/api"
).replace(/\/api$/, "");

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [busy, setBusy] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  // فیلدهای فرم
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

  // برای ویرایش
  const [editingId, setEditingId] = useState<number | null>(null);
  const [currentImageUrl, setCurrentImageUrl] = useState<string>("");

  // لود اولیه
  useEffect(() => {
    void loadCategories();
  }, []);

  async function loadCategories() {
    try {
      setLoading(true);
      setError("");
      const data = await getCategories();
      setCategories(data);
    } catch (err: any) {
      console.error(err);
      setError(err?.message ?? "خطا در دریافت دسته‌بندی‌ها.");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setTitle("");
    setDescription("");
    setImageFile(null);
    setImagePreview("");
    setCurrentImageUrl("");
    setEditingId(null);
  }

  function handleImageChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setImageFile(file);

    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    } else {
      setImagePreview("");
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("عنوان دسته نباید خالی باشد.");
      return;
    }

    try {
      setBusy(true);
      setError("");

      // اگر فایل جدید انتخاب شده، اول آپلودش می‌کنیم
      let finalImageUrl: string | undefined = currentImageUrl || undefined;

      if (imageFile) {
        finalImageUrl = await uploadCategoryImage(imageFile);
      }

      if (editingId == null) {
        // ایجاد دسته جدید
        await createCategory({
          title: title.trim(),
          description: description.trim() || undefined,
          imageUrl: finalImageUrl,
        });
      } else {
        // ویرایش دسته
        await updateCategory(editingId, {
          title: title.trim(),
          description: description.trim() || undefined,
          imageUrl: finalImageUrl,
        });
      }

      resetForm();
      await loadCategories();
    } catch (err: any) {
      console.error(err);
      setError(err?.message ?? "خطا در ذخیره دسته.");
    } finally {
      setBusy(false);
    }
  }

  function handleEdit(cat: CategoryDto) {
    setEditingId(cat.id);
    setTitle(cat.title);
    setDescription(cat.description ?? "");
    setCurrentImageUrl(cat.imageUrl ?? "");
    setImageFile(null);

    if (cat.imageUrl) {
      setImagePreview(`${API_ORIGIN}${cat.imageUrl}`);
    } else {
      setImagePreview("");
    }
  }

  function handleCancelEdit() {
    resetForm();
  }

  async function handleDelete(cat: CategoryDto) {
    const ok = window.confirm(`آیا از حذف دسته «${cat.title}» مطمئن هستید؟`);
    if (!ok) return;

    try {
      setBusy(true);
      setError("");
      await deleteCategory(cat.id);
      await loadCategories();
    } catch (err: any) {
      console.error(err);
      setError(err?.message ?? "خطا در حذف دسته.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full flex justify-center pt-4 pb-10" dir="rtl">
      <div className="w-full max-w-5xl">
        {/* کارت اصلی */}
        <section className="bg-white rounded-3xl shadow-sm border border-slate-100 px-4 py-5 md:px-8 md:py-7">
          {/* هدر کارت */}
          <header className="mb-6 flex items-center justify-between gap-3">
            <h2 className="text-lg md:text-xl font-bold text-slate-900">
              مدیریت دسته‌بندی‌ها
            </h2>

            {editingId !== null && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="text-xs md:text-sm px-3 py-1.5 rounded-full border border-slate-300 text-slate-600 hover:bg-slate-50 transition"
              >
                انصراف از ویرایش
              </button>
            )}
          </header>

          {/* پیام خطا */}
          {error && (
            <div className="mb-4 rounded-2xl bg-red-50 border border-red-200 px-4 py-2 text-xs md:text-sm text-red-700">
              {error}
            </div>
          )}

          {/* فرم بالا */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 items-end">
              {/* عنوان دسته */}
              <div className="flex flex-col gap-2">
                <label className="text-xs md:text-sm text-slate-700">
                  عنوان دسته
                </label>
                <input
                  type="text"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100 transition"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثلاً: اخلاق"
                />
              </div>

              {/* توضیح کوتاه */}
              <div className="flex flex-col gap-2">
                <label className="text-xs md:text-sm text-slate-700">
                  توضیح کوتاه (اختیاری)
                </label>
                <input
                  type="text"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100 transition"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="توضیحی برای این دسته بنویسید..."
                />
              </div>

              {/* آپلود تصویر */}
              <div className="flex flex-col gap-2">
                <label className="text-xs md:text-sm text-slate-700">
                  تصویر دسته (اختیاری)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="block w-full text-xs md:text-sm text-slate-700
                               file:mr-2 file:rounded-xl file:border-0
                               file:bg-emerald-500 file:px-3 file:py-1.5
                               file:text-xs file:font-medium file:text-white
                               hover:file:bg-emerald-600"
                  />
                  {imagePreview && (
                    <div className="h-12 w-12 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imagePreview}
                        alt="پیش‌نمایش"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* دکمه ثبت */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={busy}
                className="min-w-[130px] inline-flex items-center justify-center rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-70 transition"
              >
                {busy
                  ? "در حال ذخیره..."
                  : editingId == null
                  ? "افزودن دسته"
                  : "ذخیره تغییرات"}
              </button>
            </div>
          </form>

          {/* جدول دسته‌ها */}
          <div className="mt-7 overflow-x-auto rounded-2xl border border-slate-100">
            <table className="min-w-full text-right text-xs md:text-sm text-slate-700">
              <thead className="bg-slate-50/80">
                <tr className="border-b border-slate-100 text-[11px] md:text-xs text-slate-500">
                  <th className="px-3 py-2 font-medium w-12 text-center">#</th>
                  <th className="px-3 py-2 font-medium">عنوان</th>
                  <th className="px-3 py-2 font-medium hidden md:table-cell">
                    توضیح
                  </th>
                  <th className="px-3 py-2 font-medium text-center">
                    تعداد مفاهیم
                  </th>
                  <th className="px-3 py-2 font-medium text-center">تصویر</th>
                  <th className="px-3 py-2 font-medium text-center">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-6 text-center text-slate-400"
                    >
                      در حال بارگذاری...
                    </td>
                  </tr>
                ) : categories.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-6 text-center text-slate-400"
                    >
                      هنوز هیچ دسته‌ای ثبت نشده است.
                    </td>
                  </tr>
                ) : (
                  categories.map((cat, index) => {
                    const imageSrc = cat.imageUrl
                      ? `${API_ORIGIN}${cat.imageUrl}`
                      : "";

                    return (
                      <tr
                        key={cat.id}
                        className="border-t border-slate-100 hover:bg-slate-50/60 transition"
                      >
                        <td className="px-3 py-2 text-center text-slate-500">
                          {index + 1}
                        </td>
                        <td className="px-3 py-2 font-medium text-slate-900">
                          {cat.title}
                        </td>
                        <td className="px-3 py-2 hidden md:table-cell">
                          {cat.description || "-"}
                        </td>
                        <td className="px-3 py-2 text-center">
                          {cat.conceptsCount}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center justify-center">
                            {imageSrc ? (
                              <div className="h-10 w-10 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={imageSrc}
                                  alt={cat.title}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400">
                                بدون تصویر
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(cat)}
                              className="rounded-full bg-sky-500 px-3 py-1 text-[11px] font-medium text-white hover:bg-sky-600 transition"
                            >
                              ویرایش
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(cat)}
                              className="rounded-full bg-red-500 px-3 py-1 text-[11px] font-medium text-white hover:bg-red-600 transition"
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
        </section>
      </div>
    </div>
  );
}
