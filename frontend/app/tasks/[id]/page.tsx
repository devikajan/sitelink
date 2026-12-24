
"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  MapPin,
  User,
  FolderKanban,
  Pencil,
  Trash2,
  X,
  AlertCircle,
} from "lucide-react";

import {
  getTask,
  getProjects,
  getSites,
  deleteTask,
  type Task,
  type Project,
  type Site,
} from "@/lib/api";

function formatStatus(status: string) {
  return status.replace("_", " ").replace(/\b\w/g, (char) =>
    char.toUpperCase()
  );
}

function formatDate(date: string | null) {
  if (!date) return "Not set";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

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

function TaskDetailsContent() {
  const params = useParams();
  const router = useRouter();

  const taskId = params.id as string;

  const [task, setTask] = useState<Task | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [sites, setSites] = useState<Site[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [taskData, projectData, siteData] = await Promise.all([
        getTask(taskId),
        getProjects(0, 100),
        getSites(0, 100),
      ]);

      setTask(taskData);
      setProjects(projectData);
      setSites(siteData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load task details."
      );
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const project = projects.find(
    (item) => item.id === task?.project_id
  );

  const site = sites.find(
    (item) => item.id === task?.site_id
  );

  async function handleDelete() {
    if (!task) return;

    try {
      setDeleting(true);
      await deleteTask(task.id);
      router.push("/tasks");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete task."
      );
      setDeleting(false);
      setShowDeleteModal(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F4F6F8] p-8">
        <div className="mx-auto max-w-5xl rounded-xl bg-white p-12 text-center text-slate-500 shadow-sm">
          Loading task details...
        </div>
      </main>
    );
  }

  if (error && !task) {
    return (
      <main className="min-h-screen bg-[#F4F6F8] p-8">
        <div className="mx-auto max-w-5xl rounded-xl border border-red-200 bg-white p-8">
          <p className="text-sm text-red-600">{error}</p>
          <button
            onClick={loadData}
            className="mt-4 rounded-lg bg-[#C96A2B] px-4 py-2 text-sm font-semibold text-white"
          >
            Try Again
          </button>
          <Link
            href="/tasks"
            className="ml-3 text-sm text-slate-600 hover:underline"
          >
            Back to Tasks
          </Link>
        </div>
      </main>
    );
  }

  if (!task) return null;

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-5xl space-y-6">

        {/* Header */}
        <div>
          <Link
            href="/tasks"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#C96A2B]"
          >
            <ArrowLeft size={16} />
            Back to Tasks
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-[#C96A2B]">
                Task Details
              </p>
              <h1 className="mt-1 text-2xl font-bold text-[#142B45]">
                {task.title}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                View task information and schedule.
              </p>
            </div>

            <div className="flex gap-2">
              <Link
                href={`/tasks/${task.id}/edit`}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-[#C96A2B] hover:text-[#C96A2B]"
              >
                <Pencil size={16} />
                Edit
              </Link>

              <button
                onClick={() => setShowDeleteModal(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Status and Priority */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Current Status
              </p>
              <span
                className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-sm font-semibold ${statusStyles[task.status] || statusStyles.todo}`}
              >
                {formatStatus(task.status)}
              </span>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Priority
              </p>
              <span
                className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-sm font-semibold capitalize ${priorityStyles[task.priority] || priorityStyles.medium}`}
              >
                {task.priority}
              </span>
            </div>
          </div>
        </section>

        {/* Main Details */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          <section className="space-y-6 lg:col-span-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 flex items-center gap-2 font-semibold text-[#142B45]">
                <ClipboardList size={19} className="text-[#C96A2B]" />
                Task Information
              </h2>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Description
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                  {task.description || "No description provided."}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 font-semibold text-[#142B45]">
                Project & Site
              </h2>

              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-blue-50 p-2.5">
                    <FolderKanban size={19} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Project</p>
                    <p className="mt-1 font-medium text-[#142B45]">
                      {project?.name || "Project information unavailable"}
                    </p>
                    {project && (
                      <p className="mt-1 text-xs text-slate-500">
                        {project.project_code}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-orange-50 p-2.5">
                    <MapPin size={19} className="text-[#C96A2B]" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Construction Site</p>
                    <p className="mt-1 font-medium text-[#142B45]">
                      {site?.name || "No site assigned"}
                    </p>
                    {site && (
                      <p className="mt-1 text-xs text-slate-500">
                        {site.site_code} · {site.address}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Side Details */}
          <aside className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 font-semibold text-[#142B45]">
                Assignment
              </h2>

              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-violet-50 p-2.5">
                  <User size={19} className="text-violet-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Assigned To</p>
                  <p className="mt-1 text-sm font-semibold text-[#142B45]">
                    {task.assigned_to || "Unassigned"}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 font-semibold text-[#142B45]">
                Schedule
              </h2>

              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <CalendarDays size={18} className="mt-0.5 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-400">Start Date</p>
                    <p className="mt-1 text-sm font-medium text-[#142B45]">
                      {formatDate(task.start_date)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarDays size={18} className="mt-0.5 text-[#C96A2B]" />
                  <div>
                    <p className="text-xs text-slate-400">Due Date</p>
                    <p className="mt-1 text-sm font-medium text-[#142B45]">
                      {formatDate(task.due_date)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 font-semibold text-[#142B45]">
                Record Information
              </h2>

              <div className="space-y-3 text-xs text-slate-500">
                <div>
                  <p className="text-slate-400">Task ID</p>
                  <p className="mt-1 break-all font-mono">{task.id}</p>
                </div>
                <div>
                  <p className="text-slate-400">Created</p>
                  <p className="mt-1">
                    {new Date(task.created_at).toLocaleString("en-IN")}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Last Updated</p>
                  <p className="mt-1">
                    {new Date(task.updated_at).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Delete Confirmation */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#142B45]">
                Delete Task
              </h2>
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-4 flex items-start gap-3 rounded-lg bg-red-50 p-4">
              <AlertCircle size={19} className="shrink-0 text-red-600" />
              <p className="text-sm text-red-700">
                Are you sure you want to delete this task? This action cannot be undone.
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700"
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
export default function TaskDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F4F6F8] p-8">
          <div className="mx-auto max-w-5xl rounded-xl bg-white p-12 text-center text-slate-500">
            Loading task details...
          </div>
        </main>
      }
    >
      <TaskDetailsContent />
    </Suspense>
  );
}