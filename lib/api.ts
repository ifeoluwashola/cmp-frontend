import axios, { AxiosRequestConfig } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export class APIError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "69420", // Bypass ngrok free tier browser warning
  },
});

apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Preserving the fetchApi signature for the rest of the app to consume transparently
export async function fetchApi(endpoint: string, options: any = {}) {
  try {
    const config: AxiosRequestConfig = {
      url: endpoint,
      method: options.method || "GET",
      // fetch options.body is a string, axios expects an object. 
      // Parse it to JSON if it's sent as a string by `JSON.stringify`.
      data: options.body && typeof options.body === 'string' ? JSON.parse(options.body) : options.body,
    };
    
    const response = await apiClient(config);
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error) && error.response) {
      let errorMsg = error.response.statusText;
      const errorData = error.response.data;
      if (errorData?.message) {
        errorMsg = errorData.message;
      } else if (errorData?.error) {
        errorMsg = errorData.error;
      }
      throw new APIError(errorMsg, error.response.status);
    }
    throw new APIError(error.message || "An expected error occurred", 500);
  }
}

export async function getEnvironments() {
  return fetchApi("/api/v1/environments", { method: "GET" });
}

export async function connectEnvironment(payload: { 
  name: string; 
  provider: string; 
  auth_type: string; 
  role_arn?: string; 
  provisioning_role_arn?: string;
  regions?: string[] 
}) {
  return fetchApi("/api/v1/environments", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getInfrastructure() {
  return fetchApi("/api/v1/infrastructure", { method: "GET" });
}

export async function getCostSummary() {
  return fetchApi("/api/v1/costs/summary", { method: "GET" });
}

export async function getDeployments(envId: string) {
  return fetchApi(`/api/v1/deployments?env_id=${envId}`, { method: "GET" });
}

export async function triggerDeployment(payload: { environment_id: string, module_name: string }) {
  return fetchApi("/api/v1/deployments", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}
