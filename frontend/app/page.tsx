
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  LayoutDashboard,
  FolderKanban,
  MapPin,
  CalendarDays,
  Users,
  Package,
  Boxes,
  Wallet,
  ShieldCheck,
  FileText,
  Bell,
  Search,
  ChevronDown,
  Plus,
  ArrowUpRight,
  MoreHorizontal,
  HardHat,
  ClipboardList,
  Clock3,
  Menu,
  X,
  Sparkles,
  RefreshCw,
} from "lucide-react";

import {
  getProjects,
  getSites,
  type Project,
  type Site,
} from "@/lib/api";

const navigation = [
  { name: "Overview", icon: LayoutDashboard, href: "/" },
  { name: "Projects", icon: FolderKanban, href: "/projects" },
  { name: "Sites", icon: MapPin, href: "/sites" },
  { name: "Tasks & Schedule", icon: CalendarDays, href: "/tasks" },
  { name: "Workforce", icon: Users, href: "/workforce" },
  { name: "Materials", icon: Package, href: "/materials" },
  { name: "Inventory", icon: Boxes, href: "/inventory" },
  { name: "Finance", icon: Wallet, href: null },
  { name: "Safety", icon: ShieldCheck, href: null },
  { name: "Documents", icon: FileText, href: null },
];

function formatStatus(status: string) {
  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getStatusStyle(status: string) {
  switch (status.toLowerCase()) {
    case "active":
    case "on_track":
      return "bg-emerald-50 text-emerald-700";

    case "completed":
      return "bg-blue-50 text-blue-700";

    case "delayed":
    case "at_risk":
      return "bg-orange-50 text-orange-700";

    case "cancelled":
      return "bg-red-50 text-red-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

export default function Home() {
  const router = useRouter();
  const pathname = usePathname();

  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [sites, setSites] = useState<Site[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activePage =
    navigation.find((item) => item.href === pathname)?.name ??
    (pathname === "/schedule" ? "Tasks & Schedule" : "Overview");

  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [projectData, siteData] = await Promise.all([
        getProjects(),
        getSites(),
      ]);

      setProjects(projectData);
      setSites(siteData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const filteredProjects = useMemo(() => {
    const searchTerm = search.toLowerCase().trim();

    return projects.filter((project) => {
      return (
        project.name.toLowerCase().includes(searchTerm) ||
        project.project_code.toLowerCase().includes(searchTerm) ||
        project.location.toLowerCase().includes(searchTerm)
      );
    });
  }, [projects, search]);

  const activeProjects = projects.filter(
    (project) => project.status.toLowerCase() === "active"
  ).length;

  const activeSites = sites.filter(
    (site) => site.status.toLowerCase() === "active"
  ).length;

  const stats = [
    {
      title: "Total Projects",
      value: loading ? "..." : String(projects.length).padStart(2, "0"),
      subtitle: "Registered construction projects",
      icon: FolderKanban,
      iconColor: "text-blue-600",
      iconBg: "bg-blue-50",
    },
    {
      title: "Active Projects",
      value: loading ? "..." : String(activeProjects).padStart(2, "0"),
      subtitle: "Currently active projects",
      icon: CalendarDays,
      iconColor: "text-orange-600",
      iconBg: "bg-orange-50",
    },
    {
      title: "Total Sites",
      value: loading ? "..." : String(sites.length).padStart(2, "0"),
      subtitle: "Registered construction sites",
      icon: HardHat,
      iconColor: "text-violet-600",
      iconBg: "bg-violet-50",
    },
    {
      title: "Active Sites",
      value: loading ? "..." : String(activeSites).padStart(2, "0"),
      subtitle: "Currently operational sites",
      icon: MapPin,
      iconColor: "text-emerald-600",
      iconBg: "bg-emerald-50",
    },
  ];

  const quickActions = [
    {
      label: "New Project",
      icon: FolderKanban,
      href: "/projects/new",
    },
    {
      label: "Create Task",
      icon: ClipboardList,
      href: "/tasks/new",
    },
    {
      label: "Add Worker",
      icon: Users,
      href: "/workforce/new",
    },
    {
      label: "Add Material",
      icon: Package,
      href: "/materials/new",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-slate-800">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#142B45] text-white transition-transform duration-300 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Brand */}
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C96A2B] text-xl font-bold">
              S
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-wide">
                SiteLink
              </h1>
              <p className="text-[11px] text-slate-300">
                Connect. Manage. Build.
              </p>
            </div>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden"
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-400">
            Main Menu
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.name;

              const classes = `flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm transition-all ${
                active
                  ? "bg-[#C96A2B] font-semibold text-white shadow-lg shadow-orange-950/20"
                  : item.href
                    ? "text-slate-300 hover:bg-white/10 hover:text-white"
                    : "cursor-not-allowed text-slate-500 opacity-60"
              }`;

              if (!item.href) {
                return (
                  <button
                    key={item.name}
                    type="button"
                    disabled
                    title="Coming soon"
                    className={classes}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    {item.name}
                    <span className="ml-auto text-[10px]">
                      Soon
                    </span>
                  </button>
                );
              }

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={classes}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Intelligence card */}
        <div className="mt-auto px-4 pb-5">
          <div className="rounded-xl border border-white/10 bg-white/[0.06] p-4">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles size={17} className="text-orange-400" />
              <p className="text-sm font-semibold">
                SiteLink Intelligence
              </p>
            </div>

            <p className="text-xs leading-5 text-slate-300">
              AI-powered insights for smarter construction decisions.
            </p>

            <p className="mt-3 text-xs font-semibold text-orange-300">
              Coming soon
            </p>
          </div>
        </div>

        {/* User profile */}
        <div className="flex items-center gap-3 border-t border-white/10 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C96A2B] font-bold">
            A
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold">Administrator</p>
            <p className="text-xs text-slate-400">System Admin</p>
          </div>

          <ChevronDown size={16} className="ml-auto text-slate-400" />
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen md:ml-64">

        {/* Header */}
        <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 hover:bg-slate-100 md:hidden"
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-xs text-slate-400">
                Workspace / {activePage}
              </p>

              <h2 className="text-lg font-bold text-[#142B45]">
                {activePage}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            <div className="relative hidden sm:block">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="w-48 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-3 text-sm outline-none focus:border-[#C96A2B] lg:w-64"
              />
            </div>

            <button
              className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Notifications"
            >
              <Bell size={20} />
            </button>

            <div className="hidden h-8 w-px bg-slate-200 sm:block" />

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#142B45] text-sm font-bold text-white">
              A
            </div>
          </div>
        </header>

        <div className="p-5 md:p-8">

          {/* Welcome */}
          <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-[#C96A2B]">
                CONSTRUCTION OPERATIONS
              </p>

              <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#142B45] md:text-3xl">
                Welcome to SiteLink
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Here's what's happening across your projects today.
              </p>
            </div>

            <button
              onClick={() => router.push("/projects/new")}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#C96A2B] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#AD5520]"
            >
              <Plus size={17} />
              New Project
            </button>
          </section>

          {/* Statistics */}
          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">
                      {stat.title}
                    </p>

                    <div
                      className={`rounded-lg p-2.5 ${stat.iconBg} ${stat.iconColor}`}
                    >
                      <Icon size={20} />
                    </div>
                  </div>

                  <div className="mt-5">
                    <p className="text-3xl font-bold tracking-tight text-[#142B45]">
                      {stat.value}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {stat.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Projects */}
          <section className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-bold text-[#142B45]">
                  Projects
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Live project information from your database.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={loadProjects}
                  disabled={loading}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw
                    size={15}
                    className={loading ? "animate-spin" : ""}
                  />
                  Refresh
                </button>

                <Link
                  href="/projects"
                  className="flex items-center gap-1 text-sm font-semibold text-[#C96A2B] hover:underline"
                >
                  View all projects
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-semibold text-red-700">
                  Unable to load projects
                </p>

                <p className="mt-1 break-words text-xs text-red-600">
                  {error}
                </p>

                <button
                  onClick={loadProjects}
                  className="mt-3 text-sm font-semibold text-red-700 underline"
                >
                  Try again
                </button>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <th className="pb-4">Project</th>
                    <th className="pb-4">Category</th>
                    <th className="pb-4">Progress</th>
                    <th className="pb-4">Status</th>
                    <th className="pb-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {!loading &&
                    !error &&
                    filteredProjects.map((project) => (
                      <tr
                        key={project.id}
                        className="border-b border-slate-100 last:border-0"
                      >
                        <td className="py-5">
                          <Link
                            href={`/projects/${project.id}`}
                            className="text-sm font-semibold text-[#142B45] hover:text-[#C96A2B]"
                          >
                            {project.name}
                          </Link>

                          <p className="mt-1 text-xs text-slate-400">
                            {project.project_code} · {project.location}
                          </p>
                        </td>

                        <td className="py-5 text-sm text-slate-500">
                          {formatStatus(project.project_type)}
                        </td>

                        <td className="py-5">
                          <div className="flex items-center gap-3">
                            <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-[#C96A2B]"
                                style={{
                                  width: `${Math.min(
                                    100,
                                    Math.max(0, project.progress_percentage)
                                  )}%`,
                                }}
                              />
                            </div>

                            <span className="text-xs font-semibold text-slate-600">
                              {project.progress_percentage}%
                            </span>
                          </div>
                        </td>

                        <td className="py-5">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                              project.status
                            )}`}
                          >
                            {formatStatus(project.status)}
                          </span>
                        </td>

                        <td className="py-5 text-right">
                          <Link
                            href={`/projects/${project.id}`}
                            className="inline-flex rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-[#C96A2B]"
                            aria-label={`View ${project.name}`}
                          >
                            <MoreHorizontal size={19} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>

              {loading && (
                <div className="py-12 text-center">
                  <RefreshCw
                    size={24}
                    className="mx-auto animate-spin text-[#C96A2B]"
                  />

                  <p className="mt-3 text-sm text-slate-500">
                    Loading projects...
                  </p>
                </div>
              )}

              {!loading && !error && filteredProjects.length === 0 && (
                <div className="py-12 text-center">
                  <FolderKanban
                    size={32}
                    className="mx-auto text-slate-300"
                  />

                  <p className="mt-3 text-sm font-semibold text-slate-600">
                    {projects.length === 0
                      ? "No projects yet"
                      : "No matching projects found"}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {projects.length === 0
                      ? "Your projects will appear here once they are added."
                      : "Try searching with another project name or location."}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Bottom cards */}
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">

            {/* Recent Activity */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-[#142B45]">
                    Recent Activity
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Latest workspace updates
                  </p>
                </div>

                <Clock3 size={19} className="text-slate-400" />
              </div>

              <div className="py-10 text-center">
                <Clock3 size={28} className="mx-auto text-slate-300" />

                <p className="mt-3 text-sm font-medium text-slate-500">
                  No activity available yet
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Activity tracking will appear here once connected.
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold text-[#142B45]">
                Quick Actions
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Common workspace operations
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {quickActions.map((action) => {
                  const Icon = action.icon;

                  if (!action.href) {
                    return (
                      <div
                        key={action.label}
                        className="cursor-not-allowed rounded-xl border border-slate-200 p-4 opacity-50"
                        title="Coming soon"
                      >
                        <Icon
                          size={21}
                          className="text-[#C96A2B]"
                        />

                        <p className="mt-3 text-sm font-semibold text-slate-700">
                          {action.label}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Coming soon
                        </p>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={action.label}
                      href={action.href}
                      className="rounded-xl border border-slate-200 p-4 text-left transition hover:border-orange-300 hover:bg-orange-50"
                    >
                      <Icon
                        size={21}
                        className="text-[#C96A2B]"
                      />

                      <p className="mt-3 text-sm font-semibold text-slate-700">
                        {action.label}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="mt-10 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
            SiteLink · Connect. Manage. Build.
          </footer>
        </div>
      </main>
    </div>
  );
}
