"use client";

import { useEffect, useMemo, useState } from "react";
import CustomDropdown from "@/components/ui/CustomDropdown";
import {
  Search,
  Plus,
  Building2,
  Phone,
  CreditCard,
  Pencil,
  Trash2,
  Eye,
  ChevronDown,
  Sparkles,
  Filter,
  ArrowUpDown,
  X,
  Handshake,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
type Supplier = {
  id: string;
  name: string;
  phone: string;
  services: string[];
  instapay: string;
  accountDetails: string;
  createdAt: string;
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

const formatDate = (date: string) => {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
};

function ServiceBadge({ service }: { service: string }) {
  return (
    <span className="inline-flex items-center rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
      {service}
    </span>
  );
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

export default function SuppliersPage() {
  const router = useRouter();
  const openSupplierPage = (
    supplierId: string,
    mode: "view" | "edit" = "view",
  ) => {
    router.push(
      `/suppliers/new?id=${encodeURIComponent(supplierId)}&mode=${mode}`,
    );
  };
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [search, setSearch] = useState("");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest" | "name">(
    "newest",
  );

  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);

  // Load suppliers from the authenticated organization.
  useEffect(() => {
    let active = true;
    apiRequest<any[]>("/suppliers")
      .then((rows) => {
        if (!active) return;
        setSuppliers(
          rows.map((row) => ({
            id: row.id,
            name: row.name,
            phone: row.telephone ?? "",
            services: (row.servicesOffered ?? "")
              .split(",")
              .map((v: string) => v.trim())
              .filter(Boolean),
            instapay: row.instapayPhone ?? "",
            accountDetails: "",
            createdAt: row.createdAt,
          })),
        );
      })
      .catch((error) =>
        toast.error(
          error instanceof Error ? error.message : "Unable to load suppliers.",
        ),
      )
      .finally(() => active && setHydrated(true));
    return () => {
      active = false;
    };
  }, []);

  const availableServices = useMemo(() => {
    const all = suppliers.flatMap((supplier) => supplier.services);
    return [...new Set(all)].sort((a, b) => a.localeCompare(b));
  }, [suppliers]);

  const filteredSuppliers = useMemo(() => {
    let result = suppliers.filter((supplier) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        supplier.name.toLowerCase().includes(query) ||
        supplier.phone.toLowerCase().includes(query) ||
        supplier.instapay.toLowerCase().includes(query) ||
        supplier.services.some((service) =>
          service.toLowerCase().includes(query),
        );

      const matchesService =
        serviceFilter === "all" || supplier.services.includes(serviceFilter);

      return matchesSearch && matchesService;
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
  }, [suppliers, search, serviceFilter, sortOrder]);

  const deleteSupplier = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/suppliers/${deleteTarget.id}`, { method: "DELETE" });
      setSuppliers((previous) =>
        previous.filter((supplier) => supplier.id !== deleteTarget.id),
      );
      toast.success(`${deleteTarget.name} has been deleted.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to delete supplier.",
      );
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#F1F5F9]">
      {/* Page Header */}

      
<header className="relative isolate min-h-[200px] w-full overflow-hidden">

  {/* Desktop airplane background */}
  <div
    className="absolute inset-0 z-0 hidden bg-cover bg-center bg-no-repeat sm:block"
    style={{
      backgroundImage: "url('/images/Plane.png')",
      backgroundPosition: "center 50%",
    }}
  />

  {/* Mobile airplane background */}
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
  <div className="relative z-10 flex min-h-[200px] flex-col justify-center gap-5 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-5 lg:px-10">

    {/* Title Section */}
    <div className="flex min-w-0 items-center gap-3 sm:gap-4">

      <div className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full border border-[#E8C77F] bg-gradient-to-br from-[#F8E6B5] to-[#D6AD60] text-[#142B4A] shadow-lg sm:h-[58px] sm:w-[58px]">
        <Handshake size={25} strokeWidth={2.4} />
      </div>

      <div className="min-w-0">
        <div className="mb-1.5 flex items-center gap-2 text-[10px] font-medium text-[#506C91] sm:text-[11px]">
          <span>Dashboard</span>
          <span>/</span>
          <span className="font-semibold text-[#2563EB]">
            Suppliers
          </span>
        </div>

        <h1 className="text-xl font-extrabold leading-tight tracking-tight text-[#142B4A] sm:text-[27px]">
          Suppliers Management
        </h1>

        <p className="mt-1 max-w-[320px] text-[11px] font-medium leading-relaxed text-[#405A7D] sm:max-w-none sm:text-[13px]">
          Manage your suppliers, services and payment information.
        </p>
      </div>

    </div>
  </div>
</header>

      <div className="relative z-10 -mt-8 mx-auto w-full max-w-[1600px] space-y-6 px-4 pb-7 pt-0 sm:px-6 lg:px-8">
        {/* Hero */}
        {/* <div className="relative overflow-hidden rounded-2xl bg-[#142B4A] p-6 text-white shadow-lg sm:p-8">
          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border-[40px] border-white/5" />
          <div className="absolute bottom-0 right-48 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-100">
                <Sparkles size={14} />
                Supplier Network
              </div>

              <h2 className="text-2xl font-bold sm:text-3xl">
                Strong partnerships,
                <span className="block text-[#D6AD60]">
                  better travel experiences.
                </span>
              </h2>

              <p className="mt-3 text-sm leading-6 text-blue-100/75">
                Keep your supplier information organized and easily accessible
                to manage your travel operations.
              </p>
            </div>

            <div className="flex h-[90px] shrink-0 items-center gap-4 rounded-2xl border border-white/10 bg-white/10 px-5 backdrop-blur-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D6AD60] text-[#142B4A]">
                <Building2 size={23} />
              </div>
              <div>
                <p className="text-xs text-blue-100/70">Registered suppliers</p>
                <p className="text-3xl font-bold">
                  {suppliers.length.toString().padStart(2, "0")}
                </p>
              </div>
            </div>
          </div>
        </div> */}

        {/* Statistics */}
        {/* <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title="Total Suppliers"
            value={suppliers.length}
            description="Registered supplier profiles"
            icon={Building2}
            iconColor="text-blue-700"
            iconBg="bg-blue-50"
          />

          <StatCard
            title="Available Services"
            value={totalServices}
            description="Different services in your network"
            icon={BriefcaseBusiness}
            iconColor="text-amber-700"
            iconBg="bg-amber-50"
          />

          <StatCard
            title="Supplier Contacts"
            value={suppliers.filter((supplier) => supplier.phone).length}
            description="Suppliers with contact numbers"
            icon={Users}
            iconColor="text-emerald-700"
            iconBg="bg-emerald-50"
          />
        </div> */}

        {/* Supplier Directory */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          

<div className="relative isolate flex flex-col justify-between gap-5 overflow-hidden bg-[#142B4A] px-6 py-6 text-white shadow-lg sm:flex-row sm:items-center sm:px-8 sm:py-6">

  {/* Decorative Background */}
  <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/[0.04]" />
  <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border border-white/[0.06]" />
  <div className="pointer-events-none absolute bottom-0 left-1/3 h-32 w-64 rounded-full bg-blue-500/10 blur-3xl" />

  {/* Left: Title + Supplier Count */}
  <div className="relative z-10">
    <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
      Supplier Directory
    </h2>

    <p className="mt-2 text-sm leading-6 text-blue-100/75">
      Browse and manage your registered suppliers.
    </p>

    {/* Supplier Count */}
    <div className="mt-3 inline-flex items-center gap-2">
      <Users size={15} className="text-[#E8C77F]" />

      <span className="text-xs font-semibold text-[#E8C77F]">
        {suppliers.length} Registered Suppliers
      </span>
    </div>
  </div>

  {/* Right: New Supplier */}
  <div className="relative z-10 flex shrink-0 items-center sm:justify-end">
   <Link
    href="/suppliers/new"
    className="group inline-flex h-[46px] items-center justify-center gap-2.5 rounded-xl border border-blue-400/30 bg-gradient-to-r from-[#3478F6] to-[#1D4ED8] px-6 text-sm font-bold text-white shadow-[0_5px_18px_rgba(37,99,235,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(37,99,235,0.4)] active:scale-[0.98]"
  >
    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 transition-transform duration-300 group-hover:rotate-90">
      <Plus size={18} strokeWidth={2.7} />
    </span>
      New Supplier
    </Link>
  </div>

</div>



          {/* Filters */}
          <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/60 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:p-5">
            <div className="relative min-w-0 flex-1 sm:min-w-[230px]">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, phone or service..."
                className={`${inputClass} pl-11`}
              />
            </div>

       <div className="sm:w-52">
  <CustomDropdown
    value={serviceFilter}
    onChange={setServiceFilter}
    icon={<Filter size={16} />}
    options={[
      { label: "All Services", value: "all" },
      ...availableServices.map((service) => ({
        label: service,
        value: service,
      })),
    ]}
  />
</div>

<div className="sm:w-44">
  <CustomDropdown
    value={sortOrder}
    onChange={(value) =>
      setSortOrder(value as typeof sortOrder)
    }
    icon={<ArrowUpDown size={16} />}
    options={[
      { label: "Newest First", value: "newest" },
      { label: "Oldest First", value: "oldest" },
      { label: "Name A–Z", value: "name" },
    ]}
  />
</div>
          </div>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-white text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4 text-left align-middle">Supplier</th>
                  <th className="px-6 py-4 text-center align-middle">
                    Phone Number
                  </th>
                  <th className="px-6 py-4 text-center align-middle">
                    Services Provided
                  </th>
                  <th className="px-6 py-4 text-center align-middle">
                    InstaPay / Account
                  </th>
                  <th className="px-6 py-4 text-center align-middle">
                    Added On
                  </th>
                  <th className="px-6 py-4 text-center align-middle">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredSuppliers.map((supplier) => (
                  <tr
                    key={supplier.id}
                    onClick={() => openSupplierPage(supplier.id, "view")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openSupplierPage(supplier.id, "view");
                      }
                    }}
                    tabIndex={0}
                    role="link"
                    className="cursor-pointer transition hover:bg-blue-50/50 focus:bg-blue-50/50 focus:outline-none"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#142B4A] text-sm font-bold text-white">
                          {supplier.name.slice(0, 2).toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <p className="font-semibold text-[#142B4A]">
                            {supplier.name}
                          </p>
                          {/* <p className="mt-1 text-xs text-slate-400">
                  {supplier.id}
                </p> */}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center align-middle">
                      <div className="flex items-center justify-center gap-2 text-sm text-slate-600">
                        <Phone size={15} className="text-slate-400" />
                        {supplier.phone}
                      </div>
                    </td>

                    <td className="px-6 py-5 text-center align-middle">
                      <div className="flex max-w-[280px] flex-wrap justify-center gap-1.5 mx-auto">
                        {supplier.services.slice(0, 3).map((service) => (
                          <ServiceBadge key={service} service={service} />
                        ))}

                        {supplier.services.length > 3 && (
                          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
                            +{supplier.services.length - 3} more
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-5 text-center align-middle">
                      <div className="mx-auto max-w-[190px]">
                        <p className="truncate text-sm font-medium text-slate-700">
                          {supplier.instapay || "Not provided"}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-400">
                          {supplier.accountDetails || "No account details"}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-5 text-center align-middle text-sm text-slate-500">
                      {formatDate(supplier.createdAt)}
                    </td>

                    <td className="px-6 py-5 text-center align-middle">
                      <div className="flex items-center justify-center gap-1">
                        {/* View */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openSupplierPage(supplier.id, "view");
                          }}
                          title="View supplier"
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Eye size={17} />
                        </button>

                        {/* Edit */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openSupplierPage(supplier.id, "edit");
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Pencil size={18} />
                        </button>

                        {/* Delete */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(supplier);
                          }}
                          title="Delete supplier"
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile and Tablet Cards */}
          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:hidden">
            {filteredSuppliers.map((supplier) => (
              <article
                key={supplier.id}
                onClick={() => openSupplierPage(supplier.id, "view")}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#142B4A] text-sm font-bold text-white">
                      {supplier.name.slice(0, 2).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-[#142B4A]">
                        {supplier.name}
                      </h3>
                      {/* <p className="mt-1 text-xs text-slate-400">
                        {supplier.id}
                      </p> */}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openSupplierPage(supplier.id, "view");
                    }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-blue-50 hover:text-blue-700"
                    aria-label="View supplier"
                  >
                    <Eye size={18} />
                  </button>
                </div>

                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone size={15} className="text-slate-400" />
                    {supplier.phone}
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-semibold text-slate-400">
                      SERVICES PROVIDED
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {supplier.services.map((service) => (
                        <ServiceBadge key={service} service={service} />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-sm text-slate-600">
                    <CreditCard size={15} className="mt-0.5 text-slate-400" />
                    <span className="break-all">
                      {supplier.instapay || "No InstaPay information"}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs text-slate-400">
                    Added {formatDate(supplier.createdAt)}
                  </span>

                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openSupplierPage(supplier.id, "edit");
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-amber-50 hover:text-amber-700"
                      aria-label="Edit supplier"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget(supplier);
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Delete supplier"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Empty State */}
          {hydrated && filteredSuppliers.length === 0 && (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                {suppliers.length === 0 ? (
                  <Building2 size={29} />
                ) : (
                  <Search size={27} />
                )}
              </div>

              <h3 className="mt-5 text-lg font-bold text-[#142B4A]">
                {suppliers.length === 0
                  ? "No suppliers yet"
                  : "No matching suppliers"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                {suppliers.length === 0
                  ? "Start building your supplier network by adding your first supplier."
                  : "Try changing your search or service filter to find a supplier."}
              </p>

              {suppliers.length === 0 ? (
                <button
                  type="button"
                  onClick={() => router.push("/suppliers/new")}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <Plus size={17} />
                  Add First Supplier
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setServiceFilter("all");
                  }}
                  className="mt-5 text-sm font-semibold text-blue-600 hover:text-blue-800"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </section>

        {/* Helpful Note */}
        {/* <div className="flex items-start gap-3 rounded-2xl border border-[#E8D7B5] bg-[#FBF7EE] p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D6AD60]/20 text-[#A77A2F]">
            <Sparkles size={19} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#142B4A]">
              Keep supplier information up to date
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Add all services provided by each supplier and keep their payment
              details accurate to make booking and payment management easier.
            </p>
          </div>
        </div> */}
      </div>

      {/* Delete Confirmation */}
      {deleteTarget && (
        <Modal
          title="Delete Supplier"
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
              This supplier will be removed from your supplier directory. This
              action cannot be undone.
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
                onClick={deleteSupplier}
                className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Delete Supplier
              </button>
            </div>
          </div>
        </Modal>
      )}
    </main>
  );
}
