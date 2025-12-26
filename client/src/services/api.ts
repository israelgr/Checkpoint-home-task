import axios, { AxiosError } from 'axios';
import type { ThreatIntelligenceResult, ApiErrorResponse } from '../types';

function getApiBaseUrl(): string {
  if (typeof window !== 'undefined' && (window as { __VITE_API_URL__?: string }).__VITE_API_URL__) {
    return (window as { __VITE_API_URL__?: string }).__VITE_API_URL__!;
  }
  try {
    return import.meta.env.VITE_API_URL || '/api';
  } catch {
    return '/api';
  }
}

const API_BASE_URL = getApiBaseUrl();

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function lookupIP(ip: string): Promise<ThreatIntelligenceResult> {
  try {
    const response = await apiClient.get<{
      success: boolean;
      data: ThreatIntelligenceResult;
      error?: { code: string; message: string };
    }>('/intel', {
      params: { ip },
    });

    if (!response.data.success) {
      const errorData = response.data as unknown as ApiErrorResponse;
      throw new ApiError(errorData.error.code, errorData.error.message);
    }

    return response.data.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ApiErrorResponse>;

      if (axiosError.response?.data?.error) {
        throw new ApiError(
          axiosError.response.data.error.code,
          axiosError.response.data.error.message
        );
      }

      if (axiosError.code === 'ECONNABORTED') {
        throw new ApiError('TIMEOUT', 'Request timed out. Please try again.');
      }

      if (!axiosError.response) {
        throw new ApiError('NETWORK_ERROR', 'Unable to connect to the server. Please check your connection.');
      }
    }

    throw new ApiError('UNKNOWN_ERROR', 'An unexpected error occurred. Please try again.');
  }
}
