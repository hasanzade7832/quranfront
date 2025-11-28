// services/api.ts

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5184/api";

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  auth?: boolean;
};

async function request<T = any>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = "GET", body, auth = false } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (auth && typeof window !== "undefined") {
    const token = localStorage.getItem("qc_token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let msg = res.statusText;
    try {
      const data = await res.json();
      msg =
        (data as any)?.message || (data as any)?.title || JSON.stringify(data);
    } catch {
      msg = await res.text();
    }
    throw new Error(msg || "Request failed");
  }

  if (res.status === 204) return null as T;
  return res.json() as Promise<T>;
}

/* ---------- Auth ---------- */

export type AuthResponse = {
  token: string;
  expiresAt: string;
  userName: string;
  roles: string[];
};

export function login(userName: string, password: string) {
  // مهم: باید userNameOrEmail را به بک‌اند بفرستیم
  return request<AuthResponse>("/Auth/login", {
    method: "POST",
    body: { userNameOrEmail: userName, password },
  });
}

/* ---------- Categories ---------- */

export type CategoryDto = {
  id: number;
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  conceptsCount: number;
};

export type CreateCategoryRequest = {
  title: string;
  description?: string | null;
  imageUrl?: string | null;
};

export type UpdateCategoryRequest = CreateCategoryRequest;

export function getCategories() {
  return request<CategoryDto[]>("/Categories");
}

export function createCategory(data: CreateCategoryRequest) {
  return request<CategoryDto>("/Categories", {
    method: "POST",
    body: data,
    auth: true,
  });
}

export function updateCategory(id: number, data: UpdateCategoryRequest) {
  return request<void>(`/Categories/${id}`, {
    method: "PUT",
    body: data,
    auth: true,
  });
}

export function deleteCategory(id: number) {
  return request<void>(`/Categories/${id}`, {
    method: "DELETE",
    auth: true,
  });
}

/* ---------- Concepts ---------- */

export type ConceptDto = {
  id: number;
  title: string;
  shortDescription?: string | null;
  verseArabic?: string | null;
  verseTranslation?: string | null;
  explanation?: string | null;
  imageUrl?: string | null;
  categoryId: number;
  categoryTitle: string;
};

// فرم مورد استفاده در فرانت برای ایجاد / ویرایش مفهوم
export type ConceptForm = {
  title: string;
  shortDescription?: string | null;
  verseArabic?: string | null;
  verseTranslation?: string | null;
  explanation?: string | null;
  categoryId: number;
  imageFile?: File | null;
};

export function getConcepts() {
  return request<ConceptDto[]>("/Concepts");
}

export function getConceptsByCategory(categoryId: number) {
  return request<ConceptDto[]>(`/Concepts/by-category/${categoryId}`);
}

// هدر احراز هویت مخصوص ارسال FormData (بدون Content-Type)
function authHeaderForUpload(): HeadersInit {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("qc_token");
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

// کمک: ساخت FormData برای Concept
function buildConceptFormData(data: ConceptForm): FormData {
  const fd = new FormData();

  // نام فیلدها با پراپرتی‌های DTO بک‌اند هم‌خوان است (حساس به حروف نیست)
  fd.append("Title", data.title);

  if (data.shortDescription)
    fd.append("ShortDescription", data.shortDescription);
  if (data.verseArabic) fd.append("VerseArabic", data.verseArabic);
  if (data.verseTranslation)
    fd.append("VerseTranslation", data.verseTranslation);
  if (data.explanation) fd.append("Explanation", data.explanation);

  fd.append("CategoryId", data.categoryId.toString());

  if (data.imageFile) {
    fd.append("ImageFile", data.imageFile);
  }

  return fd;
}

// POST: api/Concepts  (با [FromForm] CreateConceptRequest)
export async function createConcept(data: ConceptForm): Promise<ConceptDto> {
  const formData = buildConceptFormData(data);

  const res = await fetch(`${API_BASE}/Concepts`, {
    method: "POST",
    body: formData,
    headers: authHeaderForUpload(),
  });

  if (!res.ok) {
    const text = await res.text();
    let msg = text || res.statusText;
    try {
      const json = JSON.parse(text);
      msg = json.message || json.title || json.error || JSON.stringify(json);
    } catch {
      // اگر JSON نبود همان متن را نمایش می‌دهیم
    }
    throw new Error(msg || "Request failed");
  }

  return res.json() as Promise<ConceptDto>;
}

// PUT: api/Concepts/{id}  (با [FromForm] UpdateConceptRequest)
export async function updateConcept(
  id: number,
  data: ConceptForm
): Promise<void> {
  const formData = buildConceptFormData(data);

  const res = await fetch(`${API_BASE}/Concepts/${id}`, {
    method: "PUT",
    body: formData,
    headers: authHeaderForUpload(),
  });

  if (!res.ok) {
    const text = await res.text();
    let msg = text || res.statusText;
    try {
      const json = JSON.parse(text);
      msg = json.message || json.title || json.error || JSON.stringify(json);
    } catch {
      // ignore
    }
    throw new Error(msg || "Request failed");
  }

  // 204 NoContent → چیزی برای برگرداندن نیست
}

export function deleteConcept(id: number) {
  return request<void>(`/Concepts/${id}`, {
    method: "DELETE",
    auth: true,
  });
}

/* ---------- Image upload helpers (برای Category و در صورت نیاز) ---------- */

export async function uploadCategoryImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/Upload/category-image`, {
    method: "POST",
    body: formData,
    headers: authHeaderForUpload(), // Content-Type را مرورگر خودش ست می‌کند
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "خطا در آپلود تصویر دسته");
  }

  const data = (await res.json()) as { path: string };
  return data.path;
}

// این تابع فعلاً استفاده نمی‌شود؛ اگر Upload جدا برای مفهوم داشتی می‌توانی از آن استفاده کنی.
export async function uploadConceptImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/Upload/concept-image`, {
    method: "POST",
    body: formData,
    headers: authHeaderForUpload(),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "خطا در آپلود تصویر مفهوم");
  }

  const data = (await res.json()) as { path: string };
  return data.path;
}
