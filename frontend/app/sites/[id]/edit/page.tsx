
"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  LoaderCircle,
  Pencil,
  AlertCircle,
} from "lucide-react";

import {
  getSite,
  getProjects,
  updateSite,
  type Project,
  type Site,
} from "@/lib/api";

function EditSiteContent() {
  const params = useParams();
  const router = useRouter();

  const siteId = params.id as string;

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    project_id: "",
    site_code: "",
    name: "",
    address: "",
    site_manager: "",
    contact_number: "",
    status: "active",
  });

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const [site, projectList] = await Promise.all([
          getSite(siteId),
          getProjects(),
        ]);

        setProjects(projectList);

        setFormData({
          project_id: site.project_id,
          site_code: site.site_code,
          name: site.name,
          address: site.address,
          site_manager: site.site_manager || "",
          contact_number: site.contact_number || "",
          status: site.status,
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load site information."
        );
      } finally {
        setLoading(false);
      }
    }

    if (siteId) {
      loadData();
    }
  }, [siteId]);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!formData.project_id) {
      setError("Please select an associated project.");
      return;
    }

    try {
      setSubmitting(true);

      await updateSite(siteId, {
        ...formData,
        site_manager: formData.site_manager || null,
        contact_number: formData.contact_number || null,
      });

      router.push(`/sites/${siteId}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update site."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#C96A2B] focus:ring-2 focus:ring-orange-100";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-700";

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F6F8]">
        <div className="text-center">
          <LoaderCircle
            size={30}
            className="mx-auto mb-3 animate-spin text-[#C96A2B]"
          />
          <p className="text-sm text-slate-500">
            Loading site information...
          </p>
        </div>
      </main>
    );
  }

  if (error && !formData.site_code) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F6F8] p-5">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle
            size={34}
            className="mx-auto mb-3 text-red-500"
          />
          <h2 className="font-semibold text-[#142B45]">
            Unable to load site
          </h2>
          <p className="mt-2 text-sm text-red-600">{error}</p>
          <Link
            href="/sites"
            className="mt-5 inline-block rounded-lg bg-[#142B45] px-4 py-2.5 text-sm text-white"
          >
            Back to Sites
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-4xl">

        {/* HEADER */}
        <Link
          href={`/sites/${siteId}`}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#C96A2B]"
        >
          <ArrowLeft size={17} />
          Back to Site Details
        </Link>

        <div className="mb-7">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-[#C96A2B]">
            <Pencil size={23} />
          </div>

          <h1 className="text-2xl font-bold text-[#142B45]">
            Edit Site
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Update the construction site information.
          </p>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="border-b border-slate-100 p-6">
            <h2 className="font-semibold text-[#142B45]">
              Site Information
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Modify the details below and save your changes.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">

            {/* PROJECT */}
            <div className="md:col-span-2">
              <label className={labelClass}>
                Associated Project *
              </label>

              <select
                name="project_id"
                value={formData.project_id}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="">Select a project</option>

                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.project_code} — {project.name}
                  </option>
                ))}
              </select>
            </div>

            {/* SITE CODE */}
            <div>
              <label className={labelClass}>Site Code *</label>
              <input
                name="site_code"
                value={formData.site_code}
                onChange={handleChange}
                required
                minLength={2}
                maxLength={30}
                className={inputClass}
              />
            </div>

            {/* SITE NAME */}
            <div>
              <label className={labelClass}>Site Name *</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                minLength={2}
                maxLength={200}
                className={inputClass}
              />
            </div>

            {/* ADDRESS */}
            <div className="md:col-span-2">
              <label className={labelClass}>Site Address *</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
                minLength={2}
                rows={3}
                className={inputClass}
              />
            </div>

            {/* MANAGER */}
            <div>
              <label className={labelClass}>Site Manager</label>
              <input
                name="site_manager"
                value={formData.site_manager}
                onChange={handleChange}
                maxLength={150}
                className={inputClass}
              />
            </div>

            {/* CONTACT */}
            <div>
              <label className={labelClass}>Contact Number</label>
              <input
                name="contact_number"
                type="tel"
                value={formData.contact_number}
                onChange={handleChange}
                maxLength={20}
                className={inputClass}
              />
            </div>

            {/* STATUS */}
            <div className="md:col-span-2">
              <label className={labelClass}>Site Status *</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <div className="mx-6 mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              <AlertCircle size={18} className="shrink-0" />
              {error}
            </div>
          )}

          {/* ACTIONS */}
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 bg-slate-50 p-6 sm:flex-row">
            <Link
              href={`/sites/${siteId}`}
              className="rounded-lg border border-slate-200 bg-white px-5 py-3 text-center text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#C96A2B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#AD5520] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function EditSitePage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F4F6F8]">
          <p className="text-sm text-slate-500">
            Loading edit form...
          </p>
        </main>
      }
    >
      <EditSiteContent />
    </Suspense>
  );
}
