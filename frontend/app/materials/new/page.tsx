
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  PackagePlus,
  Save,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import {
  createMaterial,
  type MaterialCreate,
} from "@/lib/api";

const initialForm: MaterialCreate = {
  material_code: "",
  name: "",
  category: "",
  description: "",
  unit: "",
  unit_cost: 0,
  reorder_level: 0,
  status: "active",
};

const categories = [
  "Building Materials",
  "Cement & Concrete",
  "Steel & Metal",
  "Electrical",
  "Plumbing",
  "Finishing Materials",
  "Tools & Equipment",
  "Safety Materials",
  "Other",
];

const units = [
  "Bags",
  "Kg",
  "Tonnes",
  "Pieces",
  "Litres",
  "Metres",
  "Square Metres",
  "Cubic Metres",
  "Boxes",
  "Rolls",
  "Sets",
];

export default function NewMaterialPage() {
  const router = useRouter();

  const [form, setForm] = useState<MaterialCreate>(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleChange(
    field: keyof MaterialCreate,
    value: string | number
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setError("");

    if (
      !form.material_code.trim() ||
      !form.name.trim() ||
      !form.category.trim() ||
      !form.unit.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (form.unit_cost < 0 || form.reorder_level < 0) {
      setError("Cost and reorder level cannot be negative.");
      return;
    }

    try {
      setSaving(true);

      const materialData: MaterialCreate = {
        ...form,
        material_code: form.material_code.trim(),
        name: form.name.trim(),
        category: form.category.trim(),
        description: form.description?.trim() || null,
        unit: form.unit.trim(),
        unit_cost: Number(form.unit_cost),
        reorder_level: Number(form.reorder_level),
      };

      await createMaterial(materialData);

      router.push("/materials");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create material."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#C96A2B] focus:ring-2 focus:ring-orange-100";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-700";

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-4xl space-y-6">

        {/* Navigation */}
        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#142B45] transition hover:border-[#C96A2B] hover:text-[#C96A2B]"
          >
            <ArrowLeft size={17} />
            Back to Overview
          </Link>

          <Link
            href="/materials"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-[#C96A2B] hover:text-[#C96A2B]"
          >
            Back to Materials
          </Link>
        </div>

        {/* Heading */}
        <div>
          <p className="text-sm font-medium text-[#C96A2B]">
            INVENTORY MANAGEMENT
          </p>

          <h1 className="mt-1 text-3xl font-bold text-[#142B45]">
            Add Material
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Register a new construction material in the SiteLink catalogue.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="flex items-center gap-3 border-b border-slate-100 p-5">
            <div className="rounded-lg bg-orange-50 p-2.5 text-[#C96A2B]">
              <PackagePlus size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-[#142B45]">
                Material Information
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Enter the material identification and pricing details.
              </p>
            </div>
          </div>

          <div className="space-y-7 p-5 md:p-7">

            {/* Basic Details */}
            <section>
              <h3 className="mb-4 text-sm font-semibold text-[#142B45]">
                Basic Details
              </h3>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Material Code *
                  </label>

                  <input
                    required
                    minLength={2}
                    maxLength={30}
                    value={form.material_code}
                    onChange={(e) =>
                      handleChange("material_code", e.target.value)
                    }
                    placeholder="MAT-001"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Material Name *
                  </label>

                  <input
                    required
                    minLength={2}
                    maxLength={150}
                    value={form.name}
                    onChange={(e) =>
                      handleChange("name", e.target.value)
                    }
                    placeholder="e.g. Portland Cement"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Category *
                  </label>

                  <select
                    required
                    value={form.category}
                    onChange={(e) =>
                      handleChange("category", e.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="">Select category</option>

                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Measurement Unit *
                  </label>

                  <select
                    required
                    value={form.unit}
                    onChange={(e) =>
                      handleChange("unit", e.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="">Select unit</option>

                    {units.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Description
                  </label>

                  <textarea
                    rows={3}
                    value={form.description ?? ""}
                    onChange={(e) =>
                      handleChange("description", e.target.value)
                    }
                    placeholder="Describe the material and its specifications..."
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-slate-100" />

            {/* Pricing and Stock Threshold */}
            <section>
              <h3 className="mb-4 text-sm font-semibold text-[#142B45]">
                Pricing & Reorder Settings
              </h3>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Unit Cost *
                  </label>

                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.unit_cost}
                    onChange={(e) =>
                      handleChange(
                        "unit_cost",
                        Number(e.target.value)
                      )
                    }
                    className={inputClass}
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    Enter the cost for one measurement unit.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>
                    Reorder Level *
                  </label>

                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.reorder_level}
                    onChange={(e) =>
                      handleChange(
                        "reorder_level",
                        Number(e.target.value)
                      )
                    }
                    className={inputClass}
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    Minimum stock threshold for future inventory alerts.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>
                    Status
                  </label>

                  <select
                    value={form.status}
                    onChange={(e) =>
                      handleChange("status", e.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 bg-slate-50 p-5 sm:flex-row">
            <Link
              href="/materials"
              className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-center text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C96A2B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#AD5520] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}

              {saving ? "Saving Material..." : "Save Material"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
