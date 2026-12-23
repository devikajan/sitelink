
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

export interface Project {
  id: string;
  project_code: string;
  name: string;
  description: string | null;
  project_type: string;
  location: string;
  status: string;
  start_date: string | null;
  expected_end_date: string | null;
  budget: number;
  progress_percentage: number;
  created_at: string;
  updated_at: string;
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `API request failed (${response.status}): ${errorText}`
    );
  }

  return response.json() as Promise<T>;
}

export async function getProjects(
  skip = 0,
  limit = 100
): Promise<Project[]> {
  return apiRequest<Project[]>(`/projects/?skip=${skip}&limit=${limit}`);
}

export async function createProject(
  projectData: Omit<Project, "id" | "created_at" | "updated_at">
): Promise<Project> {
  return apiRequest<Project>("/projects/", {
    method: "POST",
    body: JSON.stringify(projectData),
  });
}

export async function getProject(projectId: string): Promise<Project> {
  return apiRequest<Project>(`/projects/${projectId}`);
}

export async function updateProject(
  projectId: string,
  projectData: Partial<Omit<Project, "id" | "created_at" | "updated_at">>
): Promise<Project> {
  return apiRequest<Project>(`/projects/${projectId}`, {
    method: "PATCH",
    body: JSON.stringify(projectData),
  });
}


export async function deleteProject(projectId: string): Promise<void> {
  await apiRequest<void>(`/projects/${projectId}`, {
    method: "DELETE",
  });
}