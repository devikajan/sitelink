
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FolderKanban,
  Plus,
  RefreshCw,
  Search,
  MapPin,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { getProjects, type Project } from "@/lib/api";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [projectsPerPage, setProjectsPerPage] = useState(5);

  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getProjects();
      setProjects(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load projects."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const term = search.toLowerCase();

      const matchesSearch =
        project.name.toLowerCase().includes(term) ||
        project.project_code.toLowerCase().includes(term) ||
        project.location.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "all" ||
        project.status.toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  const totalPages = Math.ceil(
    filteredProjects.length / projectsPerPage
  );

  const startIndex = (currentPage - 1) * projectsPerPage;

  const paginatedProjects = filteredProjects.slice(
    startIndex,
    startIndex + projectsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, projectsPerPage]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  function formatStatus(status: string) {
    return status
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  function formatDate(date: string | null) {
    if (!date) return "Not specified";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function statusStyle(status: string) {
    switch (status.toLowerCase()) {
      case "active":
      case "on_track":
        return "bg-emerald-50 text-emerald-700";
      case "completed":
        return "bg-blue-50 text-blue-700";
      case "delayed":
      case "at_risk":
        return "bg-orange-50 text-orange-700";
      case "cancelled":
        return "bg-red-50 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  }

  return (
    <main className="min-h-screen bg-[#F4F6F8] px-5 py-8 md:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="mb-5 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#C96A2B]"
          >
            <ArrowLeft size={16} />
            Back to Overview
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-[#C96A2B]">
                CONSTRUCTION OPERATIONS
              </p>

              <h1 className="mt-2 text-3xl font-bold text-[#142B45]">
                Projects
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Manage and monitor all your construction projects.
              </p>
            </div>

            <Link
              href="/projects/new"
              className="flex items-center justify-center gap-2 rounded-lg bg-[#C96A2B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AD5520]"
            >
              <Plus size={17} />
              New Project
            </Link>
          </div>
        </div>

        {/* Summary */}
        <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total Projects</p>
            <p className="mt-3 text-3xl font-bold text-[#142B45]">
              {loading ? "..." : projects.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Active Projects</p>
            <p className="mt-3 text-3xl font-bold text-emerald-700">
              {loading
                ? "..."
                : projects.filter((p) => p.status.toLowerCase() === "active")
                    .length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Completed Projects</p>
            <p className="mt-3 text-3xl font-bold text-blue-700">
              {loading
                ? "..."
                : projects.filter(
                    (p) => p.status.toLowerCase() === "completed"
                  ).length}
            </p>
          </div>
        </section>

        {/* Project table */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#142B45]">
                All Projects
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Project information retrieved from your database.
              </p>
            </div>

            <button
              onClick={loadProjects}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* Search and filter */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by project name, code or location..."
                className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#C96A2B]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-[#C96A2B]"
            >
              <option value="all">All statuses</option>
              <option value="planning">Planning</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="delayed">Delayed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="text-sm font-semibold text-red-700">
                Unable to load projects
              </p>
              <p className="mt-1 break-words text-xs text-red-600">
                {error}
              </p>
              <button
                onClick={loadProjects}
                className="mt-3 text-sm font-semibold text-red-700 underline"
              >
                Try again
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-4">Project</th>
                  <th className="pb-4">Type</th>
                  <th className="pb-4">Timeline</th>
                  <th className="pb-4">Budget</th>
                  <th className="pb-4">Progress</th>
                  <th className="pb-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {!loading &&
                  !error &&
                  paginatedProjects.map((project) => (
                    <tr
                      key={project.id}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70"
                    >
                      <td className="py-5">
                        <Link
                          href={`/projects/${project.id}`}
                          className="text-sm font-semibold text-[#142B45] hover:text-[#C96A2B] hover:underline"
                        >
                          {project.name}
                        </Link>
                        <p className="mt-1 text-xs text-slate-400">
                          {project.project_code}
                        </p>
                        <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                          <MapPin size={12} />
                          {project.location}
                        </p>
                      </td>

                      <td className="py-5 text-sm text-slate-600">
                        {formatStatus(project.project_type)}
                      </td>

                      <td className="py-5 text-xs text-slate-500">
                        <div className="flex items-center gap-1">
                          <CalendarDays size={13} />
                          {formatDate(project.start_date)}
                        </div>
                        <p className="mt-2">
                          Until {formatDate(project.expected_end_date)}
                        </p>
                      </td>

                      <td className="py-5 text-sm font-medium text-slate-700">
                        {Number(project.budget).toLocaleString("en-IN", {
                          maximumFractionDigits: 2,
                        })}
                      </td>

                      <td className="py-5">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-[#C96A2B]"
                              style={{
                                width: `${project.progress_percentage}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-600">
                            {project.progress_percentage}%
                          </span>
                        </div>
                      </td>

                      <td className="py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(
                            project.status
                          )}`}
                        >
                          {formatStatus(project.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>

            {loading && (
              <div className="py-12 text-center text-sm text-slate-500">
                <RefreshCw
                  size={24}
                  className="mx-auto mb-3 animate-spin text-[#C96A2B]"
                />
                Loading projects...
              </div>
            )}

            {!loading && !error && filteredProjects.length === 0 && (
              <div className="py-14 text-center">
                <FolderKanban
                  size={34}
                  className="mx-auto text-slate-300"
                />
                <p className="mt-3 text-sm font-semibold text-slate-600">
                  {projects.length === 0
                    ? "No projects created yet"
                    : "No matching projects found"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {projects.length === 0
                    ? "Create your first project to get started."
                    : "Try changing your search or status filter."}
                </p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {!loading && !error && filteredProjects.length > 0 && (
            <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-xs text-slate-500">
                  Showing {startIndex + 1}–
                  {Math.min(
                    startIndex + projectsPerPage,
                    filteredProjects.length
                  )}{" "}
                  of {filteredProjects.length} projects
                </p>

                <select
                  value={projectsPerPage}
                  onChange={(e) => setProjectsPerPage(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-[#C96A2B]"
                  aria-label="Projects per page"
                >
                  <option value={5}>5 per page</option>
                  <option value={10}>10 per page</option>
                  <option value={20}>20 per page</option>
                </select>
              </div>

              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <button
                  onClick={() => setCurrentPage((page) => page - 1)}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <div className="flex items-center gap-1">
                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  ).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      aria-current={
                        currentPage === page ? "page" : undefined
                      }
                      className={`h-9 min-w-9 rounded-lg px-3 text-xs font-semibold transition ${
                        currentPage === page
                          ? "bg-[#142B45] text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setCurrentPage((page) => page + 1)}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
