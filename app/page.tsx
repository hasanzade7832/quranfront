// app/page.tsx
"use client";

import { useEffect, useState } from "react";
import {
  getCategories,
  getConceptsByCategory,
  type CategoryDto,
  type ConceptDto,
} from "../services/api";

// برای نمایش تصویرهایی که از بک‌اند می‌آیند
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5184";

const getImageUrl = (path?: string | null): string | null => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
};

export default function HomePage() {
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [concepts, setConcepts] = useState<ConceptDto[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null
  );
  const [loadingCategories, setLoadingCategories] = useState<boolean>(true);
  const [loadingConcepts, setLoadingConcepts] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  // دریافت دسته‌بندی‌ها
  useEffect(() => {
    const load = async () => {
      setLoadingCategories(true);
      setError("");
      try {
        const cats = await getCategories();
        setCategories(cats);

        if (cats.length > 0) {
          const firstId = cats[0].id;
          setSelectedCategoryId(firstId);
          loadConcepts(firstId);
        }
      } catch (err) {
        console.error(err);
        setError("خطا در دریافت دسته‌بندی‌ها از سرور.");
      } finally {
        setLoadingCategories(false);
      }
    };

    const loadConcepts = async (categoryId: number) => {
      setLoadingConcepts(true);
      try {
        const cons = await getConceptsByCategory(categoryId);
        setConcepts(cons);
      } catch (err) {
        console.error(err);
        setError("خطا در دریافت مفاهیم از سرور.");
      } finally {
        setLoadingConcepts(false);
      }
    };

    load();
  }, []);

  // وقتی کاربر دسته را عوض می‌کند
  const handleSelectCategory = async (id: number) => {
    if (id === selectedCategoryId) return;
    setSelectedCategoryId(id);
    setLoadingConcepts(true);
    setError("");
    try {
      const cons = await getConceptsByCategory(id);
      setConcepts(cons);
    } catch (err) {
      console.error(err);
      setError("خطا در دریافت مفاهیم از سرور.");
    } finally {
      setLoadingConcepts(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* هدر */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div className="text-right">
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
              سامانه{" "}
              <span className="text-emerald-600">مدیریت مفاهیم قرآن</span>
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              یک دسته را انتخاب کنید تا مفاهیم مرتبط با آن را ببینید.
            </p>
          </div>

          {/* لینک ورود ادمین */}
          <a
            href="/admin"
            className="text-xs md:text-sm px-3 py-1.5 rounded-full border border-slate-300 text-slate-600 hover:bg-slate-100"
          >
            ورود مدیر
          </a>
        </div>
      </header>

      {/* بدنه اصلی */}
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
          {error && (
            <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 text-right">
              {error}
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-6">
            {/* ستون دسته‌بندی‌ها */}
            <aside className="md:w-64">
              <div className="bg-white border border-slate-200 rounded-xl p-3">
                <h2 className="text-sm font-semibold text-slate-800 mb-3 text-right">
                  دسته‌بندی‌ها
                </h2>

                {loadingCategories ? (
                  <p className="text-xs text-slate-500 text-right">
                    در حال بارگیری دسته‌بندی‌ها...
                  </p>
                ) : categories.length === 0 ? (
                  <p className="text-xs text-slate-500 text-right">
                    هنوز دسته‌ای ثبت نشده است.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {categories.map((cat) => {
                      const active = cat.id === selectedCategoryId;
                      return (
                        <li key={cat.id}>
                          <button
                            type="button"
                            onClick={() => handleSelectCategory(cat.id)}
                            className={`w-full text-right px-3 py-2 rounded-lg text-sm transition-all ${
                              active
                                ? "bg-emerald-600 text-white shadow-sm"
                                : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            {cat.title}
                            {typeof cat.conceptsCount === "number" && (
                              <span className="mr-2 text-[11px] opacity-80">
                                ({cat.conceptsCount} مفهوم)
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </aside>

            {/* ستون مفاهیم */}
            <section className="flex-1">
              <div className="bg-white border border-slate-200 rounded-xl p-4 md:p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-right">
                    <h2 className="text-base md:text-lg font-semibold text-slate-800">
                      مفاهیم
                    </h2>
                    {selectedCategoryId && (
                      <p className="text-xs text-slate-500 mt-1">
                        دسته‌ی انتخاب‌شده:{" "}
                        {
                          categories.find((c) => c.id === selectedCategoryId)
                            ?.title
                        }
                      </p>
                    )}
                  </div>
                </div>

                {loadingConcepts ? (
                  <p className="text-sm text-slate-500 text-right">
                    در حال بارگیری مفاهیم...
                  </p>
                ) : concepts.length === 0 ? (
                  <p className="text-sm text-slate-500 text-right">
                    برای این دسته هنوز مفهومی ثبت نشده است.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {concepts.map((concept) => {
                      const img = getImageUrl(concept.imageUrl);
                      return (
                        <article
                          key={concept.id}
                          className="border border-slate-200 rounded-xl p-3 flex gap-3 bg-slate-50/60"
                        >
                          {img && (
                            <div className="flex-shrink-0">
                              <img
                                src={img}
                                alt={concept.title}
                                className="w-16 h-16 rounded-lg object-cover border border-slate-200"
                              />
                            </div>
                          )}

                          <div className="flex-1 text-right">
                            <h3 className="text-sm font-semibold text-slate-800 mb-1">
                              {concept.title}
                            </h3>
                            {concept.shortDescription && (
                              <p className="text-xs text-slate-600 mb-1">
                                {concept.shortDescription}
                              </p>
                            )}
                            {concept.verseArabic && (
                              <p className="text-xs text-emerald-700 mt-1">
                                {concept.verseArabic}
                              </p>
                            )}
                            {concept.verseTranslation && (
                              <p className="text-[11px] text-slate-500 mt-1">
                                {concept.verseTranslation}
                              </p>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
