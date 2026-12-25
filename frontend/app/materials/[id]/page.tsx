
"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  Pencil,
  Trash2,
  RefreshCw,
  Tag,
  Boxes,
  IndianRupee,
  CalendarDays,
  FileText,
} from "lucide-react";

import { getMaterial, deleteMaterial, Material } from "@/lib/api";

function MaterialDetailsContent() {
const params = useParams();
  const router = useRouter();
  const materialId = params.id as string;

  const [material, setMaterial] = useState<Material | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function fetchMaterial() {
    try {
      setLoading(true);
      setError("");

      const data = await getMaterial(materialId);
      setMaterial(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load material details."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (materialId) {
      fetchMaterial();
    }
  }, [materialId]);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this material? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      await deleteMaterial(materialId);
      router.push("/materials");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete material."
      );
      setDeleting(false);
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  function formatCurrency(value: number) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(value);
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-500">
          <RefreshCw className="animate-spin" size={20} />
          Loading material details...
        </div>
      </main>
    );
  }

  if (error || !material) {
    return (
      <main className="min-h-screen p-6 md:p-10">
        <div className="max-w-5xl mx-auto">
          <Link
            href="/materials"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-orange"
          >
            <ArrowLeft size={17} />
            Back to Materials
          </Link>

          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-6">
            <h2 className="font-semibold text-red-700">
              Unable to load material
            </h2>
            <p className="mt-2 text-sm text-red-600">
              {error || "The requested material could not be found."}
            </p>
            <button
              onClick={fetchMaterial}
              className="mt-4 rounded-lg bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-light"
            >
              Try Again
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-6xl">

        {/* Navigation */}
        <Link
          href="/materials"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#C96A2B]"
        >
          <ArrowLeft size={17} />
          Back to Materials
        </Link>

        {/* Header */}
        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[#C96A2B]">
              MATERIAL DETAILS
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#142B45] md:text-3xl">
              {material.name}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Material Code: {material.material_code}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/materials/${material.id}/edit`}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#142B45] hover:bg-slate-50"
            >
              <Pencil size={16} />
              Edit Material
            </Link>

            <button
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              <Trash2 size={16} />
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>

        {/* Status */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-orange-50 text-[#C96A2B]">
                <Package size={28} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#142B45]">
                  {material.name}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {material.category}
                </p>
              </div>
            </div>

            <span
              className={`w-fit rounded-full px-4 py-1.5 text-sm font-semibold ${
                material.status === "active"
                  ? "bg-green-100 text-green-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {material.status === "active" ? "Active" : "Inactive"}
            </span>
          </div>
        </div>

        {/* Information Cards */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

          <InfoCard
            icon={<Tag size={20} />}
            label="Material Code"
            value={material.material_code}
          />

          <InfoCard
            icon={<Boxes size={20} />}
            label="Category"
            value={material.category}
          />

          <InfoCard
            icon={<Package size={20} />}
            label="Measurement Unit"
            value={material.unit}
          />

          <InfoCard
            icon={<IndianRupee size={20} />}
            label="Unit Cost"
            value={formatCurrency(Number(material.unit_cost))}
          />

          <InfoCard
            icon={<Boxes size={20} />}
            label="Reorder Level"
            value={`${Number(material.reorder_level).toLocaleString("en-IN")} ${material.unit}`}
          />

          <InfoCard
            icon={<CalendarDays size={20} />}
            label="Created On"
            value={formatDate(material.created_at)}
          />
        </div>

        {/* Description */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <FileText size={19} className="text-[#C96A2B]" />
            <h2 className="font-bold text-[#142B45]">
              Material Description
            </h2>
          </div>

          <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600">
            {material.description || "No description has been provided."}
          </p>
        </div>

        {/* Footer Information */}
        <p className="mt-5 text-xs text-slate-400">
          Last updated: {formatDate(material.updated_at)}
        </p>

      </div>
    </main>
  );
}

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#C96A2B]">
        {icon}
      </div>

      <p className="mt-4 text-sm text-slate-500">{label}</p>
      <p className="mt-1 break-words text-base font-bold text-[#142B45]">
        {value}
      </p>
    </div>
  );
}
export default function MaterialDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center">
          Loading material details...
        </main>
      }
    >
      <MaterialDetailsContent />
    </Suspense>
  );
}
