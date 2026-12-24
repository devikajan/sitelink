
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, ClipboardList } from "lucide-react";

import {
  getTask,
  getProjects,
  getSites,
  updateTask,
  type Project,
  type Site,
  type Task,
  type TaskUpdate,
} from "@/lib/api";

function EditTaskForm() {
  const params = useParams();
  const router = useRouter();

  const taskId = params.id as string;

  const [task, setTask] = useState<Task | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [sites, setSites] = useState<Site[]>([]);

  const [loading, setLoading] = useState(true);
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
        setLoading(true);
        setError("");

        const [taskData, projectData, siteData] = await Promise.all([
          getTask(taskId),
          getProjects(0, 100),
          getSites(0, 100),
        ]);

        setTask(taskData);
        setProjects(projectData);
        setSites(siteData);

        setFormData({
          title: taskData.title,
          description: taskData.description || "",
          project_id: taskData.project_id,
          site_id: taskData.site_id || "",
          assigned_to: taskData.assigned_to || "",
          priority: taskData.priority,
          status: taskData.status,
          start_date: taskData.start_date || "",
          due_date: taskData.due_date || "",
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load task information."
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [taskId]);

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

    if (name === "project_id") {
      setFormData((previous) => ({
        ...previous,
        project_id: value,
        site_id: "",
      }));
      return;
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    if (
      formData.start_date &&
      formData.due_date &&
      formData.due_date < formData.start_date
    ) {
      setError("Due date cannot be before the start date.");
      return;
    }

    const taskData: TaskUpdate = {
      title: formData.title.trim(),
      description: formData.description.trim() || null,
      project_id: formData.project_id,
      site_id: formData.site_id || null,
      assigned_to: formData.assigned_to.trim() || null,
      priority: formData.priority as TaskUpdate["priority"],
      status: formData.status as TaskUpdate["status"],
      start_date: formData.start_date || null,
      due_date: formData.due_date || null,
    };

    try {
      setSubmitting(true);

      await updateTask(taskId, taskData);

      router.push(`/tasks/${taskId}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update task."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#C96A2B] focus:ring-2 focus:ring-orange-100";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-700";

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F4F6F8] p-8">
        <div className="mx-auto max-w-4xl rounded-xl bg-white p-12 text-center text-slate-500">
          Loading task information...
        </div>
      </main>
    );
  }

  if (!task && error) {
    return (
      <main className="min-h-screen bg-[#F4F6F8] p-8">
        <div className="mx-auto max-w-4xl rounded-xl bg-white p-8">
          <p className="text-sm text-red-600">{error}</p>
          <Link
            href="/tasks"
            className="mt-4 inline-block text-sm text-[#C96A2B]"
          >
            Back to Tasks
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-4xl space-y-6">

        <div>
          <Link
            href={`/tasks/${taskId}`}
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#C96A2B]"
          >
            <ArrowLeft size={16} />
            Back to Task Details
          </Link>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-100 p-3">
              <ClipboardList size={24} className="text-[#C96A2B]" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[#142B45]">
                Edit Task
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Update task details, assignment and schedule.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-8"
        >
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <section>
            <h2 className="mb-5 border-b border-slate-100 pb-3 font-semibold text-[#142B45]">
              Task Information
            </h2>

            <div className="space-y-5">
              <div>
                <label className={labelClass}>
                  Task Title *
                </label>

                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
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
                  rows={4}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-5 border-b border-slate-100 pb-3 font-semibold text-[#142B45]">
              Project Assignment
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Project *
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
                  disabled={!formData.project_id}
                  className={inputClass}
                >
                  <option value="">No site assigned</option>

                  {filteredSites.map((site) => (
                    <option key={site.id} value={site.id}>
                      {site.name} ({site.site_code})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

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

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row">
            <Link
              href={`/tasks/${taskId}`}
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-center text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting || projects.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C96A2B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#AD5520] disabled:opacity-50"
            >
              <Save size={17} />
              {submitting ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function EditTaskPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F4F6F8] p-8">
          <div className="mx-auto max-w-4xl rounded-xl bg-white p-12 text-center text-slate-500">
            Loading edit page...
          </div>
        </main>
      }
    >
      <EditTaskForm />
    </Suspense>
  );
}
