
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Building2,
  User,
  Phone,
  CalendarDays,
  Pencil,
  Trash2,
  LoaderCircle,
  AlertCircle,
  X,
  AlertTriangle,
} from "lucide-react";

import {
  getSite,
  getProject,
  deleteSite,
  type Site,
  type Project,
} from "@/lib/api";

function SiteDetailsContent() {
  const params = useParams();
  const router = useRouter();

  const siteId = params.id as string;

  const [site, setSite] = useState<Site | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    async function loadDetails() {
      try {
        setLoading(true);
        setError("");

        const siteData = await getSite(siteId);
        setSite(siteData);

        const projectData = await getProject(siteData.project_id);
        setProject(projectData);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load site details."
        );
      } finally {
        setLoading(false);
      }
    }

    if (siteId) {
      loadDetails();
    }
  }, [siteId]);

  async function handleDelete() {
    if (!site) return;

    try {
      setDeleting(true);
      setDeleteError("");

      await deleteSite(site.id);

      router.push("/sites");
      router.refresh();
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Unable to delete site."
      );
      setDeleting(false);
    }
  }

  function statusStyle(status: string) {
    switch (status) {
      case "active":
        return "bg-green-50 text-green-700";
      case "inactive":
        return "bg-slate-100 text-slate-600";
      case "completed":
        return "bg-blue-50 text-blue-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F6F8]">
        <div className="text-center">
          <LoaderCircle
            size={32}
            className="mx-auto mb-3 animate-spin text-[#C96A2B]"
          />
          <p className="text-sm text-slate-500">
            Loading site details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !site) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F6F8] p-5">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle
            size={36}
            className="mx-auto mb-4 text-red-500"
          />
          <h2 className="font-semibold text-[#142B45]">
            Unable to load site
          </h2>
          <p className="mt-2 text-sm text-red-600">
            {error || "Site not found."}
          </p>
          <Link
            href="/sites"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#142B45] px-4 py-2.5 text-sm text-white"
          >
            <ArrowLeft size={16} />
            Back to Sites
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-6xl">

        {/* BREADCRUMB */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Link href="/" className="hover:text-[#C96A2B]">
            Dashboard
          </Link>
          <span>/</span>
          <Link href="/sites" className="hover:text-[#C96A2B]">
            Sites
          </Link>
          <span>/</span>
          <span className="font-medium text-[#142B45]">
            {site.name}
          </span>
        </div>

        {/* HEADER */}
        <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-[#C96A2B]">
              <MapPin size={27} />
            </div>

            <div>
              <div className="mb-2 flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold text-[#142B45]">
                  {site.name}
                </h1>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(site.status)}`}
                >
                  {site.status}
                </span>
              </div>

              <p className="text-sm text-slate-500">
                Site Code: {site.site_code}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/sites"
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <ArrowLeft size={16} />
              Back
            </Link>

            <Link
              href={`/sites/${site.id}/edit`}
              className="flex items-center gap-2 rounded-lg bg-[#142B45] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#263B53]"
            >
              <Pencil size={16} />
              Edit Site
            </Link>

            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              <Trash2 size={16} />
              Delete Site
            </button>
          </div>
        </div>

        {/* DETAILS */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* MAIN INFORMATION */}
          <div className="space-y-6 lg:col-span-2">

            <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5">
                <h2 className="font-semibold text-[#142B45]">
                  Site Information
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Basic information about this construction site.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-2">
                <DetailItem
                  label="Site Name"
                  value={site.name}
                />

                <DetailItem
                  label="Site Code"
                  value={site.site_code}
                />

                <DetailItem
                  label="Site Manager"
                  value={site.site_manager || "Not assigned"}
                />

                <DetailItem
                  label="Contact Number"
                  value={site.contact_number || "Not provided"}
                />

                <div className="sm:col-span-2">
                  <DetailItem
                    label="Site Address"
                    value={site.address}
                  />
                </div>
              </div>
            </section>

            {/* PROJECT INFORMATION */}
            <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5">
                <h2 className="font-semibold text-[#142B45]">
                  Associated Project
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  The project this construction site belongs to.
                </p>
              </div>

              <div className="p-6">
                {project ? (
                  <Link
                    href={`/projects/${project.id}`}
                    className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 p-4 transition hover:border-[#C96A2B] sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-blue-50 p-3 text-[#142B45]">
                        <Building2 size={23} />
                      </div>

                      <div>
                        <p className="font-semibold text-[#142B45]">
                          {project.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {project.project_code} · {project.location}
                        </p>
                      </div>
                    </div>

                    <span className="text-sm font-medium text-[#C96A2B]">
                      View Project →
                    </span>
                  </Link>
                ) : (
                  <p className="text-sm text-slate-500">
                    Project information is unavailable.
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* SIDE INFORMATION */}
          <div className="space-y-6">

            <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-5">
                <h2 className="font-semibold text-[#142B45]">
                  Site Overview
                </h2>
              </div>

              <div className="space-y-5 p-5">
                <OverviewItem
                  icon={<MapPin size={18} />}
                  label="Site Code"
                  value={site.site_code}
                />

                <OverviewItem
                  icon={<User size={18} />}
                  label="Site Manager"
                  value={site.site_manager || "Not assigned"}
                />

                <OverviewItem
                  icon={<Phone size={18} />}
                  label="Contact"
                  value={site.contact_number || "Not provided"}
                />

                <OverviewItem
                  icon={<CalendarDays size={18} />}
                  label="Created On"
                  value={new Date(site.created_at).toLocaleDateString()}
                />

                <OverviewItem
                  icon={<CalendarDays size={18} />}
                  label="Last Updated"
                  value={new Date(site.updated_at).toLocaleDateString()}
                />
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-semibold text-[#142B45]">
                Operational Status
              </h3>

              <span
                className={`mt-4 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyle(site.status)}`}
              >
                {site.status}
              </span>

              <p className="mt-3 text-xs leading-5 text-slate-500">
                This status represents the current operational state of the site.
              </p>
            </section>
          </div>
        </div>
      </div>

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-5">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle size={23} />
              </div>

              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <h2 className="text-lg font-bold text-[#142B45]">
              Delete Site?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Are you sure you want to delete{" "}
              <strong className="text-slate-700">{site.name}</strong>?
              This action cannot be undone.
            </p>

            {deleteError && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteError("");
                }}
                disabled={deleting}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete Site
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="text-sm font-medium leading-6 text-slate-700">
        {value}
      </p>
    </div>
  );
}

function OverviewItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-slate-50 p-2 text-slate-500">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-400">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-slate-700">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function SiteDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F4F6F8]">
          <p className="text-sm text-slate-500">
            Loading site details...
          </p>
        </main>
      }
    >
      <SiteDetailsContent />
    </Suspense>
  );
}
