
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowLeftRight,
  Package,
  MapPin,
  Save,
  RefreshCw,
} from "lucide-react";

import {
  getInventory,
  getMaterials,
  getSites,
  transferStock,
  Inventory,
  Material,
  Site,
} from "@/lib/api";

export default function StockTransferPage() {
  const router = useRouter();

  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    source_inventory_id: "",
    destination_site_id: "",
    quantity: "",
    reference_number: "",
    notes: "",
  });

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);

        const [inventoryData, materialData, siteData] =
          await Promise.all([
            getInventory(),
            getMaterials(),
            getSites(),
          ]);

        setInventory(inventoryData);
        setMaterials(materialData);
        setSites(siteData);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load inventory."
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const sourceInventory = inventory.find(
    (item) => item.id === form.source_inventory_id
  );

  const selectedMaterial = materials.find(
    (item) => item.id === sourceInventory?.material_id
  );

  const sourceSite = sites.find(
    (item) => item.id === sourceInventory?.site_id
  );

  const availableQuantity = sourceInventory
    ? Number(sourceInventory.quantity_on_hand) -
      Number(sourceInventory.reserved_quantity)
    : 0;

  const destinationOptions = sites.filter(
    (site) => site.id !== sourceInventory?.site_id
  );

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

    if (!form.source_inventory_id || !form.destination_site_id) {
      setError("Please select the source inventory and destination site.");
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError("Enter a valid quantity greater than zero.");
      return;
    }

    if (quantity > availableQuantity) {
      setError("Transfer quantity exceeds available stock.");
      return;
    }

    if (sourceInventory?.site_id === form.destination_site_id) {
      setError("Source and destination sites must be different.");
      return;
    }

    try {
      setSaving(true);

      await transferStock({
        source_inventory_id: form.source_inventory_id,
        destination_site_id: form.destination_site_id,
        quantity,
        reference_number: form.reference_number.trim() || undefined,
        notes: form.notes.trim() || undefined,
      });

      setSuccess("Stock transferred successfully.");

      setTimeout(() => {
        router.push("/inventory");
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to transfer stock."
      );
    } finally {
      setSaving(false);
    }
  }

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
            Stock Transfer
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Transfer materials between construction sites.
          </p>
        </div>

        {loading ? (
          <div className="mt-8 flex items-center justify-center rounded-xl bg-white p-12 text-slate-500">
            <RefreshCw size={20} className="mr-3 animate-spin" />
            Loading inventory...
          </div>
        ) : (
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
                    Source Inventory
                  </h2>
                  <p className="text-xs text-slate-500">
                    Select the material and site from which stock will be transferred.
                  </p>
                </div>
              </div>

              <FormField label="Source Inventory *">
                <select
                  name="source_inventory_id"
                  value={form.source_inventory_id}
                  onChange={(e) => {
                    handleChange(e);
                    setForm((previous) => ({
                      ...previous,
                      destination_site_id: "",
                      quantity: "",
                    }));
                  }}
                  required
                  className="form-input"
                >
                  <option value="">Select source inventory</option>

                  {inventory.map((item) => {
                    const material = materials.find(
                      (m) => m.id === item.material_id
                    );
                    const site = sites.find(
                      (s) => s.id === item.site_id
                    );

                    const available =
                      Number(item.quantity_on_hand) -
                      Number(item.reserved_quantity);

                    return (
                      <option key={item.id} value={item.id}>
                        {material?.name || "Unknown Material"} —{" "}
                        {site?.name || "Unknown Site"} — Available:{" "}
                        {available}
                      </option>
                    );
                  })}
                </select>
              </FormField>

              {sourceInventory && (
                <div className="mt-4 grid grid-cols-1 gap-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-3">
                  <InfoItem
                    label="Material"
                    value={selectedMaterial?.name || "Unknown"}
                  />
                  <InfoItem
                    label="Source Site"
                    value={sourceSite?.name || "Unknown"}
                  />
                  <InfoItem
                    label="Available Stock"
                    value={`${availableQuantity} ${selectedMaterial?.unit || ""}`}
                  />
                </div>
              )}
            </section>

            <section>
              <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#C96A2B]">
                  <MapPin size={21} />
                </div>

                <div>
                  <h2 className="font-bold text-[#142B45]">
                    Destination Site
                  </h2>
                  <p className="text-xs text-slate-500">
                    Choose where the material will be transferred.
                  </p>
                </div>
              </div>

              <FormField label="Destination Construction Site *">
                <select
                  name="destination_site_id"
                  value={form.destination_site_id}
                  onChange={handleChange}
                  required
                  disabled={!sourceInventory}
                  className="form-input disabled:bg-slate-50"
                >
                  <option value="">Select destination site</option>

                  {destinationOptions.map((site) => (
                    <option key={site.id} value={site.id}>
                      {site.name}
                    </option>
                  ))}
                </select>
              </FormField>

              {sourceInventory && form.destination_site_id && (
                <div className="mt-4 flex flex-col items-center justify-center gap-3 rounded-lg bg-orange-50 p-5 sm:flex-row">
                  <div className="text-center">
                    <p className="text-xs text-slate-500">From</p>
                    <p className="mt-1 font-semibold text-[#142B45]">
                      {sourceSite?.name}
                    </p>
                  </div>

                  <ArrowLeftRight
                    size={22}
                    className="text-[#C96A2B]"
                  />

                  <div className="text-center">
                    <p className="text-xs text-slate-500">To</p>
                    <p className="mt-1 font-semibold text-[#142B45]">
                      {sites.find(
                        (site) => site.id === form.destination_site_id
                      )?.name}
                    </p>
                  </div>
                </div>
              )}
            </section>

            <section>
              <div className="mb-5 border-b border-slate-100 pb-4">
                <h2 className="font-bold text-[#142B45]">
                  Transfer Details
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Specify the transfer quantity and reference.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <FormField label="Transfer Quantity *">
                  <input
                    type="number"
                    name="quantity"
                    value={form.quantity}
                    onChange={handleChange}
                    min="0.01"
                    max={availableQuantity}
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
                    placeholder="e.g. TRF-001"
                    className="form-input"
                  />
                </FormField>
              </div>
            </section>

            <section>
              <FormField label="Notes">
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Add transfer details or instructions..."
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
                disabled={saving || !sourceInventory}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C96A2B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#AD5520] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={17} />
                {saving ? "Transferring Stock..." : "Transfer Stock"}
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

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-[#142B45]">
        {value}
      </p>
    </div>
  );
}
