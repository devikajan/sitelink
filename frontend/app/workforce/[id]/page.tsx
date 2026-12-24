
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  User,
  BriefcaseBusiness,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Building2,
  HardHat,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import {
  getEmployee,
  getProject,
  getSite,
  deleteEmployee,
  type Employee,
  type Project,
  type Site,
} from "@/lib/api";

function EmployeeDetailsContent() {
  const params = useParams();
  const router = useRouter();

  const employeeId = params.id as string;

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [site, setSite] = useState<Site | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadEmployee() {
      try {
        setLoading(true);
        setError("");

        const data = await getEmployee(employeeId);

        if (cancelled) return;

        setEmployee(data);

        const [projectData, siteData] = await Promise.all([
          data.project_id
            ? getProject(data.project_id).catch(() => null)
            : Promise.resolve(null),
          data.site_id
            ? getSite(data.site_id).catch(() => null)
            : Promise.resolve(null),
        ]);

        if (!cancelled) {
          setProject(projectData);
          setSite(siteData);
        }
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
      loadEmployee();
    }

    return () => {
      cancelled = true;
    };
  }, [employeeId]);

  async function handleDelete() {
    if (!employee || deleting) return;

    try {
      setDeleting(true);
      setError("");

      await deleteEmployee(employee.id);

      router.push("/workforce");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete employee."
      );
      setDeleting(false);
      setShowDelete(false);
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

  function InfoItem({
    label,
    value,
    icon: Icon,
  }: {
    label: string;
    value: string;
    icon: React.ElementType;
  }) {
    return (
      <div className="flex min-w-0 gap-3">
        <div className="mt-0.5 shrink-0 rounded-lg bg-slate-100 p-2 text-slate-500">
          <Icon size={18} />
        </div>

        <div className="min-w-0">
          <p className="text-xs text-slate-400">{label}</p>
          <p className="mt-1 break-words text-sm font-medium text-slate-700">
            {value || "Not provided"}
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F6F8] p-8">
        <div className="flex items-center gap-3 rounded-xl bg-white p-8 text-sm text-slate-500 shadow-sm">
          <LoaderCircle size={20} className="animate-spin text-[#C96A2B]" />
          Loading employee details...
        </div>
      </main>
    );
  }

  if (error && !employee) {
    return (
      <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
        <div className="mx-auto max-w-5xl rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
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

  if (!employee) return null;

  const fullName = `${employee.first_name} ${employee.last_name ?? ""}`.trim();

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-5xl space-y-6">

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

        {/* Employee Header */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="h-2 bg-[#C96A2B]" />

          <div className="flex flex-col justify-between gap-5 p-6 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#142B45] text-xl font-bold text-white">
                {employee.first_name.charAt(0).toUpperCase()}
                {employee.last_name?.charAt(0).toUpperCase() ?? ""}
              </div>

              <div className="min-w-0">
                <h1 className="break-words text-2xl font-bold text-[#142B45]">
                  {fullName}
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  {employee.job_title}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Employee ID: {employee.employee_code}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  statusStyle[employee.status] ?? "bg-slate-100 text-slate-600"
                }`}
              >
                {statusLabel[employee.status] ?? employee.status}
              </span>

              <Link
                href={`/workforce/${employee.id}/edit`}
                className="inline-flex items-center gap-2 rounded-lg bg-[#C96A2B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#AD5520]"
              >
                <Pencil size={16} />
                Edit
              </Link>

              <button
                type="button"
                onClick={() => setShowDelete(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        </section>

        {/* Error message */}
        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* Information Cards */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

          {/* Personal Information */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
                <User size={20} />
              </div>

              <h2 className="font-semibold text-[#142B45]">
                Personal Information
              </h2>
            </div>

            <div className="space-y-6">
              <InfoItem
                label="Full Name"
                value={fullName}
                icon={User}
              />

              <InfoItem
                label="Email Address"
                value={employee.email ?? ""}
                icon={Mail}
              />

              <InfoItem
                label="Phone Number"
                value={employee.phone}
                icon={Phone}
              />

              <InfoItem
                label="Residential Address"
                value={employee.address ?? ""}
                icon={MapPin}
              />
            </div>
          </section>

          {/* Employment Information */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-lg bg-orange-50 p-2.5 text-[#C96A2B]">
                <BriefcaseBusiness size={20} />
              </div>

              <h2 className="font-semibold text-[#142B45]">
                Employment Information
              </h2>
            </div>

            <div className="space-y-6">
              <InfoItem
                label="Job Title"
                value={employee.job_title}
                icon={BriefcaseBusiness}
              />

              <InfoItem
                label="Department"
                value={employee.department ?? ""}
                icon={Building2}
              />

              <InfoItem
                label="Employment Type"
                value={employee.employment_type.replace("_", " ")}
                icon={User}
              />

              <InfoItem
                label="Joining Date"
                value={
                  employee.joining_date
                    ? new Date(
                        `${employee.joining_date}T00:00:00`
                      ).toLocaleDateString()
                    : ""
                }
                icon={CalendarDays}
              />
            </div>
          </section>

          {/* Project and Site Assignment */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-lg bg-green-50 p-2.5 text-green-700">
                <HardHat size={20} />
              </div>

              <h2 className="font-semibold text-[#142B45]">
                Project & Site Assignment
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <InfoItem
                label="Assigned Project"
                value={
                  project
                    ? `${project.name} (${project.project_code})`
                    : "No project assigned"
                }
                icon={Building2}
              />

              <InfoItem
                label="Assigned Site"
                value={
                  site
                    ? `${site.name} (${site.site_code})`
                    : "No site assigned"
                }
                icon={MapPin}
              />
            </div>
          </section>
        </div>
      </div>

      {/* Delete Confirmation */}
      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-employee-title"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={21} />
            </div>

            <h3
              id="delete-employee-title"
              className="mt-4 text-lg font-semibold text-[#142B45]"
            >
              Delete Employee?
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Are you sure you want to delete {fullName}? This action
              cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDelete(false)}
                disabled={deleting}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}

                {deleting ? "Deleting..." : "Delete Employee"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function EmployeeDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F6F8] text-sm text-slate-500">
          Loading employee details...
        </div>
      }
    >
      <EmployeeDetailsContent />
    </Suspense>
  );
}
