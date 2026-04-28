const API_URL = ''; // Standard is relative to current URL

export async function fetchWithAuth(url: string, options: any = {}) {
  const token = localStorage.getItem('fitlife_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(url, { ...options, headers });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Something went wrong');
  }
  return response.json();
}

export const api = {
  login: (credentials: any) => fetchWithAuth('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  register: (data: any) => fetchWithAuth('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  getMe: () => fetchWithAuth('/api/auth/me'),
  updateProfile: (data: { displayName: string; photoURL: string; height?: number; weight?: number }) => fetchWithAuth('/api/auth/profile', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  getUsers: () => fetchWithAuth('/api/users'),
  followUser: (id: number) => fetchWithAuth(`/api/users/${id}/follow`, {
    method: 'POST',
  }),
  getNotifications: () => fetchWithAuth('/api/notifications'),
  broadcastNotification: (data: { title: string; message: string }) => fetchWithAuth('/api/notifications/broadcast', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  getNutrition: () => fetchWithAuth('/api/nutrition'),
  addMeal: (data: { mealName: string; food: string; kcal: number; protein: number; carbs: number; fat: number; time?: string }) => fetchWithAuth('/api/nutrition', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  deleteMeal: (id: number) => fetchWithAuth(`/api/nutrition/${id}`, {
    method: 'DELETE',
  }),
  getAdminUsers: () => fetchWithAuth('/api/admin/users'),
  deleteAdminUser: (id: number) => fetchWithAuth(`/api/admin/users/${id}`, {
    method: 'DELETE',
  }),
  getProgress: () => fetchWithAuth('/api/progress'),
  addProgress: (data: { content: string; type: string; value: string }) => fetchWithAuth('/api/progress', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  getWorkouts: () => fetchWithAuth('/api/workouts'),
  createWorkout: (workout: any) => fetchWithAuth('/api/workouts', {
    method: 'POST',
    body: JSON.stringify(workout),
  }),
  deleteWorkout: (id: number) => fetchWithAuth(`/api/workouts/${id}`, {
    method: 'DELETE',
  }),
};
