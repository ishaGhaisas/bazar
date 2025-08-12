import { error } from "console";

export const API_BASE_URL = "http://localhost:4000";

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('authToken'); // Get from localStorage or Redux
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
}

export async function loginUser(data: {
  email: string;
  password: string;
}) {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "Login failed");

  if (result.token) {
    localStorage.setItem('authToken', result.token);
  }

  return result;
}

export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
}) {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "Registration failed");

  // Store token for future requests
  if (result.token) {
    localStorage.setItem('authToken', result.token);
  }

  return result;
}

export async function createOrder(data: {
  listingId: string;
  priceAtOrder: number;
  quantity?: number;
  status?: string;
}) {
  const res = await fetch(`${API_BASE_URL}/api/orders`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "Failed to create order");
  return result;
}

export const sendOtp = async (email: string) => {
  const resp = await fetch(`${API_BASE_URL}/auth/send-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email })
  });

  const result = await resp.json();

  if (!resp.ok) {
    throw new Error(result.error);
  }
  return result;
}

export const resendOtp = async (email: string) => {
  const resp = await fetch(`${API_BASE_URL}/auth/resend-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email })
  });

  const result = await resp.json();

  if (!resp.ok) {
    throw new Error(result.error);
  }
  return result;
}


export const verifyOTP = async (email: string, otp: string) => {
  const resp = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email, otp })
  });

  const result = await resp.json();

  if (!resp.ok) {
    throw new Error(result.error);
  }
  return result;
}


// Stripe Payment functions
export async function createCheckoutSession(orderId: string) {
  const res = await fetch(`${API_BASE_URL}/api/payments/create-checkout-session`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ orderId }),
  });

  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "Failed to create checkout session");
  return result;
}


