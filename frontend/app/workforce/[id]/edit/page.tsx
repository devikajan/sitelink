
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  UserCog,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import {
  getEmployee,
  updateEmployee,
  getProjects,
  getSites,
  type Employee,
  type EmployeeUpdate,
  type Project,
  type Site,
} from "@/lib/api";

function EditEmployeeContent() {
  const params = useParams();
  const router = useRouter();

  const employeeId = params.id as string;

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [sites, setSites] = useState<Site[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState<EmployeeUpdate>({});

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const [employeeData, projectData, siteData] =
          await Promise.all([
            getEmployee(employeeId),
            getProjects(),
            getSites(),
          ]);

        if (cancelled) return;

        setEmployee(employeeData);
        setProjects(projectData);
        setSites(siteData);

        setForm({
          employee_code: employeeData.employee_code,
          first_name: employeeData.first_name,
          last_name: employeeData.last_name,
          email: employeeData.email,
          phone: employeeData.phone,
          job_title: employeeData.job_title,
          department: employeeData.department,
          employment_type: employeeData.employment_type,
          project_id: employeeData.project_id,
          site_id: employeeData.site_id,
          joining_date: employeeData.joining_date,
          status: employeeData.status,
          address: employeeData.address,
        });
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load employee information."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (employeeId) {
      loadData();
    }

    return () => {
      cancelled = true;
    };
  }, [employeeId]);

  const availableSites = useMemo(
    () => sites.filter((site) => site.project_id === form.project_id),
    [sites, form.project_id]
  );

  function handleChange(
    field: keyof EmployeeUpdate,
    value: string | null
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
      ...(field === "project_id" ? { site_id: null } : {}),
    }));
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setError("");

    if (
      !form.employee_code?.trim() ||
      !form.first_name?.trim() ||
      !form.phone?.trim() ||
      !form.job_title?.trim()
    ) {
      setError(
        "Employee code, first name, phone number and job title are required."
      );
      return;
    }

    if (
      form.employee_code.trim().length < 2 ||
      form.first_name.trim().length < 2 ||
      form.job_title.trim().length < 2
    ) {
      setError("Employee code, first name and job title must contain at least 2 characters.");
      return;
    }

    if (form.site_id && !form.project_id) {
      setError("Please select a project before selecting a site.");
      return;
    }

    if (
      form.site_id &&
      !availableSites.some((site) => site.id === form.site_id)
    ) {
      setError("The selected site does not belong to the selected project.");
      return;
    }

    try {
      setSaving(true);

      const updateData: EmployeeUpdate = {
        ...form,
        employee_code: form.employee_code.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name?.trim() || null,
        email: form.email?.trim() || null,
        phone: form.phone.trim(),
        job_title: form.job_title.trim(),
        department: form.department?.trim() || null,
        address: form.address?.trim() || null,
      };

      await updateEmployee(employeeId, updateData);

      router.push(`/workforce/${employeeId}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update employee."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#C96A2B] focus:ring-2 focus:ring-orange-100 disabled:cursor-not-allowed disabled:bg-slate-50";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-700";

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F6F8] p-8">
        <div className="flex items-center gap-3 rounded-xl bg-white p-8 text-sm text-slate-500 shadow-sm">
          <LoaderCircle size={20} className="animate-spin text-[#C96A2B]" />
          Loading employee information...
        </div>
      </main>
    );
  }

  if (!employee) {
    return (
      <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
        <div className="mx-auto max-w-4xl rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            {error || "Employee not found."}
          </div>

          <Link
            href="/workforce"
            className="mt-4 inline-flex font-semibold underline"
          >
            Return to Workforce
          </Link>
        </div>
      </main>
    );
  }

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
            href="/workforce"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-[#C96A2B] hover:text-[#C96A2B]"
          >
            Back to Workforce
          </Link>
        </div>

        {/* Heading */}
        <div>
          <p className="text-sm font-medium text-[#C96A2B]">
            PEOPLE MANAGEMENT
          </p>

          <h1 className="mt-1 text-3xl font-bold text-[#142B45]">
            Edit Employee
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Update the employment and personal information for{" "}
            {employee.first_name} {employee.last_name ?? ""}.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="flex items-center gap-3 border-b border-slate-100 p-5">
            <div className="rounded-lg bg-orange-50 p-2.5 text-[#C96A2B]">
              <UserCog size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-[#142B45]">
                Employee Information
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Modify the employee record below.
              </p>
            </div>
          </div>

          <div className="space-y-7 p-5 md:p-7">

            {/* Personal Details */}
            <section>
              <h3 className="mb-4 text-sm font-semibold text-[#142B45]">
                Personal Details
              </h3>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Employee Code *
                  </label>

                  <input
                    required
                    minLength={2}
                    maxLength={30}
                    value={form.employee_code ?? ""}
                    onChange={(e) =>
                      handleChange("employee_code", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    First Name *
                  </label>

                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    value={form.first_name ?? ""}
                    onChange={(e) =>
                      handleChange("first_name", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Last Name
                  </label>

                  <input
                    maxLength={100}
                    value={form.last_name ?? ""}
                    onChange={(e) =>
                      handleChange("last_name", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Phone Number *
                  </label>

                  <input
                    required
                    type="tel"
                    minLength={5}
                    maxLength={20}
                    value={form.phone ?? ""}
                    onChange={(e) =>
                      handleChange("phone", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Email Address
                  </label>

                  <input
                    type="email"
                    maxLength={255}
                    value={form.email ?? ""}
                    onChange={(e) =>
                      handleChange("email", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Address
                  </label>

                  <textarea
                    rows={3}
                    value={form.address ?? ""}
                    onChange={(e) =>
                      handleChange("address", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-slate-100" />

            {/* Employment Details */}
            <section>
              <h3 className="mb-4 text-sm font-semibold text-[#142B45]">
                Employment Details
              </h3>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Job Title *
                  </label>

                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    value={form.job_title ?? ""}
                    onChange={(e) =>
                      handleChange("job_title", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Department
                  </label>

                  <input
                    value={form.department ?? ""}
                    onChange={(e) =>
                      handleChange("department", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Employment Type
                  </label>

                  <select
                    value={form.employment_type ?? "permanent"}
                    onChange={(e) =>
                      handleChange("employment_type", e.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="permanent">Permanent</option>
                    <option value="contract">Contract</option>
                    <option value="temporary">Temporary</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Joining Date
                  </label>

                  <input
                    type="date"
                    value={form.joining_date ?? ""}
                    onChange={(e) =>
                      handleChange(
                        "joining_date",
                        e.target.value || null
                      )
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Status
                  </label>

                  <select
                    value={form.status ?? "active"}
                    onChange={(e) =>
                      handleChange("status", e.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="on_leave">On Leave</option>
                  </select>
                </div>
              </div>
            </section>

            <div className="border-t border-slate-100" />

            {/* Project Assignment */}
            <section>
              <h3 className="mb-4 text-sm font-semibold text-[#142B45]">
                Project Assignment
              </h3>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Assigned Project
                  </label>

                  <select
                    value={form.project_id ?? ""}
                    onChange={(e) =>
                      handleChange(
                        "project_id",
                        e.target.value || null
                      )
                    }
                    className={inputClass}
                  >
                    <option value="">No project assigned</option>

                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name} ({project.project_code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Assigned Site
                  </label>

                  <select
                    value={form.site_id ?? ""}
                    onChange={(e) =>
                      handleChange(
                        "site_id",
                        e.target.value || null
                      )
                    }
                    disabled={!form.project_id}
                    className={inputClass}
                  >
                    <option value="">No site assigned</option>

                    {availableSites.map((site) => (
                      <option key={site.id} value={site.id}>
                        {site.name} ({site.site_code})
                      </option>
                    ))}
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
              href={`/workforce/${employeeId}`}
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

              {saving ? "Updating..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function EditEmployeePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F6F8] text-sm text-slate-500">
          Loading employee information...
        </div>
      }
    >
      <EditEmployeeContent />
    </Suspense>
  );
}
