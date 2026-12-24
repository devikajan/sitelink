
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  PackagePlus,
  Search,
  RefreshCw,
  Eye,
  Pencil,
  Trash2,
  Boxes,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import {
  getMaterials,
  deleteMaterial,
  type Material,
} from "@/lib/api";

export default function MaterialsPage() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedMaterial, setSelectedMaterial] =
    useState<Material | null>(null);

  const [deleting, setDeleting] = useState(false);

  async function loadMaterials() {
    try {
      setLoading(true);
      setError("");

      const data = await getMaterials(0, 500);
      setMaterials(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load materials."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMaterials();
  }, []);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(materials.map((material) => material.category))
      ).sort(),
    [materials]
  );

  const filteredMaterials = useMemo(() => {
    return materials.filter((material) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        material.name.toLowerCase().includes(searchText) ||
        material.material_code.toLowerCase().includes(searchText) ||
        material.category.toLowerCase().includes(searchText);

      const matchesCategory =
        categoryFilter === "all" ||
        material.category === categoryFilter;

      const matchesStatus =
        statusFilter === "all" ||
        material.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [materials, search, categoryFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredMaterials.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedMaterials = filteredMaterials.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const activeCount = materials.filter(
    (material) => material.status === "active"
  ).length;

  const inactiveCount = materials.filter(
    (material) => material.status === "inactive"
  ).length;

  const totalValue = materials.reduce(
    (sum, material) =>
      sum + Number(material.unit_cost || 0),
    0
  );

  async function handleDelete() {
    if (!selectedMaterial || deleting) return;

    try {
      setDeleting(true);

      await deleteMaterial(selectedMaterial.id);

      setMaterials((previous) =>
        previous.filter(
          (material) => material.id !== selectedMaterial.id
        )
      );

      setSelectedMaterial(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete material."
      );
      setSelectedMaterial(null);
    } finally {
      setDeleting(false);
    }
  }

  const inputClass =
    "rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-[#C96A2B]";

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Navigation */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#C96A2B]"
        >
          <ArrowLeft size={17} />
          Back to Overview
        </Link>

        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[#C96A2B]">
              INVENTORY MANAGEMENT
            </p>

            <h1 className="mt-1 text-3xl font-bold text-[#142B45]">
              Materials
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage construction materials and their catalogue details.
            </p>
          </div>

          <Link
            href="/materials/new"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C96A2B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AD5520]"
          >
            <PackagePlus size={18} />
            Add Material
          </Link>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <SummaryCard
            title="Total Materials"
            value={materials.length}
            icon={<Package size={21} />}
            description="Registered materials"
          />

          <SummaryCard
            title="Active Materials"
            value={activeCount}
            icon={<CheckCircle2 size={21} />}
            description="Currently available in catalogue"
          />

          <SummaryCard
            title="Inactive Materials"
            value={inactiveCount}
            icon={<XCircle size={21} />}
            description="Inactive catalogue entries"
          />

          <SummaryCard
            title="Combined Unit Cost"
            value={totalValue.toLocaleString("en-IN", {
              maximumFractionDigits: 2,
            })}
            icon={<Boxes size={21} />}
            description="Sum of listed unit costs"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Directory */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center">
            <div>
              <h2 className="font-semibold text-[#142B45]">
                Materials Directory
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                {filteredMaterials.length} materials found
              </p>
            </div>

            <button
              type="button"
              onClick={loadMaterials}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 gap-3 border-b border-slate-100 bg-slate-50/70 p-5 md:grid-cols-3">

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search materials..."
                className={`${inputClass} w-full pl-10`}
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className={inputClass}
            >
              <option value="all">All Categories</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className={inputClass}
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Material</th>
                  <th className="px-5 py-4 font-semibold">Category</th>
                  <th className="px-5 py-4 font-semibold">Unit</th>
                  <th className="px-5 py-4 font-semibold">Unit Cost</th>
                  <th className="px-5 py-4 font-semibold">Reorder Level</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-16 text-center">
                      <LoaderCircle
                        size={24}
                        className="mx-auto animate-spin text-[#C96A2B]"
                      />
                      <p className="mt-3 text-sm text-slate-400">
                        Loading materials...
                      </p>
                    </td>
                  </tr>
                ) : paginatedMaterials.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-16 text-center">
                      <Package
                        size={34}
                        className="mx-auto text-slate-300"
                      />

                      <p className="mt-3 font-medium text-slate-600">
                        No materials found
                      </p>

                      <p className="mt-1 text-sm text-slate-400">
                        Add a material or adjust your search filters.
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedMaterials.map((material) => (
                    <tr
                      key={material.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-orange-50 p-2.5 text-[#C96A2B]">
                            <Package size={18} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-[#142B45]">
                              {material.name}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              {material.material_code}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {material.category}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {material.unit}
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-slate-700">
                        {Number(material.unit_cost).toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {material.reorder_level} {material.unit}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            material.status === "active"
                              ? "bg-green-50 text-green-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {material.status === "active"
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/materials/${material.id}`}
                            title="View material"
                            className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Eye size={17} />
                          </Link>

                          <Link
                            href={`/materials/${material.id}/edit`}
                            title="Edit material"
                            className="rounded-lg p-2 text-slate-500 hover:bg-orange-50 hover:text-[#C96A2B]"
                          >
                            <Pencil size={17} />
                          </Link>

                          <button
                            type="button"
                            title="Delete material"
                            onClick={() => setSelectedMaterial(material)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && filteredMaterials.length > 0 && (
            <div className="flex flex-col justify-between gap-4 border-t border-slate-100 p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <span>Rows per page:</span>

                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1.5"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <p className="text-xs text-slate-500">
                  Page {currentPage} of {totalPages}
                </p>

                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Delete Confirmation */}
      {selectedMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={21} />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-[#142B45]">
              Delete Material?
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Are you sure you want to delete{" "}
              <strong>{selectedMaterial.name}</strong>? This action
              cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setSelectedMaterial(null)}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete Material"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function SummaryCard({
  title,
  value,
  icon,
  description,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="rounded-lg bg-orange-50 p-2.5 text-[#C96A2B]">
          {icon}
        </div>
      </div>

      <p className="mt-4 text-2xl font-bold text-[#142B45]">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>
  );
}
