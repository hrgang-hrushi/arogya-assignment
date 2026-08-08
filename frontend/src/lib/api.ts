const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export interface User {
  id: string;
  email: string;
  role: 'reporter' | 'analyst' | 'moderator' | 'admin';
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  bio?: string;
  createdAt?: string;
}

export interface SpamReport {
  id: string;
  reporterId: string;
  phoneNumber: string;
  category: 'robocall' | 'scam' | 'telemarketing' | 'phishing' | 'debt_collection' | 'other';
  notes?: string;
  isInvalid: boolean;
  createdAt: string;
  updatedAt: string;
  reporter?: {
    id: string;
    email: string;
    role: string;
    profile?: {
      fullName: string;
      avatarUrl?: string;
    };
  };
}

export interface NumberStats {
  phoneNumber: string;
  totalReports: number;
  countRobocall: number;
  countScam: number;
  countTelemarketing: number;
  countPhishing: number;
  countDebtCollection: number;
  countOther: number;
  distinctReporters: number;
  firstSeen?: string;
  lastSeen?: string;
  spamConfidence: number;
}

export interface CategoryStats {
  category: string;
  totalReports: number;
  distinctNumbers: number;
  lastUpdated: string;
}

class ApiClient {
  private token: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('arogya_jwt_token');
    }
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('arogya_jwt_token', token);
      } else {
        localStorage.removeItem('arogya_jwt_token');
      }
    }
  }

  getToken(): string | null {
    if (!this.token && typeof window !== 'undefined') {
      this.token = localStorage.getItem('arogya_jwt_token');
    }
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data as T;
  }

  // Auth Methods
  async login(email: string, password: string) {
    const res = await this.request<{ accessToken: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(res.accessToken);
    return res;
  }

  async register(data: { email: string; password: string; fullName: string; role?: string }) {
    const res = await this.request<{ accessToken: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    this.setToken(res.accessToken);
    return res;
  }

  async getMe() {
    return this.request<User>('/auth/me');
  }

  // Report Methods
  async submitReport(data: { phoneNumber: string; category: string; notes?: string }) {
    return this.request<SpamReport>('/reports', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getReports() {
    return this.request<SpamReport[]>('/reports');
  }

  async reclassifyReport(id: string, data: { category?: string; isInvalid?: boolean; notes?: string }) {
    return this.request<SpamReport>(`/reports/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // Stats Methods
  async getTopNumbers(limit = 10) {
    return this.request<NumberStats[]>(`/numbers/top?limit=${limit}`);
  }

  async getNumberStats(phoneNumber: string) {
    const encoded = encodeURIComponent(phoneNumber.trim());
    return this.request<NumberStats>(`/numbers/${encoded}/stats`);
  }

  async getCategoryStats() {
    return this.request<CategoryStats[]>('/categories/stats');
  }

  // Admin Methods
  async getAllUsers() {
    return this.request<User[]>('/admin/users');
  }

  async updateUserRole(userId: string, role: string) {
    return this.request<User>(`/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
  }
}

export const api = new ApiClient();
