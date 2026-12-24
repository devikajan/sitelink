
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  RefreshCw,
  ClipboardList,
} from "lucide-react";

import {
  getTasks,
  getProjects,
  type Task,
  type Project,
} from "@/lib/api";

const statusColors: Record<string, string> = {
  todo: "bg-slate-200 text-slate-700 border-slate-300",
  in_progress: "bg-blue-100 text-blue-700 border-blue-200",
  completed: "bg-green-100 text-green-700 border-green-200",
  blocked: "bg-red-100 text-red-700 border-red-200",
};

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(value: string): string {
  if (!value) return "Select a date";

  return parseDate(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default function SchedulePage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Deterministic initial values prevent hydration errors.
  const [currentDate, setCurrentDate] = useState("2026-01-01");
  const [selectedDate, setSelectedDate] = useState("2026-01-01");
  const [todayKey, setTodayKey] = useState("");

  const [projectFilter, setProjectFilter] = useState("all");
  const [dateInitialized, setDateInitialized] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [taskData, projectData] = await Promise.all([
        getTasks(0, 100),
        getProjects(0, 100),
      ]);

      setTasks(taskData);
      setProjects(projectData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load schedule data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initialize today's date only after the component mounts.
  useEffect(() => {
    const today = new Date();
    const todayValue = dateKey(today);

    setCurrentDate(todayValue);
    setSelectedDate(todayValue);
    setTodayKey(todayValue);
    setDateInitialized(true);

    loadData();
  }, [loadData]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(
      (task) =>
        projectFilter === "all" ||
        task.project_id === projectFilter
    );
  }, [tasks, projectFilter]);

  const projectNames = useMemo(
    () =>
      new Map(
        projects.map((project) => [project.id, project.name])
      ),
    [projects]
  );

  // Convert the date string into a Date object for calendar calculations.
  const currentMonthDate = parseDate(currentDate);

  const firstDay = new Date(
    currentMonthDate.getFullYear(),
    currentMonthDate.getMonth(),
    1
  );

  const calendarStart = new Date(firstDay);
  calendarStart.setDate(firstDay.getDate() - firstDay.getDay());

  const calendarDays = Array.from({ length: 42 }, (_, index) => {
    const day = new Date(calendarStart);
    day.setDate(calendarStart.getDate() + index);
    return day;
  });

  function getTasksForDate(date: Date) {
    const key = dateKey(date);

    return filteredTasks.filter(
      (task) =>
        task.start_date === key ||
        task.due_date === key
    );
  }

  const selectedTasks = filteredTasks.filter(
    (task) =>
      task.start_date === selectedDate ||
      task.due_date === selectedDate
  );

  const overdueTasks = filteredTasks.filter(
    (task) =>
      task.due_date !== null &&
      todayKey !== "" &&
      task.due_date < todayKey &&
      task.status !== "completed"
  );

  const scheduledTasks = filteredTasks.filter(
    (task) => task.start_date || task.due_date
  );

  function changeMonth(direction: number) {
    const nextMonth = new Date(
      currentMonthDate.getFullYear(),
      currentMonthDate.getMonth() + direction,
      1
    );

    setCurrentDate(dateKey(nextMonth));
  }

  function goToToday() {
    const today = new Date();
    const todayValue = dateKey(today);

    setCurrentDate(todayValue);
    setSelectedDate(todayValue);
    setTodayKey(todayValue);
  }

  return (
    <main className="min-h-screen bg-[#F4F6F8] p-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[#C96A2B]">
              Project Operations
            </p>

            <h1 className="mt-1 text-2xl font-bold text-[#142B45]">
              Schedule Calendar
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Monitor construction activities and project deadlines.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={loadData}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              href="/tasks/new"
              className="rounded-lg bg-[#C96A2B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#AD5520]"
            >
              + Add Task
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total Tasks</p>
            <p className="mt-2 text-3xl font-bold text-[#142B45]">
              {loading ? "..." : filteredTasks.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Scheduled Tasks</p>
            <p className="mt-2 text-3xl font-bold text-blue-600">
              {loading ? "..." : scheduledTasks.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Overdue Tasks</p>
            <p className="mt-2 text-3xl font-bold text-red-600">
              {loading ? "..." : overdueTasks.length}
            </p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Calendar */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

          {/* Calendar Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-orange-50 p-2.5">
                <CalendarDays
                  size={22}
                  className="text-[#C96A2B]"
                />
              </div>

              <h2 className="text-xl font-bold text-[#142B45]">
                {currentMonthDate.toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric",
                })}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={projectFilter}
                onChange={(event) => {
                  setProjectFilter(event.target.value);

                  if (todayKey) {
                    setSelectedDate(todayKey);
                  }
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="all">All Projects</option>

                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>

              <button
                onClick={goToToday}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Today
              </button>

              <button
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
                className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 border-b border-slate-100 px-5 py-3">
            {[
              ["To Do", "bg-slate-400"],
              ["In Progress", "bg-blue-500"],
              ["Completed", "bg-green-500"],
              ["Blocked", "bg-red-500"],
            ].map(([label, color]) => (
              <div key={label} className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                <span className="text-xs text-slate-500">{label}</span>
              </div>
            ))}
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
              (day) => (
                <div
                  key={day}
                  className="py-3 text-center text-xs font-semibold uppercase text-slate-500"
                >
                  {day}
                </div>
              )
            )}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7">
            {calendarDays.map((day) => {
              const key = dateKey(day);
              const dayTasks = getTasksForDate(day);

              const isCurrentMonth =
                day.getMonth() === currentMonthDate.getMonth();

              const isToday = key === todayKey;
              const isSelected = key === selectedDate;

              return (
                <button
                  key={key}
                  onClick={() => setSelectedDate(key)}
                  className={`min-h-[105px] border-b border-r border-slate-100 p-2 text-left transition hover:bg-orange-50/50 md:min-h-[125px] ${
                    !isCurrentMonth
                      ? "bg-slate-50/70"
                      : "bg-white"
                  } ${
                    isSelected
                      ? "bg-orange-50 ring-2 ring-inset ring-[#C96A2B]"
                      : ""
                  }`}
                >
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                      isToday
                        ? "bg-[#142B45] text-white"
                        : isCurrentMonth
                          ? "text-slate-700"
                          : "text-slate-300"
                    }`}
                  >
                    {day.getDate()}
                  </span>

                  <div className="mt-2 space-y-1">
                    {dayTasks.slice(0, 3).map((task) => (
                      <Link
                        key={`${task.id}-${key}`}
                        href={`/tasks/${task.id}`}
                        onClick={(event) => event.stopPropagation()}
                        className={`block truncate rounded border px-1.5 py-1 text-left text-[10px] font-medium md:text-xs ${
                          statusColors[task.status] || statusColors.todo
                        }`}
                        title={task.title}
                      >
                        {task.title}
                      </Link>
                    ))}

                    {dayTasks.length > 3 && (
                      <p className="px-1 text-[10px] font-medium text-slate-500">
                        +{dayTasks.length - 3} more
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {loading && (
            <div className="border-t border-slate-100 p-4 text-center text-sm text-slate-500">
              Loading calendar...
            </div>
          )}
        </section>

        {/* Selected Date Details */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="font-semibold text-[#142B45]">
              Tasks on{" "}
              {dateInitialized
                ? formatDate(selectedDate)
                : "Loading date..."}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {selectedTasks.length} scheduled task(s)
            </p>
          </div>

          {selectedTasks.length === 0 ? (
            <div className="py-8 text-center">
              <ClipboardList
                size={32}
                className="mx-auto text-slate-300"
              />

              <p className="mt-3 text-sm text-slate-500">
                No tasks scheduled for this date.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedTasks.map((task) => (
                <Link
                  key={task.id}
                  href={`/tasks/${task.id}`}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-slate-100 p-4 transition hover:border-orange-200 hover:bg-orange-50/30 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-semibold text-[#142B45]">
                      {task.title}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {projectNames.get(task.project_id) || "Unknown project"}
                      {" · "}
                      {task.assigned_to || "Unassigned"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`rounded-full border px-2.5 py-1 font-semibold ${
                        statusColors[task.status] || statusColors.todo
                      }`}
                    >
                      {task.status.replace("_", " ")}
                    </span>

                    <span className="text-slate-400">
                      {task.start_date === selectedDate
                        ? "Start date"
                        : "Due date"}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
