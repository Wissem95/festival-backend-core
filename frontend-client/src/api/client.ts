import type {
  AdminReservation,
  AuthResponse,
  EventDetails,
  EventSummary,
  MyReservation,
  Reservation,
  TimeSlot,
  User,
  Venue,
} from './types';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';
const STORAGE_KEY = 'festival.auth';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function readToken(): string | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    return (JSON.parse(raw) as { accessToken?: string }).accessToken ?? null;
  } catch {
    return null;
  }
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  auth?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.auth !== false) {
    const token = readToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new ApiError(response.status, extractMessage(payload));
  }
  return payload as T;
}

function extractMessage(payload: unknown): string {
  if (payload && typeof payload === 'object' && 'message' in payload) {
    const message = (payload as { message: unknown }).message;
    if (Array.isArray(message)) {
      return message.join(' · ');
    }
    if (typeof message === 'string') {
      return message;
    }
  }
  return 'Une erreur est survenue.';
}

export const authApi = {
  register: (body: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) => request<User>('/auth/register', { method: 'POST', body, auth: false }),
  login: (body: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body, auth: false }),
  me: () => request<User>('/auth/me'),
};

export const eventsApi = {
  list: () => request<EventSummary[]>('/events', { auth: false }),
  get: (id: string) => request<EventDetails>(`/events/${id}`),
  create: (body: {
    title: string;
    description: string;
    venueId: string;
    startsAt: string;
    endsAt: string;
    status?: string;
    minRole?: string;
  }) => request<EventSummary>('/events', { method: 'POST', body }),
  update: (id: string, body: Record<string, unknown>) =>
    request<EventSummary>(`/events/${id}`, { method: 'PATCH', body }),
  addSlot: (
    id: string,
    body: { startsAt: string; endsAt: string; capacity: number },
  ) => request<TimeSlot>(`/events/${id}/slots`, { method: 'POST', body }),
};

export const reservationsApi = {
  create: (slotId: string) =>
    request<Reservation>('/reservations', { method: 'POST', body: { slotId } }),
  mine: () => request<MyReservation[]>('/reservations/me'),
  cancel: (id: string) =>
    request<Reservation>(`/reservations/${id}/cancel`, { method: 'PATCH' }),
  checkIn: (id: string) =>
    request<Reservation>(`/reservations/${id}/check-in`, { method: 'PATCH' }),
};

export const venuesApi = {
  list: () => request<Venue[]>('/venues'),
};

export const adminApi = {
  events: () => request<EventSummary[]>('/admin/events'),
  reservations: () => request<AdminReservation[]>('/admin/reservations'),
  users: () => request<User[]>('/admin/users'),
  updateUserRole: (id: string, role: string) =>
    request<User>(`/admin/users/${id}/role`, { method: 'PATCH', body: { role } }),
};

export const authStorage = {
  save(auth: AuthResponse): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  },
  load(): AuthResponse | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AuthResponse;
    } catch {
      return null;
    }
  },
  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
  },
};
