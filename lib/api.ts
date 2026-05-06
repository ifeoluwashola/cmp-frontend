import axios, { AxiosRequestConfig } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export class APIError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export interface OrganizationSummary {
  id: string;
  name: string;
  tier: string;
  is_platform_owner: boolean;
  user_count: number;
  environment_count: number;
  created_at: string;
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Allow browser to send/receive HttpOnly cookies
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "69420",
  },
});

// Remove request interceptor that used localStorage
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    // If the error is 401 and we haven't tried to refresh yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        // Attempt to refresh the session
        await axios.post(`${API_BASE_URL}/refresh`, {}, { 
          withCredentials: true,
          headers: { "ngrok-skip-browser-warning": "69420" }
        });
        // If refresh succeeds, retry the original request
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed, user needs to log in again
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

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

export async function updateEnvironmentRole(envId: string, provisioningRoleArn: string) {
  return fetchApi(`/api/v1/environments/${envId}`, {
    method: "PATCH",
    body: JSON.stringify({ provisioning_role_arn: provisioningRoleArn }),
  });
}

export async function getInfrastructure(envId: string) {
  return fetchApi(`/api/v1/infrastructure?env_id=${envId}`, { method: "GET" });
}

export async function getCostSummary(envId: string) {
  return fetchApi(`/api/v1/costs/summary?env_id=${envId}`, { method: "GET" });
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

export async function getProfile() {
  return fetchApi("/api/v1/me", { method: "GET" });
}

export async function logoutApi() {
  return fetchApi("/logout", { method: "POST" });
}

export async function getGlobalOrganizations(): Promise<OrganizationSummary[]> {
  return fetchApi("/api/v1/admin/organizations", { method: "GET" });
}
