export function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

export async function safeJson(res: Response) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}
