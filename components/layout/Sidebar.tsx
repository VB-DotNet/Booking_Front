
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  UserCheck,
  Handshake,
  Plane,
  Hotel,
  Receipt,
  BarChart3,
  Headphones,
  X,
  Compass,
  ChevronRight,
} from "lucide-react";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Bookings", href: "/bookings", icon: CalendarDays },
      { label: "Suppliers", href: "/suppliers", icon: Handshake },
      { label: "Customers", href: "/customers", icon: Users },
      { label: "Delegates", href: "/delegates", icon: UserCheck },
      { label: "Tour Operators", href: "/tour-operators", icon: Plane },
      { label: "Services", href: "/services", icon: Hotel },
    ],
  },
  {
    title: "ANALYTICS",
    items: [
      { label: "Transactions", href: "/transactions", icon: Receipt },
      { label: "Reports", href: "/reports", icon: BarChart3 },
    ],
  },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === href || pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };
const handleNavigation = (
  event: React.MouseEvent<HTMLAnchorElement>,
  href: string,
) => {
  // Ignore modified clicks (new tab, etc.)
  if (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  ) {
    return;
  }

const navigationEvent = new CustomEvent("app:navigate", {
  detail: { href },
  cancelable: true,
});

const allowed = window.dispatchEvent(navigationEvent);

if (!allowed) {
  event.preventDefault();
  return;
}

onClose();
};
  return (
    <>
      {/* Mobile Overlay */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-[#07172C]/60 backdrop-blur-sm
        transition-opacity duration-300 lg:hidden ${
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col
          overflow-hidden text-white
          shadow-[8px_0_35px_rgba(5,20,40,0.16)]
          transition-transform duration-300 ease-in-out
          lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shadow-none
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        style={{
          background:
            "linear-gradient(160deg, #102D50 0%, #0D2747 48%, #102D50 100%)",
        }}
      >
        {/* Decorative Background */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* Blue lighting */}
          <div className="absolute -right-24 top-20 h-64 w-64 rounded-full bg-blue-400/[0.07] blur-[80px]" />

          <div className="absolute -left-20 bottom-20 h-60 w-60 rounded-full bg-blue-500/[0.06] blur-[80px]" />

          {/* Decorative curved lines */}
          <svg
            className="absolute inset-0 h-full w-full opacity-40"
            viewBox="0 0 260 850"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M280 70 C110 120 260 210 130 310 C40 390 220 440 280 500"
              stroke="#31577C"
              strokeWidth="1"
              opacity=".6"
            />
            <path
              d="M290 105 C125 155 275 240 145 340 C55 420 235 470 290 530"
              stroke="#31577C"
              strokeWidth="1"
              opacity=".4"
            />
            <path
              d="M-60 720 C30 680 100 770 180 830 C220 860 260 850 300 810"
              stroke="#D6AD60"
              strokeWidth="0.8"
              opacity=".5"
            />
            <path
              d="M-65 745 C25 705 95 795 175 855"
              stroke="#D6AD60"
              strokeWidth="0.7"
              opacity=".3"
            />
            <path
              d="M270 420 C180 500 250 570 280 640"
              stroke="#31577C"
              strokeWidth="1"
              opacity=".35"
            />
          </svg>
        </div>

        {/* Brand */}
        <div className="relative z-10 flex h-[82px] shrink-0 items-center justify-between px-5">
          <Link
  href="/dashboard"
  onClick={(event) => handleNavigation(event, "/dashboard")}
  className="flex items-center gap-3"
>
            <div className="flex h-[43px] w-[43px] shrink-0 items-center justify-center rounded-full border-[3px] border-[#E8C77F] bg-gradient-to-br from-[#F9E5AC] to-[#D6AD60] text-[#142B4A] shadow-[0_0_15px_rgba(214,173,96,0.18)]">
              <div className="flex h-[33px] w-[33px] items-center justify-center rounded-full border border-[#142B4A]/40">
                <Compass size={22} strokeWidth={2.3} />
              </div>
            </div>

            <div className="leading-none">
              <h1 className="text-[16px] font-extrabold tracking-[0.025em] text-white">
                Nile Crocodile
              </h1>
              <p className="mt-[5px] text-[9px] font-medium uppercase tracking-[0.19em] text-blue-100/75">
                Travel Management
              </p>
            </div>
          </Link>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-blue-100 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="relative z-10 flex-1 overflow-y-auto px-3 pb-3 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {navigation.map((group) => (
            <div key={group.title} className="mb-[23px]">
              <p className="mb-[13px] px-[10px] text-[10px] font-bold tracking-[0.17em] text-blue-200/65">
                {group.title}
              </p>

              <nav className="space-y-[5px]">
                {group.items.map((item) => {
                  const active = isActive(item.href);
                  const Icon = item.icon;

                  return (
                 <Link
  key={item.href}
  href={item.href}
  onClick={(event) => handleNavigation(event, item.href)}
                      className={`
                        group relative flex h-[39px] items-center gap-[12px]
                        rounded-xl px-[12px] text-[13px] font-medium
                        transition-all duration-200
                        ${
                          active
                            ? "bg-gradient-to-r from-[#F7E5B6] via-[#F3D58F] to-[#E9BF6E] text-[#142B4A] shadow-[0_4px_14px_rgba(214,173,96,0.20)]"
                            : "text-blue-50/90 hover:bg-white/[0.08] hover:text-white"
                        }
                      `}
                    >
                      <Icon
                        size={19}
                        strokeWidth={active ? 2.5 : 2}
                        className={
                          active
                            ? "text-[#142B4A]"
                            : "text-blue-100/90 transition-colors group-hover:text-[#E6C47D]"
                        }
                      />

                      <span className="flex-1 whitespace-nowrap">
                        {item.label}
                      </span>

                      {active && (
                        <ChevronRight
                          size={17}
                          strokeWidth={2.7}
                          className="text-[#142B4A]"
                        />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Support Card */}
        <div className="relative z-10 shrink-0 px-3 pb-4">
          <div className="relative overflow-hidden rounded-[18px] border border-white/[0.07] bg-[#24446B]/75 p-4 shadow-[0_8px_25px_rgba(0,0,0,0.12)]">
            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-blue-300/[0.08] blur-2xl" />

            <div className="relative">
              <div className="mb-[10px] flex h-9 w-9 items-center justify-center rounded-full bg-[#D6AD60]/15 text-[#E8C77F]">
                <Headphones size={25} strokeWidth={2.2} />
              </div>

              <p className="text-[13px] font-bold text-white">
                Need assistance?
              </p>

              <p className="mt-[5px] text-[11px] leading-[18px] text-blue-100/85">
                Our support team is here to help you.
              </p>

              <a
                href="mailto:support@bluehorizon.com"
                className="mt-[11px] inline-flex h-[31px] items-center gap-2 rounded-full bg-gradient-to-r from-[#F8E6B8] to-[#E9C477] px-[15px] text-[10px] font-bold text-[#142B4A] shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                Contact Support
                <ChevronRight size={14} strokeWidth={2.5} />
              </a>
            </div>
          </div>

          {/* Version */}
          <div className="mt-[19px] text-center text-[11px] font-medium text-blue-100/75">
            v1.0.0
          </div>
        </div>
      </aside>
    </>
  );
}
