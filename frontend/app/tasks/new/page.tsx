
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ClipboardList, Save } from "lucide-react";

import {
  createTask,
  getProjects,
  getSites,
  type Project,
  type Site,
  type TaskCreate,
} from "@/lib/api";

export default function NewTaskPage() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [sites, setSites] = useState<Site[]>([]);

  const [loadingData, setLoadingData] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    project_id: "",
    site_id: "",
    assigned_to: "",
    priority: "medium",
    status: "todo",
    start_date: "",
    due_date: "",
  });

  useEffect(() => {
    async function loadData() {
      try {
        setLoadingData(true);

        const [projectData, siteData] = await Promise.all([
          getProjects(0, 100),
          getSites(0, 100),
        ]);

        setProjects(projectData);
        setSites(siteData);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load project and site information."
        );
      } finally {
        setLoadingData(false);
      }
    }

    loadData();
  }, []);

  const filteredSites = useMemo(() => {
    return sites.filter(
      (site) => site.project_id === formData.project_id
    );
  }, [sites, formData.project_id]);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "project_id") {
      setFormData((previous) => ({
        ...previous,
        project_id: value,
        site_id: "",
      }));
    }
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    if (!formData.project_id) {
      setError("Please select a project.");
      return;
    }

    if (
      formData.start_date &&
      formData.due_date &&
      formData.due_date < formData.start_date
    ) {
      setError("Due date cannot be before the start date.");
      return;
    }

    const taskData: TaskCreate = {
      title: formData.title.trim(),
      description: formData.description.trim() || null,
      project_id: formData.project_id,
      site_id: formData.site_id || null,
      assigned_to: formData.assigned_to.trim() || null,
      priority: formData.priority as TaskCreate["priority"],
      status: formData.status as TaskCreate["status"],
      start_date: formData.start_date || null,
      due_date: formData.due_date || null,
    };

    try {
      setSubmitting(true);

      await createTask(taskData);

      router.push("/tasks");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create task."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#C96A2B] focus:ring-2 focus:ring-orange-100";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-700";

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-4xl space-y-6">

        {/* Header */}
        <div>
          <Link
            href="/tasks"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#C96A2B]"
          >
            <ArrowLeft size={16} />
            Back to Tasks
          </Link>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-100 p-3">
              <ClipboardList size={24} className="text-[#C96A2B]" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[#142B45]">
                Create New Task
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Add and assign a construction task to a project.
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-8"
        >
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Task Information */}
          <section>
            <h2 className="mb-5 border-b border-slate-100 pb-3 font-semibold text-[#142B45]">
              Task Information
            </h2>

            <div className="space-y-5">
              <div>
                <label className={labelClass}>
                  Task Title <span className="text-red-500">*</span>
                </label>

                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Complete foundation work"
                  required
                  minLength={2}
                  maxLength={200}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the task and its requirements..."
                  rows={4}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Project and Site */}
          <section>
            <h2 className="mb-5 border-b border-slate-100 pb-3 font-semibold text-[#142B45]">
              Project Assignment
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Project <span className="text-red-500">*</span>
                </label>

                <select
                  name="project_id"
                  value={formData.project_id}
                  onChange={handleChange}
                  required
                  disabled={loadingData}
                  className={inputClass}
                >
                  <option value="">
                    {loadingData ? "Loading projects..." : "Select a project"}
                  </option>

                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name} ({project.project_code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Construction Site
                </label>

                <select
                  name="site_id"
                  value={formData.site_id}
                  onChange={handleChange}
                  disabled={!formData.project_id || loadingData}
                  className={inputClass}
                >
                  <option value="">
                    {formData.project_id
                      ? "Select a site (optional)"
                      : "Select a project first"}
                  </option>

                  {filteredSites.map((site) => (
                    <option key={site.id} value={site.id}>
                      {site.name} ({site.site_code})
                    </option>
                  ))}
                </select>

                {formData.project_id && filteredSites.length === 0 && (
                  <p className="mt-2 text-xs text-slate-500">
                    No sites are registered for this project.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Assignment */}
          <section>
            <h2 className="mb-5 border-b border-slate-100 pb-3 font-semibold text-[#142B45]">
              Responsibility & Priority
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div>
                <label className={labelClass}>
                  Assigned To
                </label>

                <input
                  name="assigned_to"
                  value={formData.assigned_to}
                  onChange={handleChange}
                  placeholder="Team member name"
                  maxLength={150}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Priority
                </label>

                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Status
                </label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="blocked">Blocked</option>
                </select>
              </div>
            </div>
          </section>

          {/* Schedule */}
          <section>
            <h2 className="mb-5 border-b border-slate-100 pb-3 font-semibold text-[#142B45]">
              Task Schedule
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Start Date
                </label>

                <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Due Date
                </label>

                <input
                  type="date"
                  name="due_date"
                  value={formData.due_date}
                  onChange={handleChange}
                  min={formData.start_date || undefined}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Actions */}
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row">
            <Link
              href="/tasks"
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-center text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting || loadingData || projects.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C96A2B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#AD5520] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={17} />
              {submitting ? "Creating Task..." : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
