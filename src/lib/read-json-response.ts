export async function readJsonResponse<T>(response: Response): Promise<T & { message?: string }> {
  const text = await response.text();

  if (!text.trim()) {
    return {} as T & { message?: string };
  }

  try {
    return JSON.parse(text) as T & { message?: string };
  } catch {
    return {
      message: response.ok
        ? "Sunucudan geçersiz bir cevap alındı."
        : `Sunucudan geçersiz bir hata cevabi alındı (${response.status}).`,
    } as T & { message?: string };
  }
}
