// Centralized API Client for the Vehicle Commerce Platform
// Encapsulates all REST API interactions and error handling.

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    [key: string]: any;
  };
}

class ApiError extends Error {
  code: string;
  details?: any;
  status: number;

  constructor(message: string, code: string = 'API_ERROR', status: number = 500, details?: any) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = endpoint.startsWith('/api') ? endpoint : `/api${endpoint}`;
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      credentials: 'include', // Automatically passes HTTP-only session cookies
    });

    const data: ApiResponse<T> = await res.json().catch(() => ({
      success: false,
      error: { code: 'INVALID_JSON', message: 'Failed to parse response from server' },
    }));

    if (!res.ok || !data.success) {
      const errorMsg = data.error?.message || `HTTP ${res.status}: ${res.statusText}`;
      const errorCode = data.error?.code || 'REQUEST_FAILED';
      throw new ApiError(errorMsg, errorCode, res.status, data.error?.details);
    }

    return data;
  } catch (err: any) {
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(err.message || 'Network request failed', 'NETWORK_ERROR', 0);
  }
}

export const api = {
  // Auth
  auth: {
    me: () => apiRequest<{ user: any }>('/auth/me'),
    login: (body: { email: string; password: string }) =>
      apiRequest<{ user: any }>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    register: (body: {
      email: string;
      password: string;
      fullName?: string;
      firstName?: string;
      lastName?: string;
      phone?: string;
      phoneNumber?: string;
      accountType?: string;
    }) =>
      apiRequest<{ user: any }>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  },

  // Users & Profile
  users: {
    getProfile: () => apiRequest('/users/profile'),
    updateProfile: (body: any) =>
      apiRequest('/users/profile', { method: 'PATCH', body: JSON.stringify(body) }),
    list: (params: Record<string, any> = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')
      ).toString();
      return apiRequest(`/users${qs ? `?${qs}` : ''}`);
    },
  },

  // Organizations
  organizations: {
    list: (params: Record<string, any> = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')
      ).toString();
      return apiRequest(`/organizations${qs ? `?${qs}` : ''}`);
    },
    listMy: () => apiRequest('/organizations?mode=my'),
    get: (id: string) => apiRequest(`/organizations/${id}`),
    create: (body: any) =>
      apiRequest('/organizations', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: any) =>
      apiRequest(`/organizations/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    getMembers: (orgId: string) => apiRequest(`/organizations/${orgId}/members`),
    addMember: (orgId: string, body: any) =>
      apiRequest(`/organizations/${orgId}/members`, { method: 'POST', body: JSON.stringify(body) }),
  },

  // Vehicles
  vehicles: {
    list: (params: Record<string, any> = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')
      ).toString();
      return apiRequest(`/vehicles${qs ? `?${qs}` : ''}`);
    },
    get: (id: string) => apiRequest(`/vehicles/${id}`),
    create: (body: any) =>
      apiRequest('/vehicles', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: any) =>
      apiRequest(`/vehicles/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  },

  // Listings
  listings: {
    list: (params: Record<string, any> = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')
      ).toString();
      return apiRequest(`/listings${qs ? `?${qs}` : ''}`);
    },
    get: (id: string) => apiRequest(`/listings/${id}`),
    create: (body: any) =>
      apiRequest('/listings', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: any) =>
      apiRequest(`/listings/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  },

  // Inspections
  inspections: {
    list: (params: Record<string, any> = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')
      ).toString();
      return apiRequest(`/inspections/assignments${qs ? `?${qs}` : ''}`);
    },
    get: (id: string) => apiRequest(`/inspections/sessions/${id}`),
    create: (body: any) =>
      apiRequest('/inspections/assignments', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: any) =>
      apiRequest(`/inspections/sessions/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    createAssignment: (body: any) =>
      apiRequest('/inspections/assignments', { method: 'POST', body: JSON.stringify(body) }),
    listAssignments: (params: Record<string, any> = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')
      ).toString();
      return apiRequest(`/inspections/assignments${qs ? `?${qs}` : ''}`);
    },
    getSession: (id: string) => apiRequest(`/inspections/sessions/${id}`),
    submitReport: (id: string, body: any) =>
      apiRequest(`/inspections/sessions/${id}`, { method: 'POST', body: JSON.stringify(body) }),
    listTemplates: () => apiRequest('/inspections/templates'),
  },

  // Offers
  offers: {
    list: (params: Record<string, any> = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')
      ).toString();
      return apiRequest(`/offers${qs ? `?${qs}` : ''}`);
    },
    get: (id: string) => apiRequest(`/offers/${id}`),
    create: (body: any) =>
      apiRequest('/offers', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: any) =>
      apiRequest(`/offers/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    respond: (id: string, body: { action: 'ACCEPT' | 'REJECT' | 'COUNTER'; counterAmount?: number; counterPrice?: number; notes?: string }) => {
      const status = body.action === 'ACCEPT' ? 'ACCEPTED' : body.action === 'REJECT' ? 'REJECTED' : 'COUNTERED';
      const counterVal = body.counterAmount !== undefined ? body.counterAmount : body.counterPrice;
      return apiRequest(`/offers/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, counterAmount: counterVal, notes: body.notes }),
      });
    },
  },

  // Transactions
  transactions: {
    list: (params: Record<string, any> = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')
      ).toString();
      return apiRequest(`/transactions${qs ? `?${qs}` : ''}`);
    },
    get: (id: string) => apiRequest(`/transactions/${id}`),
    create: (body: any) =>
      apiRequest('/transactions', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: any) =>
      apiRequest(`/transactions/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  },

  // Conversations & Messages
  conversations: {
    list: () => apiRequest('/conversations'),
    get: (id: string) => apiRequest(`/conversations/${id}`),
    create: (body: any) =>
      apiRequest('/conversations', { method: 'POST', body: JSON.stringify(body) }),
    getMessages: (conversationId: string, params: Record<string, any> = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')
      ).toString();
      return apiRequest(`/conversations/${conversationId}/messages${qs ? `?${qs}` : ''}`);
    },
    sendMessage: (conversationId: string, body: any) =>
      apiRequest(`/conversations/${conversationId}/messages`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
  },

  // Payments (Direct Company Bank Transfer)
  payments: {
    getInstructions: (transactionId: string) =>
      apiRequest(`/payments/instructions?transactionId=${encodeURIComponent(transactionId)}`),
    initialize: (body: { transactionId: string; amount?: number; paymentType?: string }) =>
      apiRequest('/payments/initialize', { method: 'POST', body: JSON.stringify(body) }),
    submitProof: (body: {
      transactionId: string;
      senderBankName: string;
      senderAccountName: string;
      senderAccountNumber?: string;
      transferReference: string;
      paidAmount: number;
      proofDocumentUrl?: string;
      proofNotes?: string;
    }) => apiRequest('/payments/submit-proof', { method: 'POST', body: JSON.stringify(body) }),
  },

  // Documents
  documents: {
    list: (params: Record<string, any> = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')
      ).toString();
      return apiRequest(`/documents${qs ? `?${qs}` : ''}`);
    },
    upload: (body: any) =>
      apiRequest('/documents', { method: 'POST', body: JSON.stringify(body) }),
  },

  // Delivery
  delivery: {
    list: () => apiRequest('/delivery'),
    get: (id: string) => apiRequest(`/delivery/${id}`),
    create: (body: any) =>
      apiRequest('/delivery', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: any) =>
      apiRequest(`/delivery/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  },

  // Disputes
  disputes: {
    list: () => apiRequest('/disputes'),
    get: (id: string) => apiRequest(`/disputes/${id}`),
    create: (body: any) =>
      apiRequest('/disputes', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: any) =>
      apiRequest(`/disputes/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  },

  // Notifications
  notifications: {
    list: (params: Record<string, any> = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')
      ).toString();
      return apiRequest(`/notifications${qs ? `?${qs}` : ''}`);
    },
  },

  // Admin
  admin: {
    getAuditLogs: (params: Record<string, any> = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')
      ).toString();
      return apiRequest(`/admin/audit-logs${qs ? `?${qs}` : ''}`);
    },
    getSettings: () => apiRequest('/admin/system-settings'),
    updateSetting: (body: any) =>
      apiRequest('/admin/system-settings', { method: 'POST', body: JSON.stringify(body) }),
    payments: {
      list: (params: Record<string, any> = {}) => {
        const qs = new URLSearchParams(
          Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')
        ).toString();
        return apiRequest(`/admin/payments${qs ? `?${qs}` : ''}`);
      },
      verify: (
        paymentAttemptId: string,
        body: {
          decision: 'APPROVE' | 'REJECT' | 'REQUEST_EVIDENCE';
          notes?: string;
          rejectionReason?: string;
          evidenceInstructions?: string;
          verifiedAmount?: number;
        }
      ) =>
        apiRequest(`/admin/payments/${paymentAttemptId}/verify`, {
          method: 'POST',
          body: JSON.stringify(body),
        }),
    },
  },
};
