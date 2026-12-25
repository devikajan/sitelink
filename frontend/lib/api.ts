
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

// ---------------- PROJECT TYPES ----------------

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

// ---------------- SITE TYPES ----------------

export interface Site {
  id: string;
  project_id: string;
  site_code: string;
  name: string;
  address: string;
  site_manager: string | null;
  contact_number: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export type SiteCreate = Omit<Site, "id" | "created_at" | "updated_at">;

export type SiteUpdate = Partial<SiteCreate>;

// ---------------- API REQUEST HANDLER ----------------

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

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

// ---------------- PROJECT API ----------------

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
  return apiRequest<void>(`/projects/${projectId}`, {
    method: "DELETE",
  });
}

// ---------------- SITE API ----------------

export async function getSites(
  skip = 0,
  limit = 100
): Promise<Site[]> {
  return apiRequest<Site[]>(`/sites/?skip=${skip}&limit=${limit}`);
}

export async function getSite(siteId: string): Promise<Site> {
  return apiRequest<Site>(`/sites/${siteId}`);
}

export async function getSitesByProject(
  projectId: string
): Promise<Site[]> {
  return apiRequest<Site[]>(`/sites/project/${projectId}`);
}

export async function createSite(
  siteData: SiteCreate
): Promise<Site> {
  return apiRequest<Site>("/sites/", {
    method: "POST",
    body: JSON.stringify(siteData),
  });
}

export async function updateSite(
  siteId: string,
  siteData: SiteUpdate
): Promise<Site> {
  return apiRequest<Site>(`/sites/${siteId}`, {
    method: "PATCH",
    body: JSON.stringify(siteData),
  });
}

export async function deleteSite(siteId: string): Promise<void> {
  return apiRequest<void>(`/sites/${siteId}`, {
    method: "DELETE",
  });
}


// ---------------- TASK TYPES ----------------

export interface Task {
  id: string;
  project_id: string;
  site_id: string | null;
  title: string;
  description: string | null;
  assigned_to: string | null;
  priority: "low" | "medium" | "high" | "urgent";
  status: "todo" | "in_progress" | "completed" | "blocked";
  start_date: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export type TaskCreate = Omit<
  Task,
  "id" | "created_at" | "updated_at"
>;

export type TaskUpdate = Partial<TaskCreate>;


// ---------------- TASK API ----------------

export async function getTasks(
  skip = 0,
  limit = 100
): Promise<Task[]> {
  return apiRequest<Task[]>(`/tasks/?skip=${skip}&limit=${limit}`);
}

export async function getTask(taskId: string): Promise<Task> {
  return apiRequest<Task>(`/tasks/${taskId}`);
}

export async function getTasksByProject(
  projectId: string
): Promise<Task[]> {
  return apiRequest<Task[]>(`/tasks/project/${projectId}`);
}

export async function createTask(
  taskData: TaskCreate
): Promise<Task> {
  return apiRequest<Task>("/tasks/", {
    method: "POST",
    body: JSON.stringify(taskData),
  });
}

export async function updateTask(
  taskId: string,
  taskData: TaskUpdate
): Promise<Task> {
  return apiRequest<Task>(`/tasks/${taskId}`, {
    method: "PATCH",
    body: JSON.stringify(taskData),
  });
}

export async function deleteTask(taskId: string): Promise<void> {
  return apiRequest<void>(`/tasks/${taskId}`, {
    method: "DELETE",
  });
}


export interface Employee {
  id: string;
  employee_code: string;
  first_name: string;
  last_name: string | null;
  email: string | null;
  phone: string;
  job_title: string;
  department: string | null;
  employment_type: "permanent" | "contract" | "temporary";
  project_id: string | null;
  site_id: string | null;
  joining_date: string | null;
  status: "active" | "inactive" | "on_leave";
  address: string | null;
  created_at: string;
  updated_at: string;
}

export type EmployeeCreate = Omit<
  Employee,
  "id" | "created_at" | "updated_at"
>;

export type EmployeeUpdate = Partial<EmployeeCreate>;

export async function getEmployees(
  skip = 0,
  limit = 100
): Promise<Employee[]> {
  return apiRequest<Employee[]>(
    `/employees/?skip=${skip}&limit=${limit}`
  );
}

export async function getEmployee(
  employeeId: string
): Promise<Employee> {
  return apiRequest<Employee>(`/employees/${employeeId}`);
}

export async function getEmployeesByProject(
  projectId: string
): Promise<Employee[]> {
  return apiRequest<Employee[]>(
    `/employees/project/${projectId}`
  );
}

export async function createEmployee(
  employeeData: EmployeeCreate
): Promise<Employee> {
  return apiRequest<Employee>("/employees/", {
    method: "POST",
    body: JSON.stringify(employeeData),
  });
}

export async function updateEmployee(
  employeeId: string,
  employeeData: EmployeeUpdate
): Promise<Employee> {
  return apiRequest<Employee>(`/employees/${employeeId}`, {
    method: "PATCH",
    body: JSON.stringify(employeeData),
  });
}

export async function deleteEmployee(
  employeeId: string
): Promise<void> {
  return apiRequest<void>(`/employees/${employeeId}`, {
    method: "DELETE",
  });
}


export interface Material {
  id: string;
  material_code: string;
  name: string;
  category: string;
  description: string | null;
  unit: string;
  unit_cost: number;
  reorder_level: number;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
}

export type MaterialCreate = Omit<
  Material,
  "id" | "created_at" | "updated_at"
>;

export type MaterialUpdate = Partial<MaterialCreate>;


export async function getMaterials(
  skip = 0,
  limit = 100
): Promise<Material[]> {
  return apiRequest<Material[]>(
    `/materials/?skip=${skip}&limit=${limit}`
  );
}

export async function getMaterial(
  materialId: string
): Promise<Material> {
  return apiRequest<Material>(`/materials/${materialId}`);
}

export async function createMaterial(
  materialData: MaterialCreate
): Promise<Material> {
  return apiRequest<Material>("/materials/", {
    method: "POST",
    body: JSON.stringify(materialData),
  });
}

export async function updateMaterial(
  materialId: string,
  materialData: MaterialUpdate
): Promise<Material> {
  return apiRequest<Material>(`/materials/${materialId}`, {
    method: "PATCH",
    body: JSON.stringify(materialData),
  });
}

export async function deleteMaterial(
  materialId: string
): Promise<void> {
  return apiRequest<void>(`/materials/${materialId}`, {
    method: "DELETE",
  });
}



// ---------------- INVENTORY TYPES ----------------

export interface Inventory {
  id: string;
  material_id: string;
  site_id: string;
  quantity_on_hand: number;
  reserved_quantity: number;
  storage_location: string | null;
  created_at: string;
  updated_at: string;
}

export interface InventoryTransaction {
  id: string;
  inventory_id: string;
  transaction_type:
    | "stock_in"
    | "stock_out"
    | "transfer_in"
    | "transfer_out";
  quantity: number;
  reference_number: string | null;
  notes: string | null;
  transaction_date: string;
  created_at: string;
}

export interface StockInRequest {
  material_id: string;
  site_id: string;
  quantity: number;
  reference_number?: string;
  notes?: string;
}

export interface StockOutRequest {
  inventory_id: string;
  quantity: number;
  reference_number?: string;
  notes?: string;
}

export interface StockTransferRequest {
  source_inventory_id: string;
  destination_site_id: string;
  quantity: number;
  reference_number?: string;
  notes?: string;
}

export interface StockTransferResponse {
  source: Inventory;
  destination: Inventory;
}


// ---------------- INVENTORY API ----------------

export async function getInventory(): Promise<Inventory[]> {
  return apiRequest<Inventory[]>("/inventory/");
}

export async function getInventoryItem(
  inventoryId: string
): Promise<Inventory> {
  return apiRequest<Inventory>(`/inventory/${inventoryId}`);
}

export async function stockIn(
  data: StockInRequest
): Promise<Inventory> {
  return apiRequest<Inventory>("/inventory/stock-in", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function stockOut(
  data: StockOutRequest
): Promise<Inventory> {
  return apiRequest<Inventory>("/inventory/stock-out", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function transferStock(
  data: StockTransferRequest
): Promise<StockTransferResponse> {
  return apiRequest<StockTransferResponse>("/inventory/transfer", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getInventoryTransactions(
  inventoryId: string
): Promise<InventoryTransaction[]> {
  return apiRequest<InventoryTransaction[]>(
    `/inventory/${inventoryId}/transactions`
  );
}
