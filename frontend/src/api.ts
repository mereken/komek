export type Mode = 'REQUESTER' | 'RUNNER';
export type Channel = 'PHONE' | 'EMAIL';
export type Category = 'PICKUP' | 'QUEUE' | 'BUY' | 'DOG_WALK' | 'OTHER';
export type TaskStatus = 'OPEN' | 'ACCEPTED' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';
export type Scope = 'active' | 'history';

export interface User {
  id: number;
  fullName: string;
  email: string | null;
  phone: string | null;
  mode: Mode;
  createdAt: string;
  rating: number | null; // as a runner (rated by requesters)
  ratingCount: number;
  requesterRating: number | null; // as a requester (rated by runners)
  requesterRatingCount: number;
  admin: boolean;
  avatarUrl: string | null;
  balance: number; // wallet points (1 point = 1 tenge)
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface StartBody {
  fullName: string;
  channel: Channel;
  contact: string;
  password: string;
}

export interface StartResponse {
  contact: string; // normalized phone / e-mail, send it back in verify()
  resendInSeconds: number;
  devCode: string | null; // only in test mode
}

/** Another user. contact is set only for the other side of an assigned task. */
export interface Person {
  id: number;
  name: string;
  rating: number | null;
  ratingCount: number;
  completed: number;
  contact: string | null;
  avatarUrl: string | null;
}

export type PaymentStatus = 'PAID' | 'RELEASED' | 'REFUNDED' | 'FAILED';
export type PaymentMethod = 'CARD' | 'BALANCE';

/** Payment of an order. PAID = money is reserved, RELEASED = paid out to the runner, REFUNDED = returned. */
export interface PaymentInfo {
  status: PaymentStatus;
  amount: number; // reward + budget: what the requester paid
  commission: number; // about the reward only
  payout: number; // reward - commission
  budget: number;
  advanceReleased: boolean; // the budget has already been handed to the runner
  method: PaymentMethod;
  cardLast4: string | null;
  updatedAt: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  category: Category;
  fromLocation: string | null; // the first point (pickup / shop), only for two-address orders
  fromDetails: string | null; // entrance, floor... as JSON text; only the requester and the chosen runner get it
  location: string; // the main / last address: where to bring / leave, or the only address
  locationDetails: string | null;
  startAt: string | null; // start of a time window; null = just "by the deadline"
  deadline: string; // "2026-10-07T18:00:00" (Almaty time, no zone): end of the window or "do it by"
  reward: number;
  budget: number; // money the runner has to spend (a purchase); handed over as an advance when the work starts
  allowOffers: boolean; // false = fixed price, runners cannot offer their own
  status: TaskStatus;
  createdAt: string;
  owner: boolean; // I am the requester
  requester: Person;
  runner: Person | null;
  responseCount: number;
  myPrice: number | null; // my own response price, if I responded
  rating: number | null; // requester's rating of the runner
  requesterRating: number | null; // runner's rating of the requester
  awaitingConfirmation: boolean; // the runner reported "done", the requester has not confirmed yet
  commissionPercent: number;
  commission: number; // platform's share of the current price
  payout: number; // what the runner gets
  payment: PaymentInfo | null;
  changedSinceResponse: boolean; // I responded and the order was edited after that
  lastChange: string | null; // what was changed in the last edit
  editedAt: string | null;
  updates: number; // news about this order I have not seen yet
  news: string | null; // text of the latest unseen news about this order
}

export interface Offer {
  id: number;
  runner: Person;
  price: number;
  createdAt: string;
}

export interface WorkItem {
  task: Task;
  myPrice: number | null;
  response: boolean; // true = my response, false = a task assigned to me
}

export interface NewTask {
  category: Category | null;
  title: string;
  fromLocation: string | null;
  fromDetails: string | null;
  location: string;
  locationDetails: string | null;
  startAt: string | null; // "2026-10-07T19:00" = start of a time window
  deadline: string | null; // "2026-10-07T18:00" (or the end of the window)
  description: string;
  reward: number | null;
  budget: number;
  allowOffers: boolean;
}

// ---- payments and wallet
export interface PayBody {
  method: PaymentMethod;
  useSavedCard?: boolean;
  cardNumber?: string;
  expiry?: string;
  cvc?: string;
  saveCard?: boolean;
  simulateFail?: boolean; // demo "bank declines" switch (works only in test mode)
}

/** ok = false: the (simulated) bank declined, nothing was charged. */
export interface PayResult {
  ok: boolean;
  message: string;
  task: Task;
}

export interface Card {
  brand: string;
  last4: string;
  holder: string | null;
  expiry: string;
}

export type TxType = 'TOPUP' | 'WITHDRAWAL' | 'PAYMENT' | 'REFUND' | 'PAYOUT';

export interface Tx {
  id: number;
  type: TxType;
  amount: number; // signed
  balanceAfter: number;
  taskId: number | null;
  note: string | null;
  advance: boolean; // an advance for expenses: the requester's money, not earnings
  createdAt: string;
}

export interface Wallet {
  balance: number;
  earned: number; // paid out for finished orders (no expense advances)
  commissionPercent: number;
  testMode: boolean;
  card: Card | null;
  transactions: Tx[];
  freshTaskIds: number[]; // orders whose money news were new at this visit
}

export interface Place {
  title: string;
  subtitle: string;
  text: string; // goes into the input when picked
  lat: number | null;
  lon: number | null;
}

// ---- notifications
export interface AppNotification {
  id: number;
  kind: string;
  area: 'ORDERS' | 'TASKS' | 'PROFILE';
  section: 'active' | 'history' | 'wallet'; // where the order is now
  taskId: number | null;
  text: string;
  createdAt: string;
  read: boolean;
}

export interface NotifSummary {
  orders: number; // orders that need attention (news or a rating to give)
  tasks: number;
  profile: number;
  unread: number;
  ordersActive: number; // the same numbers split by the "Активные / История" lists
  ordersHistory: number;
  tasksActive: number;
  tasksHistory: number;
}

// ---- admin panel
export interface DayPoint {
  date: string; // "2026-11-18"
  users: number;
  tasks: number;
}

export interface AdminStats {
  users: number;
  requesters: number;
  runners: number;
  admins: number;
  newUsers7d: number;
  tasks: number;
  tasksByStatus: Record<TaskStatus, number>;
  tasks7d: number;
  responses: number;
  doneReward: number;
  commission: number; // platform income: commission of paid-out orders
  held: number; // money reserved for orders in progress
  avgRating: number | null;
  ratingCount: number;
  days: DayPoint[];
}

export interface AdminUser {
  id: number;
  fullName: string;
  email: string | null;
  phone: string | null;
  mode: Mode;
  admin: boolean;
  createdAt: string;
  tasksAsRequester: number;
  tasksAsRunner: number;
  responses: number;
}

export interface AdminTask {
  id: number;
  title: string;
  category: Category;
  status: TaskStatus;
  reward: number;
  location: string;
  deadline: string;
  createdAt: string;
  requesterId: number;
  requesterName: string;
  runnerId: number | null;
  runnerName: string | null;
  responses: number;
  paymentStatus: PaymentStatus | null;
}

export const TOKEN_KEY = 'komek_token';
export const saveToken = (t: string) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY);
  let res: Response;
  try {
    res = await fetch('/api' + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error('Нет связи с сервером. Проверьте подключение.');
  }
  const data = await res.json().catch(() => null);
  if (res.status === 401 && !path.startsWith('/auth/')) {
    // token expired or user was removed: back to the start screen
    clearToken();
    window.location.assign('/welcome');
  }
  if (!res.ok) throw new Error(data?.message ?? 'Что-то пошло не так. Попробуйте ещё раз.');
  return data as T;
}

export const api = {
  // auth
  startRegistration: (b: StartBody) => request<StartResponse>('/auth/register/start', 'POST', b),
  verify: (contact: string, code: string) =>
    request<AuthResponse>('/auth/register/verify', 'POST', { contact, code }),
  login: (login: string, password: string) =>
    request<AuthResponse>('/auth/login', 'POST', { login, password }),
  me: () => request<User>('/users/me'),
  setMode: (mode: Mode) => request<User>('/users/me/mode', 'PATCH', { mode }),
  phoneStart: (phone: string) => request<StartResponse>('/users/me/phone/start', 'POST', { phone }),
  phoneVerify: (code: string) => request<User>('/users/me/phone/verify', 'POST', { code }),
  updateProfile: (fullName: string) => request<User>('/users/me', 'PATCH', { fullName }),
  setAvatar: (image: string) => request<User>('/users/me/avatar', 'PUT', { image }),
  removeAvatar: () => request<User>('/users/me/avatar', 'DELETE'),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: boolean }>('/users/me/password', 'POST', { currentPassword, newPassword }),

  // wallet and payments (demo bank, no real money)
  wallet: () => request<Wallet>('/wallet'),
  saveCard: (b: { cardNumber: string; expiry: string; holder: string }) => request<Wallet>('/wallet/card', 'PUT', b),
  removeCard: () => request<Wallet>('/wallet/card', 'DELETE'),
  topUp: (amount: number, simulateFail: boolean) => request<Wallet>('/wallet/topup', 'POST', { amount, simulateFail }),
  withdrawMoney: (amount: number) => request<Wallet>('/wallet/withdraw', 'POST', { amount }),
  pay: (id: number, b: PayBody) => request<PayResult>(`/tasks/${id}/pay`, 'POST', b),
  confirm: (id: number) => request<Task>(`/tasks/${id}/confirm`, 'POST'),

  // address suggestions
  places: (q: string) => request<Place[]>(`/places/suggest?q=${encodeURIComponent(q)}`),

  // requester
  createTask: (b: NewTask) => request<Task>('/tasks', 'POST', b),
  updateTask: (id: number, b: NewTask) => request<Task>(`/tasks/${id}`, 'PUT', b),

  // notifications and tab-bar numbers
  notifSummary: () => request<NotifSummary>('/notifications/summary'),
  notifications: () => request<AppNotification[]>('/notifications'),
  notifRead: (id: number) => request<{ ok: boolean }>(`/notifications/${id}/read`, 'POST'),
  notifReadAll: () => request<{ ok: boolean }>('/notifications/read-all', 'POST'),
  myTasks: (scope: Scope) => request<Task[]>(`/tasks/mine?scope=${scope}`),
  offers: (id: number) => request<Offer[]>(`/tasks/${id}/responses`),
  selectOffer: (id: number, offerId: number) => request<Task>(`/tasks/${id}/responses/${offerId}/select`, 'POST'),
  cancel: (id: number) => request<Task>(`/tasks/${id}/cancel`, 'POST'),
  rate: (id: number, rating: number) => request<Task>(`/tasks/${id}/rating`, 'POST', { rating }),
  rateRequester: (id: number, rating: number) => request<Task>(`/tasks/${id}/rating/requester`, 'POST', { rating }),

  // runner
  feed: (q: string, category?: Category) => {
    const p = new URLSearchParams();
    if (q.trim()) p.set('q', q.trim());
    if (category) p.set('category', category);
    return request<Task[]>(`/tasks/feed?${p.toString()}`);
  },
  work: (scope: Scope) => request<WorkItem[]>(`/tasks/work?scope=${scope}`),
  respond: (id: number, price: number | null) => request<Task>(`/tasks/${id}/responses`, 'POST', { price }),
  withdraw: (id: number) => request<Task>(`/tasks/${id}/responses/me`, 'DELETE'),
  start: (id: number) => request<Task>(`/tasks/${id}/start`, 'POST'),
  complete: (id: number) => request<Task>(`/tasks/${id}/complete`, 'POST'),

  // both
  task: (id: number) => request<Task>(`/tasks/${id}`),

  // admin panel (the backend answers 403 to everyone who is not an admin)
  adminStats: () => request<AdminStats>('/admin/stats'),
  adminUsers: (q: string) => request<AdminUser[]>(`/admin/users?q=${encodeURIComponent(q.trim())}`),
  adminDeleteUser: (id: number) => request<{ ok: boolean }>(`/admin/users/${id}`, 'DELETE'),
  adminTasks: (status?: TaskStatus) => request<AdminTask[]>(`/admin/tasks${status ? `?status=${status}` : ''}`),
  adminCancelTask: (id: number) => request<{ ok: boolean }>(`/admin/tasks/${id}/cancel`, 'POST'),
  adminDeleteTask: (id: number) => request<{ ok: boolean }>(`/admin/tasks/${id}`, 'DELETE'),
};
