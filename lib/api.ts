const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4100";
const TOKEN_KEY = "runnermkt_customer_token";

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Customers stay signed in on their own device (the server ends sessions after 30 days or when the password changes).
export const getToken = () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } };
export const saveToken = (t: string) => { try { localStorage.setItem(TOKEN_KEY, t); } catch { /* private mode */ } window.dispatchEvent(new Event("runnermkt-auth")); };
export function signOut(to = "/") {
  try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
  window.dispatchEvent(new Event("runnermkt-auth"));
  window.location.assign(to);
}

async function request<T = any>(path: string, options: RequestInit = {}, base = "/api/customer"): Promise<T> {
  const token = getToken();
  let response: Response;
  try {
    response = await fetch(`${API_URL}${base}${path}`, {
      ...options,
      headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token && !path.startsWith("/login")) signOut("/login");
    throw new ApiError(data.message || "Something went wrong. Please try again.", response.status, data.code);
  }
  return data as T;
}
const send = (method: string, body?: unknown): RequestInit => ({ method, body: body === undefined ? undefined : JSON.stringify(body) });

export type User = { id: string; email: string; name: string; role: "customer"; emailVerified: boolean };
export type Address = { id: string; label: string | null; recipient: string; phone: string; line1: string; line2: string | null; city: string; region: string | null; postalCode: string | null; country: string; isDefault: boolean };
export type AddressInput = Omit<Address, "id">;

export const storeApi = {
  register: (b: { name: string; email: string; password: string; phone?: string | null }) => request<{ token: string; user: User }>("/register", send("POST", b)),
  login: (email: string, password: string) => request<{ token: string; user: User }>("/login", send("POST", { email, password, audience: "customer" }), "/api/auth"),
  me: () => request<{ user: User; phone: string | null }>("/me"),
  updateProfile: (b: { name?: string; phone?: string | null }) => request<{ user: User; phone: string | null }>("/profile", send("PATCH", b)),
  addresses: async () => (await request<{ data: Address[] }>("/addresses")).data,
  addAddress: async (b: AddressInput) => (await request<{ data: Address }>("/addresses", send("POST", b))).data,
  updateAddress: async (id: string, b: Partial<AddressInput>) => (await request<{ data: Address }>(`/addresses/${id}`, send("PATCH", b))).data,
  deleteAddress: (id: string) => request(`/addresses/${id}`, send("DELETE")),
  changePassword: (currentPassword: string, newPassword: string) => request<{ token: string }>("/password", send("POST", { currentPassword, newPassword }), "/api/auth"),
  forgotPassword: (email: string) => request("/password/forgot", send("POST", { email, audience: "customer" }), "/api/auth"),
  resetPassword: (token: string, newPassword: string) => request("/password/reset", send("POST", { token, newPassword }), "/api/auth"),
  verifyEmail: (token: string) => request("/email/verify", send("POST", { token }), "/api/auth"),
  resendVerification: () => request("/email/resend", send("POST"), "/api/auth"),
};
