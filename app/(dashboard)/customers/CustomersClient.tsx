"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Users,
  Phone,
  Mail,
  Landmark,
  Pencil,
  Trash2,
  Eye,
  X,
  ChevronDown,
  UserCheck,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

type BookerItem = {
  id?: string;
  name: string;
  email: string;
  phoneNumber: string;
  isActive?: boolean;
};

type BankDetails = {
  name: string;
  branch: string;
  accountNumber: string;
};

type Customer = {
  id: string;
  name: string;
  phoneNumber: string;
  email: string;
  bank: BankDetails;
  bookers: BookerItem[];
  createdAt: string;
};

type ApiBooker = {
  id?: string;
  name?: string | null;
  phone?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  isActive?: boolean;
};

type ApiClient = {
  id?: string;
  companyName?: string | null;
  name?: string | null;
  phone?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  bankAccountNumber?: string | null;
  bankName?: string | null;
  branchName?: string | null;
  bank?: Partial<BankDetails> | null;
  bookers?: ApiBooker[] | null;
  createdAt?: string | null;
};

const EMPTY_BOOKER: BookerItem = { name: "", email: "", phoneNumber: "" };

const formatDate = (date: string) => {
  if (!date) return "—";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
};

function normalizeApiClient(raw: ApiClient): Customer {
  const bankObj = raw.bank ?? {};
  const rawBookers = Array.isArray(raw.bookers) ? raw.bookers : [];

  const bookers: BookerItem[] =
    rawBookers.length > 0
      ? rawBookers.map((b) => ({
          id: b.id,
          name: String(b.name ?? ""),
          email: String(b.email ?? ""),
          phoneNumber: String(b.phone ?? b.phoneNumber ?? ""),
          isActive: b.isActive,
        }))
      : [{ ...EMPTY_BOOKER }];

  return {
    id: String(raw.id ?? ""),
    name: String(raw.companyName ?? raw.name ?? ""),
    phoneNumber: String(raw.phone ?? raw.phoneNumber ?? ""),
    email: String(raw.email ?? ""),
    bank: {
      name: String(raw.bankName ?? bankObj.name ?? ""),
      branch: String(raw.branchName ?? bankObj.branch ?? ""),
      accountNumber: String(
        raw.bankAccountNumber ?? bankObj.accountNumber ?? "",
      ),
    },
    bookers,
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
  };
}

function Modal({
  children,
  onClose,
  title,
  description,
  wide = false,
}: {
  children: React.ReactNode;
  onClose: () => void;
  title: string;
  description: string;
  wide?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B1C32]/50 p-4 backdrop-blur-sm">
      <div
        className={`max-h-[90vh] w-full ${
          wide ? "max-w-2xl" : "max-w-lg"
        } overflow-hidden rounded-2xl bg-white shadow-2xl`}
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-[#142B4A]">{title}</h2>
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close dialog"
          >
            <X size={19} />
          </button>
        </div>

        <div className="max-h-[calc(90vh-100px)] overflow-y-auto p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function CustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [bankFilter, setBankFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest" | "name">(
    "newest",
  );

  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadCustomers = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await apiRequest<ApiClient[]>("/clients", {
        method: "GET",
      });
      const list = Array.isArray(data) ? data.map(normalizeApiClient) : [];
      setCustomers(list);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to load customers.";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  const availableBanks = useMemo(() => {
    const names = customers.map((c) => c.bank.name.trim()).filter(Boolean);
    return [...new Set(names)].sort((a, b) => a.localeCompare(b));
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const query = search.toLowerCase().trim();

    let result = customers.filter((customer) => {
      const matchesSearch =
        !query ||
        customer.name.toLowerCase().includes(query) ||
        customer.phoneNumber.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query) ||
        customer.bank.name.toLowerCase().includes(query) ||
        customer.bank.accountNumber.toLowerCase().includes(query) ||
        customer.bookers.some(
          (b) =>
            b.name.toLowerCase().includes(query) ||
            b.phoneNumber.toLowerCase().includes(query) ||
            b.email.toLowerCase().includes(query),
        );

      const matchesBank =
        bankFilter === "all" || customer.bank.name === bankFilter;

      return matchesSearch && matchesBank;
    });

    if (sortOrder === "name") {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOrder === "oldest") {
      result = [...result].sort((a, b) =>
        a.createdAt.localeCompare(b.createdAt),
      );
    } else {
      result = [...result].sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt),
      );
    }

    return result;
  }, [customers, search, bankFilter, sortOrder]);

  const clearFilters = () => {
    setSearch("");
    setBankFilter("all");
    setSortOrder("newest");
  };

  const hasFilters = Boolean(search || bankFilter !== "all");

  const openViewPage = (customer: Customer) => {
    router.push(
      `/customers/${encodeURIComponent(customer.id)}/edit?mode=view&readonly=true`,
    );
  };

  const openEditPage = (customer: Customer) => {
    router.push(`/customers/${encodeURIComponent(customer.id)}/edit?mode=edit`);
  };

  const deleteCustomer = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await apiRequest(`/clients/${deleteTarget.id}`, {
        method: "DELETE",
      });
      toast.success(`${deleteTarget.name} has been deleted.`);
      setDeleteTarget(null);
      await loadCustomers();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete customer.";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F1F5F9] pb-10">
      <header className="relative isolate h-[200px] overflow-hidden">
        {/* Desktop airplane background */}
        <div
          className="absolute inset-0 z-0 hidden bg-cover bg-center bg-no-repeat sm:block"
          style={{
            backgroundImage: "url('/images/Plane.png')",
            backgroundPosition: "center 50%",
          }}
        />

        {/* Mobile airplane background - preserve image proportions */}
        <div
          className="absolute inset-0 z-0 bg-repeat-x bg-no-repeat sm:hidden"
          style={{
            backgroundImage: "url('/images/Plane.png')",
            backgroundPosition: "right center",
            backgroundSize: "auto 100%",
          }}
        />

        {/* Blue readability overlay */}
        <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#EAF5FF]/70 via-[#DCEEFF]/35 to-transparent sm:from-[#EAF5FF]/55 sm:via-[#DCEEFF]/15" />

        {/* Gold decorative curve */}
        <img
          src="/images/curve7.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[140px] w-full object-fill"
        />

        {/* Header content */}
        <div className="relative z-10 flex h-full items-center px-4 sm:px-8 lg:px-10">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            {/* Icon */}
            <div className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full border border-[#E8C77F] bg-gradient-to-br from-[#F8E6B5] to-[#D6AD60] text-[#142B4A] shadow-lg sm:h-[58px] sm:w-[58px]">
              <Users size={25} strokeWidth={2.4} />
            </div>

            {/* Title */}
            <div className="min-w-0">
              <div className="mb-1.5 flex items-center gap-2 text-[10px] font-medium text-[#506C91] sm:text-[11px]">
                <span>Dashboard</span>
                <span>/</span>
                <span className="font-semibold text-[#2563EB]">Customers</span>
              </div>

              <h1 className="text-xl font-extrabold leading-tight tracking-tight text-[#142B4A] sm:text-[27px]">
                Customers Management
              </h1>

              <p className="mt-1 max-w-[280px] text-[11px] font-medium leading-relaxed text-[#405A7D] sm:max-w-none sm:text-[13px]">
                Manage customer profiles, bank accounts, and bookers.
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto -mt-8 w-full max-w-[1600px] space-y-6 px-4 pb-7 pt-0 sm:px-6 lg:px-8">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="relative isolate flex flex-col justify-between gap-5 overflow-hidden bg-[#142B4A] px-6 py-6 text-white shadow-lg sm:flex-row sm:items-center sm:px-8 sm:py-6">
            {/* Decorative Background */}
            <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/[0.04]" />
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border border-white/[0.06]" />
            <div className="pointer-events-none absolute bottom-0 left-1/3 h-32 w-64 rounded-full bg-blue-500/10 blur-3xl" />

            <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                  Customer Directory
                </h2>

                <p className="mt-2 text-sm leading-6 text-blue-100/75">
                  Browse and manage registered customers, banks, and bookers.
                </p>

                <div className="mt-3 inline-flex items-center gap-2">
                  <Users size={15} className="text-[#E8C77F]" />
                  <span className="text-xs font-semibold text-[#E8C77F]">
                    {filteredCustomers.length} of {customers.length}{" "}
                    {customers.length === 1 ? "customer" : "customers"}
                  </span>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex shrink-0 items-center gap-3 sm:justify-end">
              <Link
                href="/customers/new"
                className="group inline-flex h-[46px] items-center justify-center gap-2.5 rounded-xl border border-blue-400/30 bg-gradient-to-r from-[#3478F6] to-[#1D4ED8] px-6 text-sm font-bold text-white shadow-[0_5px_18px_rgba(37,99,235,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(37,99,235,0.4)] active:scale-[0.98]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 transition-transform duration-300 group-hover:rotate-90">
                  <Plus size={18} strokeWidth={2.7} />
                </span>
                New Customer
              </Link>
            </div>
          </div>

          {/* Filters */}
          <div className="space-y-4 border-b border-slate-100 bg-slate-50/60 p-4 sm:p-5">
            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search customer, phone, bank or booker..."
                  className="w-full rounded-xl border border-slate-200 bg-white/80 py-3 pl-11 pr-4 text-sm text-[#142B4A] outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-blue-200 focus:border-[#2563EB] focus:ring-4 focus:ring-blue-500/10"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setBankFilter("all")}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    bankFilter === "all"
                      ? "bg-[#142B4A] text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-500 hover:border-blue-200 hover:text-blue-700"
                  }`}
                >
                  All Banks
                </button>
              </div>

              <div className="flex flex-wrap gap-2 lg:ml-auto">
                <div className="relative">
                  <select
                    aria-label="Filter by bank"
                    value={bankFilter}
                    onChange={(e) => setBankFilter(e.target.value)}
                    className="h-10 appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 text-xs text-slate-600 outline-none focus:border-blue-400"
                  >
                    <option value="all">All Banks</option>
                    {availableBanks.map((bank) => (
                      <option key={bank} value={bank}>
                        {bank}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>

                <div className="relative">
                  <select
                    aria-label="Sort customers"
                    value={sortOrder}
                    onChange={(e) =>
                      setSortOrder(e.target.value as typeof sortOrder)
                    }
                    className="h-10 appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 text-xs text-slate-600 outline-none focus:border-blue-400"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="name">Name A–Z</option>
                  </select>
                  <ChevronDown
                    size={14}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-500 transition hover:bg-slate-100"
                  >
                    <RotateCcw size={14} /> Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[1050px] text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-white text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4 text-left align-middle">Customer</th>
                  <th className="px-6 py-4 text-center">Phone &amp; Email</th>
                  <th className="px-6 py-4 text-center">Bank Details</th>
                  <th className="px-6 py-4 text-center">Bookers</th>
                  <th className="px-6 py-4 text-center">Added On</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.map((customer) => {
                  const activeBookers = customer.bookers.filter(
                    (b) => b.name || b.phoneNumber,
                  );

                  return (
                    <tr
                      key={customer.id}
                      onClick={() => openViewPage(customer)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openViewPage(customer);
                        }
                      }}
                      tabIndex={0}
                      role="link"
                      aria-label={`View customer ${customer.name || customer.id}`}
                      className="cursor-pointer transition hover:bg-blue-50/50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
                    >
                      <td className="px-6 py-5 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-700">
                            {(customer.name || "?").slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[190px] truncate font-semibold text-[#142B4A]">
                              {customer.name || "Unnamed customer"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5 align-middle">
                        <div className="mx-auto max-w-[220px] space-y-1 text-sm">
                          <div className="flex items-center justify-center gap-2 text-slate-700">
                            <Phone
                              size={14}
                              className="shrink-0 text-slate-400"
                            />
                            <span className="truncate">
                              {customer.phoneNumber || "—"}
                            </span>
                          </div>
                          <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                            <Mail
                              size={13}
                              className="shrink-0 text-slate-400"
                            />
                            <span className="truncate">
                              {customer.email || "No email"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5 text-center align-middle">
                        <div className="mx-auto max-w-[210px]">
                          <p className="truncate text-sm font-medium text-slate-700">
                            {customer.bank.name || "No bank"}
                          </p>
                          <p className="mt-1 truncate text-xs text-slate-400">
                            {[customer.bank.branch, customer.bank.accountNumber]
                              .filter(Boolean)
                              .join(" • ") || "No account number"}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-5 text-center align-middle">
                        {activeBookers.length > 0 ? (
                          <div className="mx-auto flex max-w-[200px] flex-wrap justify-center gap-1.5">
                            {activeBookers.slice(0, 2).map((booker, idx) => (
                              <span
                                key={`${booker.id ?? booker.name}-${idx}`}
                                className="rounded-md bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-700"
                              >
                                {booker.name || booker.phoneNumber}
                              </span>
                            ))}
                            {activeBookers.length > 2 && (
                              <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-500">
                                +{activeBookers.length - 2}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            No bookers
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-5 text-center align-middle text-sm text-slate-500">
                        {formatDate(customer.createdAt)}
                      </td>

                      <td className="px-6 py-5 align-middle">
                        <div
                          className="flex items-center justify-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => openViewPage(customer)}
                            title="View customer"
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-blue-50 hover:text-blue-700"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditPage(customer)}
                            title="Edit customer"
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-amber-50 hover:text-amber-700"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(customer)}
                            title="Delete customer"
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Cards */}
          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:hidden">
            {filteredCustomers.map((customer) => (
              <article
                key={customer.id}
                onClick={() => openViewPage(customer)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openViewPage(customer);
                  }
                }}
                tabIndex={0}
                role="link"
                aria-label={`View customer ${customer.name || customer.id}`}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#142B4A] text-sm font-bold text-white">
                      {(customer.name || "?").slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-[#142B4A]">
                        {customer.name || "Unnamed customer"}
                      </h3>
                      <p className="mt-1 truncate text-xs text-slate-400">
                        {customer.email || "No email"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openViewPage(customer);
                    }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-blue-50 hover:text-blue-700"
                    aria-label="View customer"
                  >
                    <Eye size={18} />
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs text-slate-400">Phone Number</p>
                    <p className="mt-1 flex items-center gap-1.5 truncate text-sm font-semibold text-slate-700">
                      <Phone size={14} className="shrink-0 text-slate-400" />
                      <span className="truncate">
                        {customer.phoneNumber || "—"}
                      </span>
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Bank Details</p>
                    <p className="mt-1 flex items-center gap-1.5 truncate text-sm font-bold text-[#142B4A]">
                      <Landmark size={14} className="shrink-0 text-slate-400" />
                      <span className="truncate">
                        {customer.bank.name || "No bank"}
                      </span>
                    </p>
                  </div>

                  <div className="col-span-2">
                    <p className="text-xs text-slate-400">Bookers</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                      <UserCheck
                        size={14}
                        className="shrink-0 text-slate-400"
                      />
                      <span>
                        {
                          customer.bookers.filter(
                            (b) => b.name || b.phoneNumber,
                          ).length
                        }{" "}
                        booker(s)
                      </span>
                    </p>
                  </div>
                </div>

                <div
                  className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-xs text-slate-400">
                    Added {formatDate(customer.createdAt)}
                  </span>

                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEditPage(customer)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-amber-50 hover:text-amber-700"
                      aria-label="Edit customer"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(customer)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Delete customer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="px-5 py-16 text-center text-sm text-slate-500">
              Loading customers from database...
            </div>
          )}

          {/* Empty State */}
          {!isLoading && filteredCustomers.length === 0 && (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Users size={29} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-[#142B4A]">
                {customers.length === 0
                  ? "No customers yet"
                  : "No matching customers"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                {customers.length === 0
                  ? "Start building your customer directory by adding your first customer."
                  : "Try adjusting your search or filters to find the customer you're looking for."}
              </p>

              {customers.length === 0 ? (
                <Link
                  href="/customers/new"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <Plus size={17} />
                  Add First Customer
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 text-sm font-semibold text-blue-600 hover:text-blue-800"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Delete Modal */}
      {deleteTarget && (
        <Modal
          title="Delete Customer"
          description="Please confirm this action."
          onClose={() => setDeleteTarget(null)}
        >
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2 size={25} />
            </div>

            <h3 className="mt-4 font-bold text-[#142B4A]">
              Delete {deleteTarget.name}?
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              This customer and their bookers will be removed from your
              directory.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={deleteCustomer}
                className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete Customer"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </main>
  );
}
