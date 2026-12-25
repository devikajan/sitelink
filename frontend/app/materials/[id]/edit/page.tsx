
"use client";

import {
  Suspense,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  RefreshCw,
  Package,
} from "lucide-react";

import {
  getMaterial,
  updateMaterial,
  Material,
  MaterialUpdate,
} from "@/lib/api";

const categories = [
  "Cement & Concrete",
  "Steel & Metal",
  "Bricks & Blocks",
  "Sand & Aggregates",
  "Electrical",
  "Plumbing",
  "Paint & Finishing",
  "Wood & Timber",
  "Other",
];

const units = [
  "Bags",
  "Kg",
  "Tonnes",
  "Pieces",
  "Boxes",
  "Litres",
  "Cubic Metres",
  "Square Metres",
  "Metres",
];

function EditMaterialContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const materialId = params.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [material, setMaterial] = useState<Material | null>(null);

  const [form, setForm] = useState({
    material_code: "",
    name: "",
    category: "",
    description: "",
    unit: "",
    unit_cost: "",
    reorder_level: "",
    status: "active",
  });

  useEffect(() => {
    async function fetchMaterial() {
      try {
        setLoading(true);
        setError("");

        const data = await getMaterial(materialId);
        setMaterial(data);

        setForm({
          material_code: data.material_code,
          name: data.name,
          category: data.category,
          description: data.description || "",
          unit: data.unit,
          unit_cost: String(data.unit_cost),
          reorder_level: String(data.reorder_level),
          status: data.status,
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load material."
        );
      } finally {
        setLoading(false);
      }
    }

    if (materialId) {
      fetchMaterial();
    }
  }, [materialId]);

  function handleChange(
    e: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (
      !form.material_code.trim() ||
      !form.name.trim() ||
      !form.category ||
      !form.unit
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const unitCost = Number(form.unit_cost);
    const reorderLevel = Number(form.reorder_level);

    if (
      !Number.isFinite(unitCost) ||
      !Number.isFinite(reorderLevel) ||
      unitCost < 0 ||
      reorderLevel < 0
    ) {
      setError(
        "Unit cost and reorder level must be valid non-negative numbers."
      );
      return;
    }

    const materialData: MaterialUpdate = {
      material_code: form.material_code.trim(),
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim() || null,
      unit: form.unit,
      unit_cost: unitCost,
      reorder_level: reorderLevel,
      status: form.status as "active" | "inactive",
    };

    try {
      setSaving(true);

      await updateMaterial(materialId, materialData);

      router.push(`/materials/${materialId}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update material. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-500">
          <RefreshCw size={20} className="animate-spin" />
          Loading material...
        </div>
      </main>
    );
  }

  if (!material) {
    return (
      <main className="min-h-screen bg-[#F4F6F8] p-6">
        <div className="mx-auto max-w-3xl rounded-xl border border-red-200 bg-white p-6">
          <h2 className="font-bold text-red-700">
            Material not found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error || "The requested material could not be loaded."}
          </p>

          <Link
            href="/materials"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#C96A2B]"
          >
            <ArrowLeft size={16} />
            Back to Materials
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href={`/materials/${materialId}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#C96A2B]"
        >
          <ArrowLeft size={17} />
          Back to Material Details
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold tracking-wide text-[#C96A2B]">
            MATERIAL MANAGEMENT
          </p>

          <h1 className="mt-1 text-2xl font-bold text-[#142B45] md:text-3xl">
            Edit Material
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Update the information for {material.name}.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-7 space-y-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-8"
        >
          <section>
            <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#C96A2B]">
                <Package size={21} />
              </div>

              <div>
                <h2 className="font-bold text-[#142B45]">
                  Basic Information
                </h2>
                <p className="text-xs text-slate-500">
                  Update material identification details.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <FormField label="Material Code *">
                <input
                  name="material_code"
                  value={form.material_code}
                  onChange={handleChange}
                  required
                  maxLength={30}
                  placeholder="e.g. MAT-001"
                  className="form-input"
                />
              </FormField>

              <FormField label="Material Name *">
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  maxLength={150}
                  placeholder="Enter material name"
                  className="form-input"
                />
              </FormField>

              <FormField label="Category *">
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className="form-input"
                >
                  <option value="">Select category</option>

                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}

                  {!categories.includes(form.category) &&
                    form.category && (
                      <option value={form.category}>
                        {form.category}
                      </option>
                    )}
                </select>
              </FormField>

              <FormField label="Unit of Measurement *">
                <select
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                  required
                  className="form-input"
                >
                  <option value="">Select unit</option>

                  {units.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}

                  {!units.includes(form.unit) && form.unit && (
                    <option value={form.unit}>{form.unit}</option>
                  )}
                </select>
              </FormField>
            </div>
          </section>

          <section>
            <div className="mb-5 border-b border-slate-100 pb-4">
              <h2 className="font-bold text-[#142B45]">
                Cost and Reorder Information
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Update pricing and the reorder threshold.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <FormField label="Unit Cost (₹) *">
                <input
                  type="number"
                  name="unit_cost"
                  value={form.unit_cost}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                  className="form-input"
                />
              </FormField>

              <FormField label="Reorder Level *">
                <input
                  type="number"
                  name="reorder_level"
                  value={form.reorder_level}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                  className="form-input"
                />
              </FormField>
            </div>
          </section>

          <section>
            <div className="mb-4 border-b border-slate-100 pb-4">
              <h2 className="font-bold text-[#142B45]">
                Description
              </h2>
            </div>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              placeholder="Enter material description..."
              className="form-input resize-none"
            />
          </section>

          <section>
            <div className="mb-4 border-b border-slate-100 pb-4">
              <h2 className="font-bold text-[#142B45]">
                Material Status
              </h2>
            </div>

            <FormField label="Status *">
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                required
                className="form-input"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </FormField>
          </section>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row">
            <Link
              href={`/materials/${materialId}`}
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C96A2B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#AD5520] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>

        <style jsx>{`
          .form-input {
            width: 100%;
            margin-top: 7px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 11px 13px;
            font-size: 14px;
            color: #142b45;
            background: white;
            outline: none;
            transition: border-color 0.2s;
          }

          .form-input:focus {
            border-color: #c96a2b;
            box-shadow: 0 0 0 3px rgba(201, 106, 43, 0.1);
          }

          .form-input::placeholder {
            color: #94a3b8;
          }
        `}</style>
      </div>
    </main>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="text-sm font-semibold text-slate-700">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function EditMaterialPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center">
          Loading material...
        </main>
      }
    >
      <EditMaterialContent />
    </Suspense>
  );
}
