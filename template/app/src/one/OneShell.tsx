// VIVANTIA NOVA ONE app shell (V16): sidebar layout following the template
// admin conventions (src/admin/layout DefaultLayout/Sidebar: bg-muted
// w-72.5 aside, NavLink active classes, mobile overlay + close button),
// bilingual EN/AR RTL via useLang. PLANNED platform prototype — wiring the
// ONE pages into this shell is a follow-up once the wasp build verifies;
// server-side RBAC in every Wasp operation remains the real gate, this
// shell only hides links (medical: Medical Coordinator only; audit:
// audit:read roles only, per src/logistics/rbac.ts).
import {
  ClipboardList,
  FileSignature,
  HardHat,
  LayoutDashboard,
  Menu,
  ScrollText,
  Settings,
  Stethoscope,
  Truck,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { NavLink } from "react-router";
import { useLang } from "../auth/useLang";
import { can, hasPermission, type Role } from "../logistics/rbac";
import logo from "../client/static/vivantia_nova_logo_transparent.svg";
import { shellContent } from "./shellContent";

interface ShellItem {
  key: string;
  to: string;
  icon: typeof LayoutDashboard;
  visible: (role: Role) => boolean;
}

const ITEMS: ShellItem[] = [
  { key: "dashboard", to: "/one", icon: LayoutDashboard, visible: () => true },
  { key: "dispatch", to: "/dispatch", icon: ClipboardList, visible: () => true },
  { key: "driver", to: "/driver", icon: Truck, visible: () => true },
  { key: "contracts", to: "/one/contracts", icon: FileSignature, visible: () => true },
  { key: "construction", to: "/one/construction", icon: HardHat, visible: () => true },
  {
    key: "medical",
    to: "/one/medical",
    icon: Stethoscope,
    visible: (role) => can(role, "medical:read", { actorDivision: null, recordDivision: "MEDICAL", medicalRestricted: true }),
  },
  {
    key: "audit",
    to: "/admin/audit",
    icon: ScrollText,
    visible: (role) => hasPermission(role, "audit:read"),
  },
  { key: "users", to: "/one/users", icon: ScrollText, visible: (role) => role === "OWNER_ADMIN" },
  { key: "settings", to: "/one/settings", icon: Settings, visible: () => true },
];

export function OneShell({
  role,
  children,
}: {
  role: Role;
  children: ReactNode;
}) {
  const [lang, toggleLang] = useLang();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const c = shellContent;
  const items = ITEMS.filter((item) => item.visible(role));

  return (
    <div className="bg-background text-foreground flex min-h-screen">
      <aside
        className={`bg-muted z-9999 absolute top-0 flex h-screen w-72.5 flex-col overflow-y-hidden border-e duration-300 ease-linear lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-6 py-5.5 lg:py-6.5">
          <a href="/" className="flex items-center gap-3">
            <img src={logo} alt="" width={40} />
            <span className="text-sm font-extrabold tracking-[0.14em]">
              {c.brand[lang]}
            </span>
          </a>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label={c.closeSidebar[lang]}
            className="block lg:hidden"
          >
            <X />
          </button>
        </div>
        <div className="no-scrollbar flex flex-col overflow-y-auto duration-300 ease-linear">
          <nav className="mt-5 px-4 py-4 lg:mt-9 lg:px-6" aria-label={c.menu[lang]}>
            <h3 className="text-muted-foreground mb-4 ms-4 text-sm font-semibold">
              {c.menu[lang]}
            </h3>
            <ul className="mb-6 flex flex-col gap-1.5">
              {items.map((item) => (
                <li key={item.key}>
                  <NavLink
                    to={item.to}
                    end={item.to === "/one"}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `text-muted-foreground hover:bg-accent hover:text-accent-foreground group relative flex items-center gap-2.5 rounded-sm px-4 py-2 font-medium duration-300 ease-in-out ${
                        isActive ? "bg-accent text-accent-foreground" : ""
                      }`
                    }
                  >
                    <item.icon size="1.1rem" aria-hidden />
                    {c.items[item.key]?.[lang] ?? item.key}
                  </NavLink>
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground px-4 text-xs leading-relaxed">
              {c.medicalNotice[lang]}
            </p>
          </nav>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-4 border-b px-6 py-4">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label={c.openSidebar[lang]}
            aria-expanded={sidebarOpen}
            className="block lg:hidden"
          >
            <Menu />
          </button>
          <span className="rounded-full border border-[#ebbb66] px-4 py-1.5 text-[13px] font-extrabold tracking-[0.18em] text-[#8a5a12]">
            {c.prototypeBadge[lang]}
          </span>
          <button
            type="button"
            onClick={toggleLang}
            className="ms-auto rounded-full border px-4 py-2 font-bold"
          >
            {c.languageToggle[lang]}
          </button>
        </header>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
