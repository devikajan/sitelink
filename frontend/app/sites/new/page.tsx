
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, LoaderCircle, MapPin } from "lucide-react";

import {
  getProjects,
  createSite,
  type Project,
} from "@/lib/api";

export default function NewSitePage() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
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
    async function loadProjects() {
      try {
        const data = await getProjects();
        setProjects(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load projects."
        );
      } finally {
        setLoadingProjects(false);
      }
    }

    loadProjects();
  }, []);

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
      setError("Please select a project.");
      return;
    }

    try {
      setSubmitting(true);

      await createSite({
        ...formData,
        site_manager: formData.site_manager || null,
        contact_number: formData.contact_number || null,
      });

      router.push("/sites");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create site."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#C96A2B] focus:ring-2 focus:ring-orange-100";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-700";

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-4xl">

        {/* HEADER */}
        <Link
          href="/sites"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#C96A2B]"
        >
          <ArrowLeft size={17} />
          Back to Sites
        </Link>

        <div className="mb-7">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-[#C96A2B]">
            <MapPin size={24} />
          </div>

          <h1 className="text-2xl font-bold text-[#142B45]">
            Create New Site
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Register a construction site and associate it with a project.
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
              Enter the basic details of the construction site.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">

            {/* PROJECT */}
            <div className="md:col-span-2">
              <label className={labelClass}>
                Associated Project <span className="text-red-500">*</span>
              </label>

              <select
                name="project_id"
                value={formData.project_id}
                onChange={handleChange}
                required
                disabled={loadingProjects}
                className={inputClass}
              >
                <option value="">
                  {loadingProjects
                    ? "Loading projects..."
                    : "Select a project"}
                </option>

                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.project_code} — {project.name}
                  </option>
                ))}
              </select>

              {!loadingProjects && projects.length === 0 && (
                <p className="mt-2 text-xs text-red-600">
                  No projects available. Create a project before registering a site.
                </p>
              )}
            </div>

            {/* SITE CODE */}
            <div>
              <label className={labelClass}>
                Site Code <span className="text-red-500">*</span>
              </label>

              <input
                name="site_code"
                value={formData.site_code}
                onChange={handleChange}
                placeholder="e.g. SITE-001"
                required
                maxLength={30}
                className={inputClass}
              />
            </div>

            {/* SITE NAME */}
            <div>
              <label className={labelClass}>
                Site Name <span className="text-red-500">*</span>
              </label>

              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter site name"
                required
                minLength={2}
                maxLength={200}
                className={inputClass}
              />
            </div>

            {/* ADDRESS */}
            <div className="md:col-span-2">
              <label className={labelClass}>
                Site Address <span className="text-red-500">*</span>
              </label>

              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter complete construction site address"
                required
                rows={3}
                className={inputClass}
              />
            </div>

            {/* SITE MANAGER */}
            <div>
              <label className={labelClass}>Site Manager</label>

              <input
                name="site_manager"
                value={formData.site_manager}
                onChange={handleChange}
                placeholder="Enter manager name"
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
                placeholder="Enter contact number"
                maxLength={20}
                className={inputClass}
              />
            </div>

            {/* STATUS */}
            <div className="md:col-span-2">
              <label className={labelClass}>
                Site Status <span className="text-red-500">*</span>
              </label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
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
            <div className="mx-6 mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* ACTIONS */}
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 bg-slate-50 p-6 sm:flex-row">
            <Link
              href="/sites"
              className="rounded-lg border border-slate-200 bg-white px-5 py-3 text-center text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting || loadingProjects || projects.length === 0}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#C96A2B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#AD5520] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Creating Site...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Create Site
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
