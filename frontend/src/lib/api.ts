const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create a custom error class for API errors
class ApiError extends Error {
    constructor(message: string, public status: number, public data?: any) {
        super(message);
        this.name = 'ApiError';
    }
}

const api = {
    get: async (endpoint: string) => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
            },
            credentials: 'include',
        });

        const data = await response.json().catch(() => ({ message: 'An error occurred' }));

        if (!response.ok) {
            // If 401, clear token and redirect to home
            if (response.status === 401) {
                localStorage.removeItem('token');
            }
            throw new ApiError(data.message || 'Request failed', response.status, data);
        }

        return { data, status: response.status };
    },

    post: async (endpoint: string, data?: any) => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
            },
            credentials: 'include',
            body: data ? JSON.stringify(data) : undefined,
        });

        const responseData = await response.json().catch(() => ({ message: 'An error occurred' }));

        if (!response.ok) {
            // If 401, clear token
            if (response.status === 401) {
                localStorage.removeItem('token');
            }
            throw new ApiError(responseData.message || 'Request failed', response.status, responseData);
        }

        return { data: responseData, status: response.status };
    },

    put: async (endpoint: string, data?: any) => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
            },
            credentials: 'include',
            body: data ? JSON.stringify(data) : undefined,
        });

        const responseData = await response.json().catch(() => ({ message: 'An error occurred' }));

        if (!response.ok) {
            // If 401, clear token
            if (response.status === 401) {
                localStorage.removeItem('token');
            }
            throw new ApiError(responseData.message || 'Request failed', response.status, responseData);
        }

        return { data: responseData, status: response.status };
    },

    delete: async (endpoint: string) => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
            },
            credentials: 'include',
        });

        const responseData = await response.json().catch(() => ({ message: 'An error occurred' }));

        if (!response.ok) {
            // If 401, clear token
            if (response.status === 401) {
                localStorage.removeItem('token');
            }
            throw new ApiError(responseData.message || 'Request failed', response.status, responseData);
        }

        return { data: responseData, status: response.status };
    },
};

export default api;

