
"use client";

import { useState } from "react";
import { logout } from "@/lib/api";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
  CalendarDays,
  CheckCheck,
  X,
} from "lucide-react";

type NavbarProps = {
  onMenuClick: () => void;
};

export default function Navbar({ onMenuClick }: NavbarProps) {
  const [search, setSearch] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
 const { user, setUser } = useAuth();
const handleSignOut = async () => {
  setProfileOpen(false);
  setUser(null);

  await logout();
};
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "New booking received",
      description: "A new booking has been added.",
      time: "5 minutes ago",
      unread: true,
    },
    {
      id: 2,
      title: "Travel date approaching",
      description: "You have an upcoming travel arrangement.",
      time: "1 hour ago",
      unread: true,
    },
    {
      id: 3,
      title: "Booking confirmed",
      description: "A booking has been confirmed.",
      time: "Yesterday",
      unread: false,
    },
  ]);

  const unreadCount = notifications.filter((item) => item.unread).length;

  const markAllRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, unread: false }))
    );
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
      <div className="flex h-[82px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left */}
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <button
            onClick={onMenuClick}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-[#142B4A] transition hover:bg-slate-50 lg:hidden"
            aria-label="Open navigation"
          >
            <Menu size={21} />
          </button>

          <div className="hidden sm:block">
            <h2 className="text-sm font-bold text-[#142B4A]">
              Welcome back!
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Here's what's happening with your business.
            </p>
          </div>

          {/* Search */}
          <div className="relative ml-auto hidden w-full max-w-[350px] md:block lg:ml-8">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search anything..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Mobile Search */}
          <button
            onClick={() => {
              const searchInput = document.getElementById(
                "mobile-search-input"
              );
              searchInput?.focus();
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 md:hidden"
            aria-label="Search"
          >
            <Search size={20} />
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setProfileOpen(false);
              }}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              aria-label="Notifications"
            >
              <Bell size={19} />

              {unreadCount > 0 && (
                <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
              )}
            </button>

            {notificationsOpen && (
              <>
                <button
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setNotificationsOpen(false)}
                  aria-label="Close notifications"
                />

                <div className="absolute right-0 top-14 z-50 w-[min(350px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 p-4">
                    <div>
                      <h3 className="text-sm font-bold text-[#142B4A]">
                        Notifications
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        {unreadCount} unread notifications
                      </p>
                    </div>

                    <button
                      onClick={markAllRead}
                      className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800"
                    >
                      <CheckCheck size={15} />
                      Mark all read
                    </button>
                  </div>

                  <div className="max-h-[350px] overflow-y-auto">
                    {notifications.map((item) => (
                      <div
                        key={item.id}
                        className={`flex gap-3 border-b border-slate-50 p-4 transition hover:bg-slate-50 ${
                          item.unread ? "bg-blue-50/40" : ""
                        }`}
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                          <CalendarDays size={18} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-[#142B4A]">
                              {item.title}
                            </p>
                            {item.unread && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                            )}
                          </div>

                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            {item.description}
                          </p>

                          <p className="mt-2 text-[10px] text-slate-400">
                            {item.time}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => setNotificationsOpen(false)}
                    className="w-full p-3 text-center text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                  >
                    Close notifications
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Divider */}
          <div className="mx-1 hidden h-9 w-px bg-slate-200 sm:block" />

          {/* Profile */}
          <div className="relative">
            <button
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotificationsOpen(false);
              }}
              className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-50 sm:gap-3 sm:px-2"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#142B4A] text-sm font-bold text-white shadow-sm">
                BH
              </div>

              <div className="hidden text-left sm:block">
                <p className="text-sm font-bold text-[#142B4A]">
                  Administrator
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Admin Account
                </p>
              </div>

              <ChevronDown
                size={16}
                className="hidden text-slate-400 sm:block"
              />
            </button>

            {profileOpen && (
              <>
                <button
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setProfileOpen(false)}
                  aria-label="Close profile menu"
                />

                <div className="absolute right-0 top-14 z-50 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-3">
                    <p className="text-sm font-bold text-[#142B4A]">
                      {user?.email ?? "Account"}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {user?.email ?? ""}
                    </p>
                  </div>

                  <div className="space-y-1 py-2">
                    <button
                      onClick={() => setProfileOpen(false)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 transition hover:bg-slate-50"
                    >
                      <User size={17} />
                      My Profile
                    </button>

                    <button
                      onClick={() => setProfileOpen(false)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 transition hover:bg-slate-50"
                    >
                      <Settings size={17} />
                      Account Settings
                    </button>
                  </div>

                  <div className="border-t border-slate-100 pt-2">
                 <button
  onClick={() => void handleSignOut()}
  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
>
  <LogOut size={17} />
  Sign Out
</button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search */}
      <div className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            id="mobile-search-input"
            type="search"
            placeholder="Search anything..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>
      </div>
    </header>
  );
}
