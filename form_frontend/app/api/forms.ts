// Use relative URL in production (behind Nginx), absolute URL for local dev
// Can be overridden with NEXT_PUBLIC_API_URL environment variable
const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export interface FormData {
  id?: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  message: string;
  createdAt?: string;
  updatedAt?: string;
}

export const formApi = {
  async getAll(): Promise<FormData[]> {
    const response = await fetch(`${API_URL}/forms`);
    if (!response.ok) {
      throw new Error('Failed to fetch forms');
    }
    return response.json();
  },

  async getById(id: number): Promise<FormData> {
    const response = await fetch(`${API_URL}/forms/${id}`);
    if (!response.ok) {
      throw new Error('Failed to fetch form');
    }
    return response.json();
  },

  async create(data: Omit<FormData, 'id' | 'createdAt' | 'updatedAt'>): Promise<FormData> {
    const response = await fetch(`${API_URL}/forms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Failed to create form');
    }
    return response.json();
  },

  async update(id: number, data: Partial<Omit<FormData, 'id' | 'createdAt' | 'updatedAt'>>): Promise<FormData> {
    const response = await fetch(`${API_URL}/forms/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Failed to update form');
    }
    return response.json();
  },

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/forms/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to delete form');
    }
  },
};