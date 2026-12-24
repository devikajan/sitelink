
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  MapPin,
  Building2,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { getSites, deleteSite, type Site } from "@/lib/api";

export default function SitesPage() {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [projectsPerPage, setProjectsPerPage] = useState(5);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function loadSites() {
    try {
      setLoading(true);
      setError("");
      const data = await getSites();
      setSites(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load sites."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSites();
  }, []);

  const filteredSites = useMemo(() => {
    return sites.filter((site) => {
      const matchesSearch =
        site.name.toLowerCase().includes(search.toLowerCase()) ||
        site.site_code.toLowerCase().includes(search.toLowerCase()) ||
        site.address.toLowerCase().includes(search.toLowerCase()) ||
        (site.site_manager || "").toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || site.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [sites, search, statusFilter]);

  const totalPages = Math.ceil(filteredSites.length / projectsPerPage);

  const paginatedSites = filteredSites.slice(
    (currentPage - 1) * projectsPerPage,
    currentPage * projectsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, projectsPerPage]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  async function handleDelete(site: Site) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${site.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(site.id);
      await deleteSite(site.id);
      setSites((previous) =>
        previous.filter((item) => item.id !== site.id)
      );
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Unable to delete site."
      );
    } finally {
      setDeletingId(null);
    }
  }

  const activeSites = sites.filter((site) => site.status === "active").length;
  const inactiveSites = sites.filter((site) => site.status === "inactive").length;
  const completedSites = sites.filter((site) => site.status === "completed").length;

  function statusStyle(status: string) {
    switch (status) {
      case "active":
        return "bg-green-50 text-green-700";
      case "inactive":
        return "bg-slate-100 text-slate-600";
      case "completed":
        return "bg-blue-50 text-blue-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  }

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm text-slate-500">
              Construction Management / Sites
            </p>
            <h1 className="text-2xl font-bold text-[#142B45]">
              Sites
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage construction sites across your projects.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={loadSites}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <Link
              href="/sites/new"
              className="flex items-center gap-2 rounded-lg bg-[#C96A2B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#AD5520]"
            >
              <Plus size={17} />
              Add Site
            </Link>
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <SummaryCard
            title="Total Sites"
            value={sites.length}
            icon={<MapPin size={20} />}
            color="navy"
          />

          <SummaryCard
            title="Active Sites"
            value={activeSites}
            icon={<CheckCircle2 size={20} />}
            color="green"
          />

          <SummaryCard
            title="Inactive Sites"
            value={inactiveSites}
            icon={<Clock size={20} />}
            color="orange"
          />

          <SummaryCard
            title="Completed Sites"
            value={completedSites}
            icon={<Building2 size={20} />}
            color="blue"
          />
        </div>

        {/* MAIN CARD */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center">
            <div>
              <h2 className="font-semibold text-[#142B45]">
                All Sites
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                View and manage your registered construction sites.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search sites..."
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#C96A2B] sm:w-64"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#C96A2B]"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-20">
              <LoaderCircle className="mb-3 animate-spin text-[#C96A2B]" size={30} />
              <p className="text-sm text-slate-500">Loading sites...</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="p-12 text-center">
              <AlertCircle className="mx-auto mb-3 text-red-500" size={32} />
              <p className="mb-3 text-sm text-red-600">{error}</p>
              <button
                onClick={loadSites}
                className="rounded-lg bg-[#142B45] px-4 py-2 text-sm text-white"
              >
                Try Again
              </button>
            </div>
          )}

          {/* EMPTY */}
          {!loading && !error && filteredSites.length === 0 && (
            <div className="px-6 py-16 text-center">
              <MapPin className="mx-auto mb-4 text-slate-300" size={42} />
              <h3 className="font-semibold text-[#142B45]">
                {sites.length === 0 ? "No sites created yet" : "No matching sites"}
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {sites.length === 0
                  ? "Create your first construction site to get started."
                  : "Try changing your search or status filter."}
              </p>

              {sites.length === 0 && (
                <Link
                  href="/sites/new"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#C96A2B] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <Plus size={16} />
                  Create First Site
                </Link>
              )}
            </div>
          )}

          {/* TABLE */}
          {!loading && !error && filteredSites.length > 0 && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Site</th>
                      <th className="px-5 py-4">Site Manager</th>
                      <th className="px-5 py-4">Address</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {paginatedSites.map((site) => (
                      <tr key={site.id} className="hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#142B45]">
                            {site.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {site.site_code}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          <div className="flex items-center gap-2">
                            <Users size={15} className="text-slate-400" />
                            {site.site_manager || "Not assigned"}
                          </div>
                        </td>

                        <td className="max-w-xs px-5 py-4 text-sm text-slate-600">
                          <div className="flex items-center gap-2">
                            <MapPin size={15} className="shrink-0 text-slate-400" />
                            <span className="truncate">{site.address}</span>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(site.status)}`}>
                            {site.status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <Link
                              href={`/sites/${site.id}`}
                              title="View site"
                              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-[#142B45]"
                            >
                              <Eye size={17} />
                            </Link>

                            <Link
                              href={`/sites/${site.id}/edit`}
                              title="Edit site"
                              className="rounded-lg p-2 text-slate-500 hover:bg-orange-50 hover:text-[#C96A2B]"
                            >
                              <Pencil size={17} />
                            </Link>

                            <button
                              onClick={() => handleDelete(site)}
                              disabled={deletingId === site.id}
                              title="Delete site"
                              className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                            >
                              {deletingId === site.id ? (
                                <LoaderCircle size={17} className="animate-spin" />
                              ) : (
                                <Trash2 size={17} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION */}
              <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <span>Rows per page:</span>
                  <select
                    value={projectsPerPage}
                    onChange={(e) => setProjectsPerPage(Number(e.target.value))}
                    className="rounded-md border border-slate-200 bg-white px-2 py-1.5"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                  </select>
                  <span>
                    Showing {Math.min((currentPage - 1) * projectsPerPage + 1, filteredSites.length)}–
                    {Math.min(currentPage * projectsPerPage, filteredSites.length)} of {filteredSites.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="rounded-lg border border-slate-200 p-2 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <span className="px-2 text-sm text-slate-600">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-slate-200 p-2 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

function SummaryCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: "navy" | "green" | "orange" | "blue";
}) {
  const styles = {
    navy: "bg-blue-50 text-[#142B45]",
    green: "bg-green-50 text-green-700",
    orange: "bg-orange-50 text-[#C96A2B]",
    blue: "bg-sky-50 text-sky-700",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <div className={`rounded-lg p-2.5 ${styles[color]}`}>
          {icon}
        </div>
      </div>
      <p className="mt-4 text-2xl font-bold text-[#142B45]">{value}</p>
    </div>
  );
}
