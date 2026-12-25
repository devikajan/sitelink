
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowLeftRight,
  History,
  Search,
  RefreshCw,
  Package,
} from "lucide-react";

import {
  getInventory,
  getInventoryTransactions,
  getMaterials,
  getSites,
  Inventory,
  InventoryTransaction,
  Material,
  Site,
} from "@/lib/api";

type TransactionFilter = "all" | "stock_in" | "stock_out" | "transfer";

interface HistoryRecord {
  transaction: InventoryTransaction;
  inventory: Inventory;
}

export default function InventoryHistoryPage() {
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<TransactionFilter>("all");

  async function loadHistory() {
    try {
      setLoading(true);
      setError("");

      const [inventoryData, materialData, siteData] =
        await Promise.all([
          getInventory(),
          getMaterials(),
          getSites(),
        ]);

      const transactionGroups = await Promise.all(
        inventoryData.map(async (item) => {
          const transactions = await getInventoryTransactions(item.id);

          return transactions.map((transaction) => ({
            transaction,
            inventory: item,
          }));
        })
      );

      setRecords(
        transactionGroups
          .flat()
          .sort(
            (a, b) =>
              new Date(b.transaction.transaction_date).getTime() -
              new Date(a.transaction.transaction_date).getTime()
          )
      );

      setMaterials(materialData);
      setSites(siteData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load transaction history."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  const materialMap = useMemo(
    () => new Map(materials.map((item) => [item.id, item])),
    [materials]
  );

  const siteMap = useMemo(
    () => new Map(sites.map((item) => [item.id, item])),
    [sites]
  );

  const filteredRecords = records.filter(({ transaction, inventory }) => {
    const material = materialMap.get(inventory.material_id);
    const site = siteMap.get(inventory.site_id);

    const searchText = [
      material?.name,
      material?.material_code,
      site?.name,
      transaction.reference_number,
      transaction.notes,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchText.includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      transaction.transaction_type === filter ||
      (filter === "transfer" &&
        (transaction.transaction_type === "transfer_in" ||
          transaction.transaction_type === "transfer_out"));

    return matchesSearch && matchesFilter;
  });

  const stockInCount = records.filter(
    (item) => item.transaction.transaction_type === "stock_in"
  ).length;

  const stockOutCount = records.filter(
    (item) => item.transaction.transaction_type === "stock_out"
  ).length;

  const transferCount = records.filter(
    (item) =>
      item.transaction.transaction_type === "transfer_in" ||
      item.transaction.transaction_type === "transfer_out"
  ).length;

  function getTransactionDetails(type: string) {
    switch (type) {
      case "stock_in":
        return {
          label: "Stock In",
          icon: <ArrowDownToLine size={17} />,
          style: "bg-green-50 text-green-700",
        };

      case "stock_out":
        return {
          label: "Stock Out",
          icon: <ArrowUpFromLine size={17} />,
          style: "bg-orange-50 text-orange-700",
        };

      case "transfer_in":
        return {
          label: "Transfer In",
          icon: <ArrowLeftRight size={17} />,
          style: "bg-blue-50 text-blue-700",
        };

      case "transfer_out":
        return {
          label: "Transfer Out",
          icon: <ArrowLeftRight size={17} />,
          style: "bg-purple-50 text-purple-700",
        };

      default:
        return {
          label: type,
          icon: <History size={17} />,
          style: "bg-slate-100 text-slate-600",
        };
    }
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div>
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
              Stock Movement History
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Review all material receipts, issues and transfers across construction sites.
            </p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SummaryCard
            title="Stock Received"
            value={stockInCount}
            icon={<ArrowDownToLine size={21} />}
            color="green"
          />

          <SummaryCard
            title="Stock Issued"
            value={stockOutCount}
            icon={<ArrowUpFromLine size={21} />}
            color="orange"
          />

          <SummaryCard
            title="Transfer Records"
            value={transferCount}
            icon={<ArrowLeftRight size={21} />}
            color="blue"
          />
        </div>

        {/* History Table */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-bold text-[#142B45]">
                Transaction Records
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {filteredRecords.length} records found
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
                  placeholder="Search transactions..."
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#C96A2B] sm:w-64"
                />
              </div>

              <select
                value={filter}
                onChange={(e) =>
                  setFilter(e.target.value as TransactionFilter)
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#C96A2B]"
              >
                <option value="all">All Transactions</option>
                <option value="stock_in">Stock In</option>
                <option value="stock_out">Stock Out</option>
                <option value="transfer">Transfers</option>
              </select>

              <button
                onClick={loadHistory}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#142B45] hover:bg-slate-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center p-14 text-slate-500">
              <RefreshCw size={20} className="mr-3 animate-spin" />
              Loading transaction history...
            </div>
          ) : error ? (
            <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Transaction</th>
                    <th className="px-5 py-4">Material</th>
                    <th className="px-5 py-4">Site</th>
                    <th className="px-5 py-4">Quantity</th>
                    <th className="px-5 py-4">Reference</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredRecords.map(({ transaction, inventory }) => {
                    const material = materialMap.get(inventory.material_id);
                    const site = siteMap.get(inventory.site_id);
                    const details = getTransactionDetails(
                      transaction.transaction_type
                    );

                    return (
                      <tr
                        key={transaction.id}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${details.style}`}
                          >
                            {details.icon}
                            {details.label}
                          </span>
                        </td>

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
                          {Number(transaction.quantity).toLocaleString()}{" "}
                          {material?.unit || ""}
                        </td>

                        <td className="px-5 py-4 text-slate-500">
                          {transaction.reference_number || "—"}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap text-slate-500">
                          {formatDate(transaction.transaction_date)}
                        </td>
                      </tr>
                    );
                  })}

                  {filteredRecords.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-14 text-center"
                      >
                        <Package
                          size={30}
                          className="mx-auto mb-3 text-slate-300"
                        />
                        <p className="font-semibold text-slate-600">
                          No transactions found
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Stock movements will appear here once recorded.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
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
  color: "green" | "orange" | "blue";
}) {
  const styles = {
    green: "bg-green-50 text-green-700",
    orange: "bg-orange-50 text-[#C96A2B]",
    blue: "bg-blue-50 text-blue-700",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`rounded-lg p-2 ${styles[color]}`}>
          {icon}
        </div>
      </div>

      <h3 className="mt-4 text-2xl font-bold text-[#142B45]">
        {value.toLocaleString()}
      </h3>
    </div>
  );
}
