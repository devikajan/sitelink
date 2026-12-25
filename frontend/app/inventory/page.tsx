
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Package,
  Boxes,
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowLeftRight,
  Search,
  RefreshCw,
  MapPin,
  History,
  ShoppingCart,
} from "lucide-react";

import {
  getInventory,
  getMaterials,
  getSites,
  Inventory,
  Material,
  Site,
} from "@/lib/api";

export default function InventoryPage() {
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedSite, setSelectedSite] = useState("all");

  async function loadData() {
    try {
      setLoading(true);
      setError("");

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
        err instanceof Error
          ? err.message
          : "Unable to load inventory."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const materialMap = useMemo(
    () => new Map(materials.map((item) => [item.id, item])),
    [materials]
  );

  const siteMap = useMemo(
    () => new Map(sites.map((item) => [item.id, item])),
    [sites]
  );

  const totalItems = inventory.length;

  const totalStock = inventory.reduce(
    (sum, item) => sum + Number(item.quantity_on_hand),
    0
  );

  const totalReserved = inventory.reduce(
    (sum, item) => sum + Number(item.reserved_quantity),
    0
  );

  const totalAvailable = totalStock - totalReserved;

  const lowStockItems = inventory.filter((item) => {
    const material = materialMap.get(item.material_id);

    return (
      Number(item.quantity_on_hand) > 0 &&
      material &&
      Number(item.quantity_on_hand) <=
        Number(material.reorder_level)
    );
  });

  const outOfStockItems = inventory.filter(
    (item) => Number(item.quantity_on_hand) === 0
  );

  const reorderItems = inventory.filter((item) => {
    const material = materialMap.get(item.material_id);

    return (
      material &&
      Number(item.quantity_on_hand) <=
        Number(material.reorder_level)
    );
  });

  const filteredInventory = inventory.filter((item) => {
    const material = materialMap.get(item.material_id);
    const site = siteMap.get(item.site_id);
    const searchTerm = search.toLowerCase();

    const matchesSearch =
      material?.name.toLowerCase().includes(searchTerm) ||
      material?.material_code.toLowerCase().includes(searchTerm) ||
      site?.name.toLowerCase().includes(searchTerm);

    const matchesSite =
      selectedSite === "all" || item.site_id === selectedSite;

    return Boolean(matchesSearch) && matchesSite;
  });

  function getStockStatus(item: Inventory) {
    const material = materialMap.get(item.material_id);
    const quantity = Number(item.quantity_on_hand);

    if (quantity === 0) {
      return {
        label: "Out of Stock",
        className: "bg-red-50 text-red-700",
      };
    }

    if (
      material &&
      quantity <= Number(material.reorder_level)
    ) {
      return {
        label: "Low Stock",
        className: "bg-orange-50 text-orange-700",
      };
    }

    return {
      label: "In Stock",
      className: "bg-green-50 text-green-700",
    };
  }

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold tracking-wide text-[#C96A2B]">
              MATERIAL CONTROL
            </p>

            <h1 className="mt-1 text-2xl font-bold text-[#142B45] md:text-3xl">
              Inventory Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Monitor stock levels and material movements across construction sites.
            </p>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#142B45] hover:bg-slate-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Link
            href="/inventory/stock-in"
            className="flex items-center gap-3 rounded-xl bg-[#142B45] p-4 text-white transition hover:bg-[#263B53]"
          >
            <ArrowDownToLine size={22} />
            <div>
              <p className="font-semibold">Stock In</p>
              <p className="text-xs text-slate-300">
                Receive materials
              </p>
            </div>
          </Link>

          <Link
            href="/inventory/stock-out"
            className="flex items-center gap-3 rounded-xl bg-white p-4 text-[#142B45] shadow-sm transition hover:bg-orange-50"
          >
            <ArrowUpFromLine size={22} className="text-[#C96A2B]" />
            <div>
              <p className="font-semibold">Stock Out</p>
              <p className="text-xs text-slate-500">
                Issue materials
              </p>
            </div>
          </Link>

          <Link
            href="/inventory/transfer"
            className="flex items-center gap-3 rounded-xl bg-white p-4 text-[#142B45] shadow-sm transition hover:bg-orange-50"
          >
            <ArrowLeftRight size={22} className="text-[#C96A2B]" />
            <div>
              <p className="font-semibold">Transfer Stock</p>
              <p className="text-xs text-slate-500">
                Move between sites
              </p>
            </div>
          </Link>

          <Link
            href="/inventory/history"
            className="flex items-center gap-3 rounded-xl bg-white p-4 text-[#142B45] shadow-sm transition hover:bg-orange-50"
          >
            <History size={22} className="text-[#C96A2B]" />
            <div>
              <p className="font-semibold">Movement History</p>
              <p className="text-xs text-slate-500">
                View stock transactions
              </p>
            </div>
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center rounded-xl bg-white p-12 text-slate-500">
            <RefreshCw size={20} className="mr-3 animate-spin" />
            Loading inventory...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Inventory Records"
                value={totalItems.toLocaleString()}
                description="Material-site records"
                icon={<Package size={21} />}
              />

              <StatCard
                title="Total Stock"
                value={totalStock.toLocaleString()}
                description="Quantity on hand"
                icon={<Boxes size={21} />}
              />

              <StatCard
                title="Available Stock"
                value={totalAvailable.toLocaleString()}
                description={`${totalReserved.toLocaleString()} units reserved`}
                icon={<ArrowDownToLine size={21} />}
              />

              <StatCard
                title="Low Stock Alerts"
                value={(lowStockItems.length + outOfStockItems.length).toLocaleString()}
                description={`${outOfStockItems.length} out of stock`}
                icon={<AlertTriangle size={21} />}
                alert
              />
            </div>

            {/* Stock Alerts */}
            {(lowStockItems.length > 0 ||
              outOfStockItems.length > 0) && (
              <section className="rounded-xl border border-orange-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-2">
                  <AlertTriangle
                    size={20}
                    className="text-[#C96A2B]"
                  />

                  <h2 className="font-bold text-[#142B45]">
                    Stock Alerts
                  </h2>
                </div>

                <div className="space-y-3">
                  {outOfStockItems.map((item) => (
                    <AlertRow
                      key={item.id}
                      name={
                        materialMap.get(item.material_id)?.name ||
                        "Unknown Material"
                      }
                      site={
                        siteMap.get(item.site_id)?.name ||
                        "Unknown Site"
                      }
                      message="Out of stock"
                    />
                  ))}

                  {lowStockItems.map((item) => (
                    <AlertRow
                      key={item.id}
                      name={
                        materialMap.get(item.material_id)?.name ||
                        "Unknown Material"
                      }
                      site={
                        siteMap.get(item.site_id)?.name ||
                        "Unknown Site"
                      }
                      message={`Low stock: ${item.quantity_on_hand} remaining`}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Reorder Recommendations */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-orange-50 p-2 text-[#C96A2B]">
                    <ShoppingCart size={21} />
                  </div>

                  <div>
                    <h2 className="font-bold text-[#142B45]">
                      Reorder Recommendations
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      Materials that have reached or fallen below their reorder level.
                    </p>
                  </div>
                </div>

                <span className="w-fit rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-[#C96A2B]">
                  {reorderItems.length} items require attention
                </span>
              </div>

              {reorderItems.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-5 py-4">Material</th>
                        <th className="px-5 py-4">Site</th>
                        <th className="px-5 py-4">Current Stock</th>
                        <th className="px-5 py-4">Reorder Level</th>
                        <th className="px-5 py-4">Suggested Quantity</th>
                        <th className="px-5 py-4">Action</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {reorderItems.map((item) => {
                        const material = materialMap.get(item.material_id);
                        const site = siteMap.get(item.site_id);

                        const currentQuantity = Number(item.quantity_on_hand);
                        const reorderLevel = Number(material?.reorder_level ?? 0);

                        const suggestedQuantity = Math.max(
                          0,
                          reorderLevel - currentQuantity
                        );

                        return (
                          <tr
                            key={item.id}
                            className="hover:bg-slate-50"
                          >
                            <td className="px-5 py-4">
                              <p className="font-semibold text-[#142B45]">
                                {material?.name || "Unknown Material"}
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                {material?.material_code || "—"}
                              </p>
                            </td>

                            <td className="px-5 py-4 text-slate-600">
                              {site?.name || "Unknown Site"}
                            </td>

                            <td className="px-5 py-4 font-semibold text-[#142B45]">
                              {currentQuantity.toLocaleString()}{" "}
                              {material?.unit || ""}
                            </td>

                            <td className="px-5 py-4 text-slate-600">
                              {reorderLevel.toLocaleString()}{" "}
                              {material?.unit || ""}
                            </td>

                            <td className="px-5 py-4">
                              <span className="font-bold text-[#C96A2B]">
                                {suggestedQuantity.toLocaleString()}{" "}
                                {material?.unit || ""}
                              </span>
                            </td>

                            <td className="px-5 py-4">
                              <Link
                                href={`/inventory/stock-in?material_id=${encodeURIComponent(item.material_id)}&site_id=${encodeURIComponent(item.site_id)}`}
                                className="inline-flex items-center gap-2 rounded-lg bg-[#142B45] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#263B53]"
                              >
                                <ArrowDownToLine size={15} />
                                Restock
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-10 text-center">
                  <Boxes
                    size={30}
                    className="mx-auto mb-3 text-green-600"
                  />

                  <p className="font-semibold text-[#142B45]">
                    All stock levels are healthy
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    No materials currently require replenishment.
                  </p>
                </div>
              )}
            </section>

            {/* Inventory Table */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
                <div>
                  <h2 className="font-bold text-[#142B45]">
                    Stock Overview
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Current material quantities by construction site.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search materials or sites..."
                      className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#C96A2B] sm:w-64"
                    />
                  </div>

                  <select
                    value={selectedSite}
                    onChange={(e) => setSelectedSite(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#C96A2B]"
                  >
                    <option value="all">All Sites</option>

                    {sites.map((site) => (
                      <option key={site.id} value={site.id}>
                        {site.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Material</th>
                      <th className="px-5 py-4">Site</th>
                      <th className="px-5 py-4">Quantity</th>
                      <th className="px-5 py-4">Reserved</th>
                      <th className="px-5 py-4">Available</th>
                      <th className="px-5 py-4">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredInventory.map((item) => {
                      const material = materialMap.get(item.material_id);
                      const site = siteMap.get(item.site_id);
                      const status = getStockStatus(item);

                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-5 py-4">
                            <p className="font-semibold text-[#142B45]">
                              {material?.name || "Unknown Material"}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              {material?.material_code || "—"}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2 text-slate-600">
                              <MapPin size={14} />
                              {site?.name || "Unknown Site"}
                            </div>
                          </td>

                          <td className="px-5 py-4 font-semibold text-[#142B45]">
                            {Number(item.quantity_on_hand).toLocaleString()}{" "}
                            {material?.unit || ""}
                          </td>

                          <td className="px-5 py-4 text-slate-500">
                            {Number(item.reserved_quantity).toLocaleString()}
                          </td>

                          <td className="px-5 py-4 font-semibold text-[#142B45]">
                            {(
                              Number(item.quantity_on_hand) -
                              Number(item.reserved_quantity)
                            ).toLocaleString()}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                            >
                              {status.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}

                    {filteredInventory.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-12 text-center text-slate-400"
                        >
                          No inventory records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Footer Information */}
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <History size={15} />
              Inventory quantities are updated through recorded stock movements.
            </div>
          </>
        )}
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  description,
  icon,
  alert = false,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  alert?: boolean;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div
          className={`rounded-lg p-2 ${
            alert
              ? "bg-orange-50 text-[#C96A2B]"
              : "bg-slate-100 text-[#142B45]"
          }`}
        >
          {icon}
        </div>
      </div>

      <h3 className="mt-4 text-2xl font-bold text-[#142B45]">
        {value}
      </h3>

      <p className="mt-1 text-xs text-slate-400">
        {description}
      </p>
    </div>
  );
}

function AlertRow({
  name,
  site,
  message,
}: {
  name: string;
  site: string;
  message: string;
}) {
  return (
    <div className="flex flex-col justify-between gap-2 rounded-lg bg-orange-50/60 p-3 sm:flex-row sm:items-center">
      <div>
        <p className="text-sm font-semibold text-[#142B45]">
          {name}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {site}
        </p>
      </div>

      <span className="text-xs font-semibold text-[#C96A2B]">
        {message}
      </span>
    </div>
  );
}
