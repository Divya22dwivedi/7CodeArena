import { NavLink } from "react-router";
import {
  Award,
  BookOpen,
  LayoutDashboard,
  ShieldCheck,
  Sliders,
  Sparkles,
} from "lucide-react";
import { getCertifyApiMode } from "../../utils/certifyApi";

const NAV_ITEMS = [
  { to: "/certify", label: "Catalog", icon: BookOpen, end: true },
  { to: "/certify/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/certify/certificates", label: "Certificates", icon: Award },
  { to: "/certify/verify", label: "Verify", icon: ShieldCheck },
  { to: "/admin/certify", label: "Admin", icon: Sliders },
];

export default function CertifyNav({ breadcrumb }) {
  const mode = getCertifyApiMode();

  return (
    <div className="border-b border-slate-200 bg-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <NavLink
            to="/certify"
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-bold tracking-wider text-cyan-300 uppercase ring-1 ring-cyan-400/30"
          >
            <Sparkles className="h-3.5 w-3.5" />
            7CodeArena Certify
          </NavLink>

          {breadcrumb && (
            <span className="text-xs font-medium text-slate-400">
              / {breadcrumb}
            </span>
          )}
        </div>

        <nav className="flex flex-wrap items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-white text-slate-950 shadow-sm"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </NavLink>
            );
          })}

          <span
            title={
              mode === "live"
                ? "Connected to /certify backend API"
                : "Running on frontend preview store (ready for /certify API)"
            }
            className={`ml-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              mode === "live"
                ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30"
                : "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                mode === "live" ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
            {mode === "live" ? "Live API" : "Frontend Preview"}
          </span>
        </nav>
      </div>
    </div>
  );
}
