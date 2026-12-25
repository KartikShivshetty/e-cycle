/**
 * E-Cycle API Client
 */

const API_BASE = '/api';

export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const isFormData = options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export const api = {
  // Auth
  getMe: () => apiFetch('/auth/me'),
  login: (credentials: any) =>
    apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  registerUser: (userData: any) =>
    apiFetch('/auth/register/user', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),
  registerRecycler: (recyclerData: any) =>
    apiFetch('/auth/register/recycler', {
      method: 'POST',
      body: JSON.stringify(recyclerData),
    }),
  logout: () => apiFetch('/auth/logout', { method: 'POST' }),
  updateProfile: (data: any) =>
    apiFetch('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  // Waste & Classification
  getCategories: () => apiFetch('/waste/categories'),
  getCategoryRecommendations: (categoryId: number, condition?: string) =>
    apiFetch(`/waste/categories/${categoryId}/recommendations?condition=${condition || ''}`),
  submitWasteItem: (formData: FormData) =>
    apiFetch('/waste/submit', {
      method: 'POST',
      body: formData,
    }),
  getUserWasteItems: () => apiFetch('/waste/my-items'),
  getWasteItem: (id: number) => apiFetch(`/waste/items/${id}`),

  // Recyclers
  getRecyclers: (params?: Record<string, string>) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch(`/recyclers?${query}`);
  },
  getRecyclerById: (id: number) => apiFetch(`/recyclers/${id}`),

  // Requests
  createDisposalRequest: (data: any) =>
    apiFetch('/requests/create', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getUserRequests: () => apiFetch('/requests/my-requests'),
  getRecyclerRequests: (status?: string) =>
    apiFetch(`/requests/incoming${status ? `?status=${status}` : ''}`),
  updateRequestStatus: (id: number, data: any) =>
    apiFetch(`/requests/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  getRequestById: (id: number) => apiFetch(`/requests/${id}`),
  cancelRequest: (id: number) =>
    apiFetch(`/requests/${id}/cancel`, { method: 'PATCH' }),

  // Impact
  getPlatformImpact: () => apiFetch('/impact/platform'),
  getUserImpact: () => apiFetch('/impact/personal'),

  // Rewards & Achievements
  getUserRewards: () => apiFetch('/rewards/my-rewards'),

  // Complaints
  submitComplaint: (data: any) =>
    apiFetch('/complaints/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getUserComplaints: () => apiFetch('/complaints/my-complaints'),
  getAllComplaintsAdmin: () => apiFetch('/complaints/all'),
  updateComplaintStatus: (id: number, status: string) =>
    apiFetch(`/complaints/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Notifications
  getNotifications: () => apiFetch('/notifications'),
  markNotificationRead: (id: number) =>
    apiFetch(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () =>
    apiFetch('/notifications/read-all', { method: 'PATCH' }),

  // Admin
  getAdminOverview: () => apiFetch('/admin/overview'),
  getAllUsers: () => apiFetch('/admin/users'),
  toggleUserStatus: (id: number, isActive: boolean) =>
    apiFetch(`/admin/users/${id}/toggle-status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }),
  getAllRecyclersAdmin: () => apiFetch('/admin/recyclers'),
  updateRecyclerAccountStatus: (id: number, accountStatus: string) =>
    apiFetch(`/admin/recyclers/${id}/account-status`, {
      method: 'PATCH',
      body: JSON.stringify({ accountStatus }),
    }),
  getAllRequestsAdmin: () => apiFetch('/admin/requests'),
  getAdminCategories: () => apiFetch('/admin/categories'),
  createCategory: (data: { name: string; description: string; icon?: string }) =>
    apiFetch('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateCategory: (id: number, data: { name?: string; description?: string; icon?: string; isActive?: boolean }) =>
    apiFetch(`/admin/categories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
};
