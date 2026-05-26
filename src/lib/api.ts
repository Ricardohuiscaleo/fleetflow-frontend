const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export async function apiGet(path: string, token?: string) {
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: token ? `Bearer ${token}` : "" },
  });
  return res.json();
}

export async function apiPost(path: string, body: unknown, token?: string) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  return res.json();
}
