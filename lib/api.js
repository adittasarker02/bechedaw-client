import { authClient } from "./auth-client";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

let cache = null;

async function getToken() {
  if (cache && cache.exp > Date.now() + 30000) return cache.token;
  const { data } = await authClient.token();
  if (!data?.token) return null;
  const payload = JSON.parse(atob(data.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
  cache = { token: data.token, exp: payload.exp * 1000 };
  return cache.token;
}

export const clearToken = () => {
  cache = null;
};

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function api(path, { method = "GET", body, query, auth = true } = {}) {
  const url = new URL(`${API_URL}${path}`);
  Object.entries(query || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
  });

  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError("Cannot reach the server. Check your connection and try again.", 0);
  }
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) clearToken();
    throw new ApiError(json.message || "Something went wrong. Please try again.", response.status);
  }
  return json;
}

// Browser-side image helper: resize and compress before upload.
export async function compressImage(file, max = 900, quality = 0.8) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new ApiError("Use a JPG, PNG or WEBP image", 400);
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

export async function uploadImage(file) {
  const image = await compressImage(file);
  const { data } = await api("/uploads", { method: "POST", body: { image } });
  return data.url;
}
