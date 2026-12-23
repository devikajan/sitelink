
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  FolderKanban,
  MapPin,
  CalendarDays,
  Wallet,
  Activity,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  AlertTriangle,
} from "lucide-react";

import {
  getProject,
  deleteProject,
  type Project,
} from "@/lib/api";

function ProjectDetailsContent() {
  const params = useParams();
  const router = useRouter();

  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    async function loadProject() {
      try {
        setLoading(true);
        setError("");

        const data = await getProject(projectId);
        setProject(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load project details."
        );
      } finally {
        setLoading(false);
      }
    }

    if (projectId) {
      loadProject();
    }
  }, [projectId]);

  function formatStatus(status: string) {
    return status
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  function formatDate(date: string | null) {
    if (!date) return "Not specified";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  function formatBudget(budget: number) {
    return Number(budget).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function statusStyle(status: string) {
    switch (status.toLowerCase()) {
      case "active":
        return "bg-emerald-50 text-emerald-700";
      case "completed":
        return "bg-blue-50 text-blue-700";
      case "delayed":
        return "bg-orange-50 text-orange-700";
      case "cancelled":
        return "bg-red-50 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  }

  async function handleDeleteProject() {
    try {
      setDeleting(true);
      setDeleteError("");

      await deleteProject(projectId);

      router.push("/projects");
      router.refresh();
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Unable to delete project."
      );
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F6F8]">
        <div className="text-center">
          <RefreshCw
            size={28}
            className="mx-auto animate-spin text-[#C96A2B]"
          />
          <p className="mt-3 text-sm text-slate-500">
            Loading project details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F6F8] px-5">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <FolderKanban size={36} className="mx-auto text-slate-300" />

          <h1 className="mt-4 text-xl font-bold text-[#142B45]">
            Project not found
          </h1>

          <p className="mt-2 break-words text-sm text-slate-500">
            {error || "The requested project could not be found."}
          </p>

          <Link
            href="/projects"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#C96A2B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#AD5520]"
          >
            <ArrowLeft size={16} />
            Back to Projects
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F6F8] px-5 py-8 md:px-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/projects"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#C96A2B]"
        >
          <ArrowLeft size={16} />
          Back to Projects
        </Link>

        <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#C96A2B]">
                {project.project_code}
              </p>

              <h1 className="mt-2 text-2xl font-bold text-[#142B45] md:text-3xl">
                {project.name}
              </h1>

              <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                <MapPin size={16} />
                {project.location}
              </p>

              <span
                className={`mt-4 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(
                  project.status
                )}`}
              >
                {formatStatus(project.status)}
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => router.push(`/projects/${project.id}/edit`)}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#C96A2B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AD5520]"
              >
                <Pencil size={16} />
                Edit Project
              </button>

              <button
                onClick={() => {
                  setDeleteError("");
                  setShowDeleteConfirm(true);
                }}
                className="flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <Trash2 size={16} />
                Delete Project
              </button>
            </div>
          </div>
        </section>

        <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Project Budget</p>
              <Wallet size={20} className="text-[#C96A2B]" />
            </div>
            <p className="mt-4 text-2xl font-bold text-[#142B45]">
              {formatBudget(project.budget)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Project Progress</p>
              <Activity size={20} className="text-[#C96A2B]" />
            </div>
            <p className="mt-4 text-2xl font-bold text-[#142B45]">
              {project.progress_percentage}%
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Project Type</p>
              <FolderKanban size={20} className="text-[#C96A2B]" />
            </div>
            <p className="mt-4 text-2xl font-bold capitalize text-[#142B45]">
              {project.project_type}
            </p>
          </div>
        </section>

        <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#142B45]">
            Project Progress
          </h2>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-sm text-slate-500">
              Overall completion
            </span>
            <span className="text-sm font-bold text-[#142B45]">
              {project.progress_percentage}%
            </span>
          </div>

          <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#C96A2B]"
              style={{ width: `${project.progress_percentage}%` }}
            />
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-lg font-bold text-[#142B45]">
            Project Information
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Project Name
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-700">
                {project.name}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Project Code
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-700">
                {project.project_code}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Location
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-700">
                {project.location}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Project Type
              </p>
              <p className="mt-2 text-sm font-semibold capitalize text-slate-700">
                {project.project_type}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Start Date
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <CalendarDays size={15} className="text-slate-400" />
                {formatDate(project.start_date)}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Expected Completion
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <CalendarDays size={15} className="text-slate-400" />
                {formatDate(project.expected_end_date)}
              </p>
            </div>

            <div className="md:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Description
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                {project.description || "No description provided."}
              </p>
            </div>
          </div>
        </section>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-5 py-8">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <AlertTriangle size={24} />
              </div>

              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                aria-label="Close confirmation dialog"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <h2
              id="delete-dialog-title"
              className="mt-5 text-xl font-bold text-[#142B45]"
            >
              Delete Project?
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-700">
                {project.name}
              </span>
              ? This action cannot be undone.
            </p>

            {deleteError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {deleteError}
              </div>
            )}

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteProject}
                disabled={deleting}
                className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
                {deleting ? "Deleting..." : "Yes, Delete Project"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function ProjectDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F4F6F8]">
          <p className="text-sm text-slate-500">
            Loading project details...
          </p>
        </main>
      }
    >
      <ProjectDetailsContent />
    </Suspense>
  );
}
