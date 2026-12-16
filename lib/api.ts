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
export type CouponInfo = { code: string; description?: string | null; discountCents?: number; error?: string };
export type DeliveryPoint = { id: string; name: string; type: "camp" | "center" | "pickup"; feeCents: number; estimatedDays: string | null; description: string | null; latitude?: number | null; longitude?: number | null };
export type PricedCart = {
  lines: CartLine[]; groups: { seller: { id: string; slug: string; name: string; verified?: boolean }; lines: CartLine[]; subtotalCents: number; shippingCents: number; totalCents: number }[];
  deliveryPoint: DeliveryPoint | null; subtotalCents: number; shippingCents: number; discountCents: number; coupon: CouponInfo | null; totalCents: number; currency: string; mixedCurrencies: boolean;
};
export type OrderItem = { id: string; name: string; label: string; imageUrl: string | null; unitPriceCents: number; quantity: number; lineTotalCents: number; productId: string | null; reviewed?: boolean };
export type ReturnRequest = { id: string; status: "requested" | "approved" | "rejected" | "received" | "refunded"; reason: string; reasonLabel: string; details: string | null; refundCents: number; responseNote: string | null; createdAt: string; items: { orderItemId: string; name: string; label: string; quantity: number }[] };
export type SellerOrder = {
  id: string; status: "pending" | "confirmed" | "received" | "packed" | "out_for_delivery" | "delivered" | "cancelled"; subtotalCents: number; shippingCents: number; discountCents: number; totalCents: number; seller: { id: string; name: string; slug: string; verified?: boolean };
  cancelReason: string | null; cancelledBy: string | null; timeline: { status: string; by: string | null; note: string | null; at: string }[]; items: OrderItem[];
  returns?: ReturnRequest[]; canReturn?: boolean; canReview?: boolean; returnUntil?: string | null;
};
export type PaymentMethod = "cod" | "mpesa" | "paystack" | "invoice";
export type InvoiceInfo = {
  number: string; issuedAt: string; dueAt: string; status: "paid" | "unpaid"; paidAt: string | null; customerReference: string | null; reportedAt: string | null; claimMethod?: "mpesa" | "bank" | null; claimAmountCents?: number | null; claimPayer?: string | null; amountCents?: number;
  bank: { bankName: string; accountName: string; accountNumber: string; branch: string; swift: string; paybill: string; paybillAccount: string; till: string; tillImageUrl?: string; instructions: string };
};
export type Order = {
  id: string; number: string; currency: string; paymentMethod: PaymentMethod; paymentStatus: "paid" | "unpaid"; paidAt: string | null;
  invoice?: InvoiceInfo | null; payment?: { attempt: { status: "pending" | "paid" | "failed" | "cancelled"; failure: string | null; at: string } | null }; subtotalCents: number; shippingCents: number; discountCents: number; couponCode: string | null; guest: boolean; totalCents: number; createdAt: string; note: string | null;
  contact: { name: string; email: string; phone: string };
  deliveryPoint: { id: string | null; name: string | null; type: "camp" | "center" | "pickup" | null; latitude?: number | null; longitude?: number | null };
  shipTo: { recipient: string; phone: string; line1: string; line2: string | null; city: string; region: string | null; postalCode: string | null; country: string };
  sellerOrders: SellerOrder[];
};
export const priceCart = (items: { variantId: string; quantity: number }[], couponCode?: string | null, email?: string | null, deliveryPointId?: string | null) =>
  request<PricedCart>("/cart", send("POST", { items, couponCode: couponCode || undefined, email: email || undefined, deliveryPointId: deliveryPointId || undefined }), "/api/public");

export type ReviewInput = { productId: string; rating: number; title?: string | null; body?: string | null };
export type ReturnInput = { reason: string; details?: string | null; items: { orderItemId: string; quantity: number }[] };
export type GuestContact = { name: string; email: string; phone: string };
const pub = (path: string, body: unknown) => request<{ data: Order }>(path, send("POST", body), "/api/public").then((r) => r.data);

/** What a buyer can do on an order. Signed-in customers and guests (number + email) share one screen, so both have this shape. */
export type OrderActions = {
  cancelPart: (sellerOrderId: string, reason?: string) => Promise<Order>;
  review: (b: ReviewInput) => Promise<Order>;
  returnItems: (sellerOrderId: string, b: ReturnInput) => Promise<Order>;
  payMpesa: (phone: string) => Promise<Order>;
  payPaystack: () => Promise<{ url: string }>;
  checkPayment: () => Promise<Order>;
  claimInvoice: (claim: InvoiceClaim) => Promise<Order>;
};
export type InvoiceClaim = { method: "mpesa" | "bank"; reference: string; amount?: string; payer?: string };
export const customerActions = (number: string): OrderActions => ({
  cancelPart: async (id, reason) => (await request<{ data: Order }>(`/orders/${encodeURIComponent(number)}/seller-orders/${id}/cancel`, send("POST", { reason: reason || null }))).data,
  review: async (b) => (await request<{ data: Order }>(`/orders/${encodeURIComponent(number)}/reviews`, send("POST", b))).data,
  returnItems: async (id, b) => (await request<{ data: Order }>(`/orders/${encodeURIComponent(number)}/seller-orders/${id}/returns`, send("POST", b))).data,
  payMpesa: async (phone) => (await request<{ data: Order }>(`/orders/${encodeURIComponent(number)}/pay/mpesa`, send("POST", { phone }))).data,
  payPaystack: () => request<{ url: string }>(`/orders/${encodeURIComponent(number)}/pay/paystack`, send("POST", {})),
  checkPayment: async () => (await request<{ data: Order }>(`/orders/${encodeURIComponent(number)}/pay/check`, send("POST", {}))).data,
  claimInvoice: async (claim) => (await request<{ data: Order }>(`/orders/${encodeURIComponent(number)}/invoice/claim`, send("POST", claim))).data,
});
export const guestActions = (number: string, email: string): OrderActions => ({
  cancelPart: (id, reason) => pub("/track/cancel", { number, email, sellerOrderId: id, reason: reason || null }),
  review: (b) => pub("/track/reviews", { number, email, ...b }),
  returnItems: (id, b) => pub("/track/returns", { number, email, sellerOrderId: id, ...b }),
  payMpesa: (phone) => pub("/track/pay/mpesa", { number, email, phone }),
  payPaystack: () => request<{ url: string }>("/track/pay/paystack", send("POST", { number, email }), "/api/public"),
  checkPayment: () => pub("/track/pay/check", { number, email }),
  claimInvoice: (claim) => pub("/track/invoice-claim", { number, email, ...claim }),
});
export const guestApi = {
  placeOrder: (b: { contact: GuestContact; deliveryPointId: string; deliveryNote?: string | null; note?: string | null; couponCode?: string | null; paymentMethod?: PaymentMethod; items: { variantId: string; quantity: number }[] }) => pub("/orders", b),
  track: (number: string, email: string) => pub("/track", { number, email }),
};
export type CustomRequest = { number: string; status: "new" | "contacted" | "with_seller" | "quoted" | "confirmed" | "in_progress" | "ready" | "completed" | "cancelled"; statusLabel: string; itemLabel: string; quantity: number; description: string; imageUrl: string | null; estimatedDays: number; priceCents: number | null; message: string | null; createdAt: string; updatedAt: string };
export type CustomRequestInput = { name: string; email: string; phone: string; country?: string; itemType: string; quantity: number; description: string; language?: string; imageDataUrl?: string; website?: string };
export const customApi = {
  create: (b: CustomRequestInput) => pub("/custom-requests", b) as unknown as Promise<CustomRequest>,
  track: (number: string, email: string) => pub("/custom-requests/track", { number, email }) as unknown as Promise<CustomRequest>,
};
export type PayOption = { id: PaymentMethod; label: string; description: string };
export type ReviewRow = { id: string; rating: number; title: string | null; body: string | null; author: string; createdAt: string; reply: string | null };
export const publicApi = {
  deliveryPoints: async () => (await request<{ data: DeliveryPoint[] }>("/delivery-points", {}, "/api/public")).data,
  paymentMethods: async () => (await request<{ data: PayOption[] }>("/payment-methods", {}, "/api/public")).data,
  verifyPaystack: (reference: string) => request<{ number: string; paid: boolean }>("/payments/paystack/verify", send("POST", { reference }), "/api/public"),
  reviews: (slug: string, page = 1) => request<{ rating: { avg: number | null; count: number; counts: number[] }; data: ReviewRow[]; page: number; pages: number }>(`/products/${encodeURIComponent(slug)}/reviews?page=${page}`, {}, "/api/public"),
  byIds: (ids: string[]) => request<{ data: import("@/lib/server-api").Card[] }>(`/products?ids=${ids.join(",")}&limit=60`, {}, "/api/public"),
};

export const storeApi = {
  cartGet: async () => (await request<{ items: { variantId: string; quantity: number }[] }>("/cart")).items,
  cartPut: async (items: { variantId: string; quantity: number }[]) => (await request<{ items: { variantId: string; quantity: number }[] }>("/cart", send("PUT", { items }))).items,
  cartMerge: async (items: { variantId: string; quantity: number }[]) => (await request<{ items: { variantId: string; quantity: number }[] }>("/cart/merge", send("POST", { items }))).items,
  wishlistIds: async () => (await request<{ ids: string[] }>("/wishlist")).ids,
  wishlistAdd: (id: string) => request(`/wishlist/${id}`, send("PUT")),
  wishlistRemove: (id: string) => request(`/wishlist/${id}`, send("DELETE")),
  wishlistMerge: async (ids: string[]) => (await request<{ ids: string[] }>("/wishlist/merge", send("POST", { ids }))).ids,
  placeOrder: async (b: { deliveryPointId: string; deliveryNote?: string | null; phone?: string | null; note?: string | null; couponCode?: string | null; paymentMethod?: PaymentMethod; items: { variantId: string; quantity: number }[] }) => (await request<{ data: Order }>("/orders", send("POST", b))).data,
  orders: async () => (await request<{ data: Order[] }>("/orders")).data,
  order: async (number: string) => (await request<{ data: Order }>(`/orders/${encodeURIComponent(number)}`)).data,
  register: (b: { name: string; email: string; password: string; phone?: string | null }) => request<{ token: string; user: User }>("/register", send("POST", b)),
  google: (credential: string) => request<{ token: string; user: User; created: boolean }>("/google", send("POST", { credential }), "/api/auth"),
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
