
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  ArrowDownToLine,
  Package,
  Save,
  RefreshCw,
} from "lucide-react";

import {
  getMaterials,
  getSites,
  stockIn,
  Material,
  Site,
} from "@/lib/api";

function StockInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [materials, setMaterials] = useState<Material[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    material_id: "",
    site_id: "",
    quantity: "",
    reference_number: "",
    notes: "",
  });

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);

        const [materialData, siteData] = await Promise.all([
          getMaterials(),
          getSites(),
        ]);

        const activeMaterials = materialData.filter(
          (item) => item.status === "active"
        );

        setMaterials(activeMaterials);
        setSites(siteData);

        const requestedMaterial = searchParams.get("material_id") || "";
        const requestedSite = searchParams.get("site_id") || "";

        const validMaterial = activeMaterials.some(
          (item) => item.id === requestedMaterial
        )
          ? requestedMaterial
          : "";

        const validSite = siteData.some(
          (item) => item.id === requestedSite
        )
          ? requestedSite
          : "";

        setForm((previous) => ({
          ...previous,
          material_id: validMaterial,
          site_id: validSite,
        }));
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load form data."
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [searchParams]);

  function handleChange(
    e: React.ChangeEvent<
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
    setSuccess("");

    const quantity = Number(form.quantity);

    if (!form.material_id || !form.site_id) {
      setError("Please select a material and construction site.");
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError("Enter a valid quantity greater than zero.");
      return;
    }

    try {
      setSaving(true);

      await stockIn({
        material_id: form.material_id,
        site_id: form.site_id,
        quantity,
        reference_number: form.reference_number.trim() || undefined,
        notes: form.notes.trim() || undefined,
      });

      setSuccess("Stock received successfully.");

      setTimeout(() => {
        router.push("/inventory");
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to receive stock."
      );
    } finally {
      setSaving(false);
    }
  }

  const selectedMaterial = materials.find(
    (item) => item.id === form.material_id
  );

  const selectedSite = sites.find(
    (item) => item.id === form.site_id
  );

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-4xl">

        <Link
          href="/inventory"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#C96A2B]"
        >
          <ArrowLeft size={17} />
          Back to Inventory
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold tracking-wide text-[#C96A2B]">
            INVENTORY MANAGEMENT
          </p>

          <h1 className="mt-1 text-2xl font-bold text-[#142B45] md:text-3xl">
            Stock In
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Record materials received at a construction site.
          </p>
        </div>

        {loading ? (
          <div className="mt-8 flex items-center justify-center rounded-xl bg-white p-12 text-slate-500">
            <RefreshCw size={20} className="mr-3 animate-spin" />
            Loading materials and sites...
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-7 space-y-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-8"
          >
            {/* Material Information */}
            <section>
              <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#C96A2B]">
                  <Package size={21} />
                </div>

                <div>
                  <h2 className="font-bold text-[#142B45]">
                    Material Information
                  </h2>
                  <p className="text-xs text-slate-500">
                    Select the material being received.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <FormField label="Material *">
                  <select
                    name="material_id"
                    value={form.material_id}
                    onChange={handleChange}
                    required
                    className="form-input"
                  >
                    <option value="">Select material</option>

                    {materials.map((material) => (
                      <option key={material.id} value={material.id}>
                        {material.name} ({material.material_code})
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="Construction Site *">
                  <select
                    name="site_id"
                    value={form.site_id}
                    onChange={handleChange}
                    required
                    className="form-input"
                  >
                    <option value="">Select site</option>

                    {sites.map((site) => (
                      <option key={site.id} value={site.id}>
                        {site.name}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              {selectedMaterial && (
                <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm">
                  <p className="font-semibold text-[#142B45]">
                    Selected Material
                  </p>

                  <p className="mt-1 text-slate-500">
                    Unit: {selectedMaterial.unit}
                  </p>

                  <p className="text-slate-500">
                    Reorder Level: {selectedMaterial.reorder_level}{" "}
                    {selectedMaterial.unit}
                  </p>

                  {selectedSite && (
                    <p className="mt-1 text-slate-500">
                      Construction Site: {selectedSite.name}
                    </p>
                  )}
                </div>
              )}
            </section>

            {/* Receipt Details */}
            <section>
              <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#C96A2B]">
                  <ArrowDownToLine size={21} />
                </div>

                <div>
                  <h2 className="font-bold text-[#142B45]">
                    Receipt Details
                  </h2>
                  <p className="text-xs text-slate-500">
                    Enter the quantity and receipt reference.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <FormField label="Quantity Received *">
                  <input
                    type="number"
                    name="quantity"
                    value={form.quantity}
                    onChange={handleChange}
                    min="0.01"
                    step="0.01"
                    required
                    placeholder="Enter quantity"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Reference Number">
                  <input
                    name="reference_number"
                    value={form.reference_number}
                    onChange={handleChange}
                    maxLength={50}
                    placeholder="e.g. GRN-001"
                    className="form-input"
                  />
                </FormField>
              </div>
            </section>

            {/* Notes */}
            <section>
              <FormField label="Notes">
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Add receipt details or additional notes..."
                  className="form-input resize-none"
                />
              </FormField>
            </section>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                {success}
              </div>
            )}

            <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row">
              <Link
                href="/inventory"
                className="rounded-lg border border-slate-200 px-5 py-2.5 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving || loading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C96A2B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#AD5520] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={17} />
                {saving ? "Recording Stock..." : "Record Stock In"}
              </button>
            </div>
          </form>
        )}
      </div>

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
        }

        .form-input:focus {
          border-color: #c96a2b;
          box-shadow: 0 0 0 3px rgba(201, 106, 43, 0.1);
        }

        .form-input::placeholder {
          color: #94a3b8;
        }
      `}</style>
    </main>
  );
}

export default function StockInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F6F8] text-slate-500">
          <RefreshCw size={20} className="mr-3 animate-spin" />
          Loading Stock In...
        </div>
      }
    >
      <StockInContent />
    </Suspense>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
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
