import { apiRequest, authHeaders } from "@/lib/api";

export type StoredUser = {
  id?: string;
  email: string;
  name?: string | null;
  phone?: string | null;
  birthday?: string | null;
  favorite?: string | null;
  notes?: string | null;
  newsletter?: boolean;
  whatsapp?: boolean;
  role: "CUSTOMER" | "ADMIN";
  createdAt?: string;
};

const USER_KEY = "marieclaire.user";
const TOKEN_KEY = "marieclaire.token";

let cachedUser: StoredUser | null | undefined;
let profileRequest: Promise<StoredUser | null> | null = null;

function canUseStorage() {
  return typeof window !== "undefined";
}

export function getStoredUser() {
  if (!canUseStorage()) return null;

  if (cachedUser !== undefined) {
    return cachedUser;
  }

  const stored = localStorage.getItem(USER_KEY);
  cachedUser = stored ? (JSON.parse(stored) as StoredUser) : null;
  return cachedUser;
}

export function setStoredUser(user: StoredUser | null) {
  cachedUser = user;

  if (!canUseStorage()) {
    return;
  }

  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_KEY);
  }
}

export function clearSession() {
  cachedUser = null;
  profileRequest = null;

  if (!canUseStorage()) {
    return;
  }

  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export async function getCurrentUser() {
  const storedUser = getStoredUser();

  if (storedUser) {
    return storedUser;
  }

  if (!("Authorization" in authHeaders())) {
    return null;
  }

  if (!profileRequest) {
    profileRequest = apiRequest<StoredUser>("/auth/me", { headers: authHeaders() })
      .then((profile) => {
        setStoredUser(profile);
        return profile;
      })
      .catch((error) => {
        profileRequest = null;
        throw error;
      });
  }

  return profileRequest;
}

export async function updateCurrentUser(input: {
  name: string | null;
  phone: string | null;
  birthday: string | null;
  favorite: string | null;
  notes: string | null;
  newsletter: boolean;
  whatsapp: boolean;
}) {
  const updatedUser = await apiRequest<StoredUser>("/auth/me", {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify(input),
  });

  setStoredUser(updatedUser);
  profileRequest = Promise.resolve(updatedUser);
  return updatedUser;
}
