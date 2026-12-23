
"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  LoaderCircle,
  Pencil,
} from "lucide-react";

import {
  getProject,
  updateProject,
  type Project,
} from "@/lib/api";

function EditProjectContent() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    project_code: "",
    name: "",
    description: "",
    project_type: "residential",
    location: "",
    status: "planning",
    start_date: "",
    expected_end_date: "",
    budget: "0",
    progress_percentage: "0",
  });

  useEffect(() => {
    async function loadProject() {
      try {
        setLoading(true);
        const project = await getProject(projectId);

        setForm({
          project_code: project.project_code,
          name: project.name,
          description: project.description || "",
          project_type: project.project_type,
          location: project.location,
          status: project.status,
          start_date: project.start_date || "",
          expected_end_date: project.expected_end_date || "",
          budget: String(project.budget),
          progress_percentage: String(project.progress_percentage),
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load project."
        );
      } finally {
        setLoading(false);
      }
    }

    if (projectId) {
      loadProject();
    }
  }, [projectId]);

  function updateField(
    field: keyof typeof form,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (
      form.start_date &&
      form.expected_end_date &&
      form.expected_end_date < form.start_date
    ) {
      setError("Expected completion date cannot be before the start date.");
      return;
    }

    try {
      setSaving(true);

      await updateProject(projectId, {
        project_code: form.project_code.trim().toUpperCase(),
        name: form.name.trim(),
        description: form.description.trim() || null,
        project_type: form.project_type,
        location: form.location.trim(),
        status: form.status,
        start_date: form.start_date || null,
        expected_end_date: form.expected_end_date || null,
        budget: Number(form.budget),
        progress_percentage: Number(form.progress_percentage),
      });

      router.push(`/projects/${projectId}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update project."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#C96A2B] focus:ring-2 focus:ring-orange-100";

  const labelClass = "text-sm font-semibold text-slate-700";

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F6F8]">
        <div className="text-center">
          <LoaderCircle
            size={28}
            className="mx-auto animate-spin text-[#C96A2B]"
          />
          <p className="mt-3 text-sm text-slate-500">
            Loading project...
          </p>
        </div>
      </main>
    );
  }

  if (error && !form.name) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F6F8] px-5">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="font-semibold text-red-700">
            Unable to load project
          </p>
          <p className="mt-2 text-sm text-slate-500">{error}</p>
          <Link
            href="/projects"
            className="mt-5 inline-block text-sm font-semibold text-[#C96A2B]"
          >
            Back to Projects
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F6F8] px-5 py-8 md:px-10">
      <div className="mx-auto max-w-4xl">
        <Link
          href={`/projects/${projectId}`}
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#C96A2B]"
        >
          <ArrowLeft size={16} />
          Back to Project Details
        </Link>

        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-[#C96A2B]">
            <Pencil size={23} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-[#142B45] md:text-3xl">
              Edit Project
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Update your construction project information.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-8"
        >
          <section>
            <h2 className="text-lg font-bold text-[#142B45]">
              Basic Information
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="project_code">
                  Project Code *
                </label>
                <input
                  id="project_code"
                  required
                  maxLength={30}
                  value={form.project_code}
                  onChange={(e) =>
                    updateField("project_code", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="name">
                  Project Name *
                </label>
                <input
                  id="name"
                  required
                  minLength={2}
                  maxLength={200}
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="project_type">
                  Project Type *
                </label>
                <select
                  id="project_type"
                  value={form.project_type}
                  onChange={(e) =>
                    updateField("project_type", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                  <option value="industrial">Industrial</option>
                </select>
              </div>

              <div>
                <label className={labelClass} htmlFor="location">
                  Project Location *
                </label>
                <input
                  id="location"
                  required
                  minLength={2}
                  maxLength={255}
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass} htmlFor="description">
                  Project Description
                </label>
                <textarea
                  id="description"
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    updateField("description", e.target.value)
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <div className="border-t border-slate-100" />

          <section>
            <h2 className="text-lg font-bold text-[#142B45]">
              Project Timeline
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="start_date">
                  Start Date
                </label>
                <input
                  id="start_date"
                  type="date"
                  value={form.start_date}
                  onChange={(e) =>
                    updateField("start_date", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="expected_end_date">
                  Expected Completion Date
                </label>
                <input
                  id="expected_end_date"
                  type="date"
                  min={form.start_date || undefined}
                  value={form.expected_end_date}
                  onChange={(e) =>
                    updateField("expected_end_date", e.target.value)
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <div className="border-t border-slate-100" />

          <section>
            <h2 className="text-lg font-bold text-[#142B45]">
              Budget & Progress
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="budget">
                  Project Budget
                </label>
                <input
                  id="budget"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={form.budget}
                  onChange={(e) => updateField("budget", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="progress_percentage">
                  Progress (%)
                </label>
                <input
                  id="progress_percentage"
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={form.progress_percentage}
                  onChange={(e) =>
                    updateField("progress_percentage", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="status">
                  Project Status
                </label>
                <select
                  id="status"
                  value={form.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  className={inputClass}
                >
                  <option value="planning">Planning</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="delayed">Delayed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </section>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row">
            <Link
              href={`/projects/${projectId}`}
              className="rounded-lg border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#C96A2B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#AD5520] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
export default function EditProjectPage() {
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
      <EditProjectContent />
    </Suspense>
  );
}
