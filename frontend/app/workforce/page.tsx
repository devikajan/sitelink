
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Users, UserPlus, Search, BriefcaseBusiness, UserCheck,
  UserRoundClock, Eye, Pencil, Trash2, RefreshCw, ArrowLeft,
} from "lucide-react";

import {
  getEmployees, deleteEmployee, type Employee,
} from "@/lib/api";

export default function WorkforcePage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function loadEmployees() {
    try {
      setLoading(true);
      setError("");
      const data = await getEmployees(0, 100);
      setEmployees(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load employees.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEmployees();
  }, []);

  const stats = useMemo(() => ({
    total: employees.length,
    active: employees.filter((e) => e.status === "active").length,
    onLeave: employees.filter((e) => e.status === "on_leave").length,
    contract: employees.filter((e) => e.employment_type === "contract").length,
  }), [employees]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const fullName = `${employee.first_name} ${employee.last_name ?? ""}`.toLowerCase();
      const term = search.toLowerCase();

      const matchesSearch =
        fullName.includes(term) ||
        employee.employee_code.toLowerCase().includes(term) ||
        employee.job_title.toLowerCase().includes(term);

      const matchesStatus = statusFilter === "all" || employee.status === statusFilter;
      const matchesType = typeFilter === "all" || employee.employment_type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [employees, search, statusFilter, typeFilter]);

  async function handleDelete() {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      await deleteEmployee(deleteTarget.id);
      setDeleteTarget(null);
      await loadEmployees();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete employee.");
    } finally {
      setDeleting(false);
    }
  }

  const statusStyle: Record<string, string> = {
    active: "bg-green-50 text-green-700",
    inactive: "bg-slate-100 text-slate-600",
    on_leave: "bg-amber-50 text-amber-700",
  };

  const statusLabel: Record<string, string> = {
    active: "Active",
    inactive: "Inactive",
    on_leave: "On Leave",
  };

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#142B45] transition hover:border-[#C96A2B] hover:text-[#C96A2B]"
        >
          <ArrowLeft size={17} />
          Back to Overview
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[#C96A2B]">PEOPLE MANAGEMENT</p>
            <h1 className="mt-1 text-3xl font-bold text-[#142B45]">Workforce</h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage employees, contractors and workforce assignments.
            </p>
          </div>

          <Link
            href="/workforce/new"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C96A2B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AD5520]"
          >
            <UserPlus size={18} /> Add Employee
          </Link>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Employees", value: stats.total, icon: Users, color: "bg-blue-50 text-blue-700" },
            { label: "Active Employees", value: stats.active, icon: UserCheck, color: "bg-green-50 text-green-700" },
            { label: "On Leave", value: stats.onLeave, icon: UserRoundClock, color: "bg-amber-50 text-amber-700" },
            { label: "Contract Staff", value: stats.contract, icon: BriefcaseBusiness, color: "bg-orange-50 text-orange-700" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <div className={`rounded-lg p-2 ${item.color}`}><Icon size={19} /></div>
                </div>
                <p className="mt-4 text-3xl font-bold text-[#142B45]">
                  {loading ? "—" : item.value}
                </p>
              </div>
            );
          })}
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-semibold text-[#142B45]">Employee Directory</h2>
              <p className="mt-1 text-sm text-slate-500">
                Browse and manage your workforce records.
              </p>
            </div>
            <button
              onClick={loadEmployees}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 border-b border-slate-100 p-5 md:grid-cols-3">
            <div className="relative md:col-span-1">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, code or job title..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#C96A2B]"
              />
            </div>

            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#C96A2B]">
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="on_leave">On Leave</option>
            </select>

            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#C96A2B]">
              <option value="all">All employment types</option>
              <option value="permanent">Permanent</option>
              <option value="contract">Contract</option>
              <option value="temporary">Temporary</option>
            </select>
          </div>

          {error && (
            <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
              <button onClick={loadEmployees} className="ml-3 font-semibold underline">Retry</button>
            </div>
          )}

          {loading ? (
            <div className="p-16 text-center text-sm text-slate-500">Loading employees...</div>
          ) : filteredEmployees.length === 0 ? (
            <div className="p-16 text-center">
              <Users size={38} className="mx-auto text-slate-300" />
              <h3 className="mt-4 font-semibold text-[#142B45]">
                {employees.length === 0 ? "No employees added yet" : "No matching employees"}
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {employees.length === 0
                  ? "Add your first employee to start managing your workforce."
                  : "Try changing your search or filters."}
              </p>
              {employees.length === 0 && (
                <Link href="/workforce/new" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#C96A2B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#AD5520]">
                  <UserPlus size={17} /> Add Employee
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Employee</th>
                    <th className="px-5 py-4">Job Title</th>
                    <th className="px-5 py-4">Employment</th>
                    <th className="px-5 py-4">Contact</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEmployees.map((employee) => (
                    <tr key={employee.id} className="transition hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#142B45] text-sm font-semibold text-white">
                            {employee.first_name.charAt(0).toUpperCase()}
                            {employee.last_name?.charAt(0).toUpperCase() ?? ""}
                          </div>
                          <div>
                            <Link href={`/workforce/${employee.id}`} className="font-semibold text-[#142B45] hover:text-[#C96A2B]">
                              {employee.first_name} {employee.last_name ?? ""}
                            </Link>
                            <p className="mt-1 text-xs text-slate-400">{employee.employee_code}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-slate-700">{employee.job_title}</p>
                        <p className="mt-1 text-xs text-slate-400">{employee.department || "No department"}</p>
                      </td>
                      <td className="px-5 py-4 text-sm capitalize text-slate-600">{employee.employment_type}</td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-slate-700">{employee.phone}</p>
                        <p className="mt-1 text-xs text-slate-400">{employee.email || "No email"}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle[employee.status] || statusStyle.inactive}`}>
                          {statusLabel[employee.status] || employee.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/workforce/${employee.id}`} title="View employee" className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700">
                            <Eye size={17} />
                          </Link>
                          <Link href={`/workforce/${employee.id}/edit`} title="Edit employee" className="rounded-lg p-2 text-slate-500 hover:bg-orange-50 hover:text-[#C96A2B]">
                            <Pencil size={17} />
                          </Link>
                          <button onClick={() => setDeleteTarget(employee)} title="Delete employee" className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600">
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && filteredEmployees.length > 0 && (
            <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
              Showing {filteredEmployees.length} of {employees.length} employees
            </div>
          )}
        </section>
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={21} />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[#142B45]">Delete Employee?</h3>
            <p className="mt-2 text-sm text-slate-500">
              Are you sure you want to delete{" "}
              <strong className="text-slate-700">
                {deleteTarget.first_name} {deleteTarget.last_name ?? ""}
              </strong>? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setDeleteTarget(null)} disabled={deleting} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button onClick={handleDelete} disabled={deleting} className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
                {deleting ? "Deleting..." : "Delete Employee"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
