
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  RefreshCw,
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  Trash2,
  Pencil,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import {
  getTasks,
  getProjects,
  deleteTask,
  type Task,
  type Project,
} from "@/lib/api";

const statusStyles: Record<string, string> = {
  todo: "bg-slate-100 text-slate-700",
  in_progress: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  blocked: "bg-red-100 text-red-700",
};

const priorityStyles: Record<string, string> = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-orange-100 text-orange-700",
  urgent: "bg-red-100 text-red-700",
};

function formatStatus(status: string) {
  return status.replace("_", " ").replace(/\b\w/g, (char) =>
    char.toUpperCase()
  );
}

function formatDate(date: string | null) {
  if (!date) return "Not set";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [taskData, projectData] = await Promise.all([
        getTasks(0, 100),
        getProjects(0, 100),
      ]);

      setTasks(taskData);
      setProjects(projectData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load tasks."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const projectNames = useMemo(() => {
    return new Map(projects.map((project) => [project.id, project.name]));
  }, [projects]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        task.title.toLowerCase().includes(searchText) ||
        (task.assigned_to ?? "").toLowerCase().includes(searchText) ||
        (task.description ?? "").toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" || task.priority === priorityFilter;

      const matchesProject =
        projectFilter === "all" || task.project_id === projectFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesProject
      );
    });
  }, [tasks, search, statusFilter, priorityFilter, projectFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTasks.length / pageSize)
  );

  const paginatedTasks = filteredTasks.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const todoCount = tasks.filter((task) => task.status === "todo").length;
  const inProgressCount = tasks.filter(
    (task) => task.status === "in_progress"
  ).length;
  const completedCount = tasks.filter(
    (task) => task.status === "completed"
  ).length;
  const blockedCount = tasks.filter(
    (task) => task.status === "blocked"
  ).length;

  const stats = [
    {
      label: "Total Tasks",
      value: tasks.length,
      icon: ClipboardList,
      iconColor: "text-blue-600",
      iconBg: "bg-blue-50",
    },
    {
      label: "To Do",
      value: todoCount,
      icon: Clock,
      iconColor: "text-slate-600",
      iconBg: "bg-slate-100",
    },
    {
      label: "In Progress",
      value: inProgressCount,
      icon: AlertCircle,
      iconColor: "text-orange-600",
      iconBg: "bg-orange-50",
    },
    {
      label: "Completed",
      value: completedCount,
      icon: CheckCircle2,
      iconColor: "text-green-600",
      iconBg: "bg-green-50",
    },
  ];

  async function handleDelete() {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      await deleteTask(deleteTarget.id);

      setTasks((previous) =>
        previous.filter((task) => task.id !== deleteTarget.id)
      );

      setDeleteTarget(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete task."
      );
    } finally {
      setDeleting(false);
    }
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setProjectFilter("all");
    setCurrentPage(1);
  }

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[#C96A2B]">
              Project Operations
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#142B45]">
              Tasks & Schedule
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage assignments, priorities and construction deadlines.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={loadData}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>

            <Link
              href="/tasks/new"
              className="flex items-center gap-2 rounded-lg bg-[#C96A2B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#AD5520]"
            >
              <Plus size={17} />
              Add Task
            </Link>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{error}</p>
            <button onClick={() => setError(null)}>
              <X size={17} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{stat.label}</p>
                    <p className="mt-2 text-3xl font-bold text-[#142B45]">
                      {loading ? "..." : String(stat.value).padStart(2, "0")}
                    </p>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.iconBg}`}>
                    <Icon size={22} className={stat.iconColor} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Blocked task notice */}
        {blockedCount > 0 && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
            <AlertCircle className="shrink-0 text-red-600" size={20} />
            <p className="text-sm text-red-700">
              <strong>{blockedCount} blocked task(s).</strong>{" "}
              Review these tasks to identify and resolve project obstacles.
            </p>
          </div>
        )}

        {/* Filters */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <h2 className="font-semibold text-[#142B45]">All Tasks</h2>
            <button
              onClick={resetFilters}
              className="text-sm font-medium text-[#C96A2B] hover:underline"
            >
              Clear filters
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search tasks or assignees..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#C96A2B]"
              />
            </div>

            <select
              value={projectFilter}
              onChange={(event) => {
                setProjectFilter(event.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#C96A2B]"
            >
              <option value="all">All Projects</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#C96A2B]"
            >
              <option value="all">All Statuses</option>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="blocked">Blocked</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(event) => {
                setPriorityFilter(event.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#C96A2B]"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </section>

        {/* Task Table */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-[#142B45]">
                Task Directory
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {filteredTasks.length} task(s) found
              </p>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading tasks...
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <ClipboardList
                size={38}
                className="mx-auto text-slate-300"
              />
              <h3 className="mt-4 font-semibold text-[#142B45]">
                No tasks found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Create a task or adjust your search and filters.
              </p>
              <Link
                href="/tasks/new"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#C96A2B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#AD5520]"
              >
                <Plus size={16} />
                Add your first task
              </Link>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Task</th>
                      <th className="px-5 py-4 font-semibold">Project</th>
                      <th className="px-5 py-4 font-semibold">Assignee</th>
                      <th className="px-5 py-4 font-semibold">Due Date</th>
                      <th className="px-5 py-4 font-semibold">Priority</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {paginatedTasks.map((task) => (
                      <tr
                        key={task.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <Link
  href={`/tasks/${task.id}`}
  className="font-semibold text-[#142B45] hover:text-[#C96A2B]"
>
  {task.title}
</Link>
                          <p className="mt-1 max-w-[230px] truncate text-xs text-slate-500">
                            {task.description || "No description"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {projectNames.get(task.project_id) || "Unknown project"}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {task.assigned_to || "Unassigned"}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <CalendarDays size={15} className="text-slate-400" />
                            {formatDate(task.due_date)}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${priorityStyles[task.priority] || priorityStyles.medium}`}
                          >
                            {task.priority}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[task.status] || statusStyles.todo}`}
                          >
                            {formatStatus(task.status)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <Link
                              href={`/tasks/${task.id}/edit`}
                              title="Edit task"
                              className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-[#C96A2B] hover:text-[#C96A2B]"
                            >
                              <Pencil size={15} />
                            </Link>

                            <button
                              onClick={() => setDeleteTarget(task)}
                              title="Delete task"
                              className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-red-300 hover:text-red-600"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <span>Rows per page</span>
                  <select
                    value={pageSize}
                    onChange={(event) => {
                      setPageSize(Number(event.target.value));
                      setCurrentPage(1);
                    }}
                    className="rounded-md border border-slate-200 bg-white px-2 py-1.5"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-500">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    onClick={() =>
                      setCurrentPage((page) => Math.max(1, page - 1))
                    }
                    disabled={currentPage === 1}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <button
                    onClick={() =>
                      setCurrentPage((page) =>
                        Math.min(totalPages, page + 1)
                      )
                    }
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#142B45]">
                Delete Task
              </h2>
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <p className="mt-4 text-sm leading-6 text-slate-600">
              Are you sure you want to delete{" "}
              <strong>{deleteTarget.title}</strong>? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete Task"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
