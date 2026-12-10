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

/** Where to go after signing in: the ?next= path when it is a safe on-site path. */
export function nextPath(fallback = "/"): string {
  try {
    const n = new URLSearchParams(window.location.search).get("next") || "";
    return /^\/(?!\/)[\w\-./?=&%]*$/.test(n) ? n : fallback;
  } catch { return fallback; }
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

export type CartLine = {
  variantId: string; quantity: number; gone?: boolean; available?: number; productId?: string; slug?: string; name?: string; label?: string; imageUrl?: string | null; currency?: string;
  priceCents?: number; compareAtCents?: number | null; seller?: { id: string; slug: string; name: string };
};
export type PricedCart = {
  lines: CartLine[]; groups: { seller: { id: string; slug: string; name: string }; lines: CartLine[]; subtotalCents: number; shippingCents: number; totalCents: number }[];
  subtotalCents: number; shippingCents: number; totalCents: number; currency: string; mixedCurrencies: boolean;
};
export type OrderItem = { id: string; name: string; label: string; imageUrl: string | null; unitPriceCents: number; quantity: number; lineTotalCents: number; productId: string | null };
export type SellerOrder = { id: string; status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled"; subtotalCents: number; shippingCents: number; totalCents: number; seller: { id: string; name: string; slug: string }; cancelReason: string | null; cancelledBy: string | null; carrier: string | null; trackingRef: string | null; timeline: { status: string; by: string | null; note: string | null; at: string }[]; items: OrderItem[] };
export type Order = {
  id: string; number: string; currency: string; paymentMethod: string; subtotalCents: number; shippingCents: number; totalCents: number; createdAt: string; note: string | null;
  contact: { name: string; email: string; phone: string };
  shipTo: { recipient: string; phone: string; line1: string; line2: string | null; city: string; region: string | null; postalCode: string | null; country: string };
  sellerOrders: SellerOrder[];
};
export const priceCart = (items: { variantId: string; quantity: number }[]) => request<PricedCart>("/cart", send("POST", { items }), "/api/public");

export const storeApi = {
  placeOrder: async (b: { addressId: string; note?: string | null; items: { variantId: string; quantity: number }[] }) => (await request<{ data: Order }>("/orders", send("POST", b))).data,
  orders: async () => (await request<{ data: Order[] }>("/orders")).data,
  order: async (number: string) => (await request<{ data: Order }>(`/orders/${encodeURIComponent(number)}`)).data,
  cancelPart: async (number: string, sellerOrderId: string, reason?: string) => (await request<{ data: Order }>(`/orders/${encodeURIComponent(number)}/seller-orders/${sellerOrderId}/cancel`, send("POST", { reason: reason || null }))).data,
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
