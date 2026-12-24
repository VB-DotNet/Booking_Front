
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Search,
  Plus,
  Building2,
  Phone,
  CreditCard,
  Pencil,
  Trash2,
  Eye,
  X,
  Check,
  ChevronDown,
  BriefcaseBusiness,
  Users,
  Wallet,
  Filter,
  ArrowUpDown,
  MoreHorizontal,
  ClipboardList,
  Sparkles,
  Copy,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { useUnsavedChangesWarning } from "@/hooks/useUnsavedChangesWarning";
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

type SupplierForm = {
  name: string;
  phone: string;
  services: string[];
  instapay: string;
  accountDetails: string;
};

type ModalMode = "add" | "edit" | "view" | null;

const EMPTY_FORM: SupplierForm = {
  name: "",
  phone: "",
  services: [],
  instapay: "",
  accountDetails: "",
};

const SUGGESTED_SERVICES = [
  "Airport Transfer",
  "Hotel Accommodation",
  "Tour Guide",
  "Transportation",
  "Cruise",
  "Restaurant",
  "Safari",
  "Excursions",
  "Flight Booking",
  "Meet & Assist",
];

const createId = () =>
  `SUP-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

const formatDate = (date: string) => {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
};

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor,
  iconBg,
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-bold tracking-tight text-[#142B4A]">
            {value.toLocaleString()}
          </h3>
          <p className="mt-2 text-xs text-slate-400">{description}</p>
        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}
        >
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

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
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [search, setSearch] = useState("");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest" | "name">(
    "newest"
  );

  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(
    null
  );
  const [form, setForm] = useState<SupplierForm>(EMPTY_FORM);
  const [serviceInput, setServiceInput] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);

  const originalEditForm = selectedSupplier
    ? {
        name: selectedSupplier.name,
        phone: selectedSupplier.phone,
        services: selectedSupplier.services,
        instapay: selectedSupplier.instapay,
        accountDetails: selectedSupplier.accountDetails,
      }
    : EMPTY_FORM;
  useUnsavedChangesWarning(
    modalMode === "edit" && !isSaving && JSON.stringify(form) !== JSON.stringify(originalEditForm),
  );
const router = useRouter();
  // Load suppliers from the authenticated organization.
  useEffect(() => {
    let active = true;
    apiRequest<any[]>("/suppliers")
      .then((rows) => {
        if (!active) return;
        setSuppliers(rows.map((row) => ({
          id: row.id,
          name: row.name,
          phone: row.telephone ?? "",
          services: (row.servicesOffered ?? "").split(",").map((v: string) => v.trim()).filter(Boolean),
          instapay: row.instapayPhone ?? "",
          accountDetails: "",
          createdAt: row.createdAt,
        })));
      })
      .catch((error) => toast.error(error instanceof Error ? error.message : "Unable to load suppliers."))
      .finally(() => active && setHydrated(true));
    return () => { active = false; };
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
          service.toLowerCase().includes(query)
        );

      const matchesService =
        serviceFilter === "all" ||
        supplier.services.includes(serviceFilter);

      return matchesSearch && matchesService;
    });

    if (sortOrder === "name") {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOrder === "oldest") {
      result = [...result].sort((a, b) =>
        a.createdAt.localeCompare(b.createdAt)
      );
    } else {
      result = [...result].sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      );
    }

    return result;
  }, [suppliers, search, serviceFilter, sortOrder]);

  const totalServices = useMemo(
    () => new Set(suppliers.flatMap((supplier) => supplier.services)).size,
    [suppliers]
  );

  const updateForm = <K extends keyof SupplierForm>(
    field: K,
    value: SupplierForm[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const openAddModal = () => {
    setForm(EMPTY_FORM);
    setServiceInput("");
    setSelectedSupplier(null);
    setModalMode("add");
  };

  const openEditModal = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setForm({
      name: supplier.name,
      phone: supplier.phone,
      services: [...supplier.services],
      instapay: supplier.instapay,
      accountDetails: supplier.accountDetails,
    });
    setServiceInput("");
    setModalMode("edit");
  };

  const openViewModal = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setModalMode("view");
  };

  const closeModal = () => {
    const hasUnsavedEdits =
      modalMode === "edit" &&
      !isSaving &&
      JSON.stringify(form) !== JSON.stringify(originalEditForm);
    if (
      hasUnsavedEdits &&
      !window.confirm("You have unsaved changes. Are you sure you want to leave this page?")
    ) return;
    setModalMode(null);
    setSelectedSupplier(null);
    setServiceInput("");
  };

  const addService = (serviceName?: string) => {
    const value = (serviceName ?? serviceInput).trim();

    if (!value) return;

    const alreadyExists = form.services.some(
      (service) => service.toLowerCase() === value.toLowerCase()
    );

    if (alreadyExists) {
      toast.info("This service has already been added.");
      return;
    }

    updateForm("services", [...form.services, value]);
    setServiceInput("");
  };

  const removeService = (service: string) => {
    updateForm(
      "services",
      form.services.filter((item) => item !== service)
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim()) return toast.error("Please enter the supplier name.");
    if (!form.phone.trim()) return toast.error("Please enter the supplier phone number.");
    setIsSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        telephone: form.phone.trim() || null,
        instapayPhone: form.instapay.trim() || null,
        servicesOffered: form.services.join(", "),
        isActive: true,
      };
      if (modalMode === "edit" && selectedSupplier) {
        await apiRequest(`/suppliers/${selectedSupplier.id}`, { method: "PATCH", body: JSON.stringify(payload) });
        setSuppliers((old) => old.map((x) => x.id === selectedSupplier.id ? { ...x, name: payload.name, phone: payload.telephone ?? "", instapay: payload.instapayPhone ?? "", services: [...form.services] } : x));
        toast.success("Supplier updated successfully.");
      } else {
        const row: any = await apiRequest("/suppliers", { method: "POST", body: JSON.stringify(payload) });
        setSuppliers((old) => [{ id: row.id, name: row.name, phone: row.telephone ?? "", instapay: row.instapayPhone ?? "", services: form.services, accountDetails: "", createdAt: row.createdAt }, ...old]);
        toast.success("Supplier added successfully.");
      }
      closeModal();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save supplier.");
    } finally { setIsSaving(false); }
  };

  const deleteSupplier = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/suppliers/${deleteTarget.id}`, { method: "DELETE" });
      setSuppliers((previous) => previous.filter((supplier) => supplier.id !== deleteTarget.id));
      toast.success(`${deleteTarget.name} has been deleted.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to delete supplier.");
    } finally { setDeleteTarget(null); }
  };

  const copyText = async (value: string) => {
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
      toast.success("Copied to clipboard.");
    } catch {
      toast.error("Unable to copy this information.");
    }
  };

  return (
    <main className="min-h-screen bg-[#F1F5F9]">
      {/* Page Header */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-400">
                <span>Dashboard</span>
                <span>/</span>
                <span className="text-blue-600">Suppliers</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-[#142B4A] sm:text-3xl">
                Suppliers Management
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage your suppliers, services and payment information.
              </p>
            </div>
<Link
  href="/suppliers/new"
  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
>
  <Plus size={18} />
  New Supplier
</Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1600px] space-y-7 px-4 py-7 sm:px-6 lg:px-8">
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
    
<div className="relative flex flex-col justify-between gap-5 overflow-hidden rounded-2xl bg-[#142B4A] p-6 text-white shadow-lg sm:flex-row sm:items-center sm:px-8 sm:py-7">

  {/* Decorative background circles */}
  <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/[0.04]" />
  <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border border-white/[0.06]" />

  {/* Subtle blue glow */}
  <div className="pointer-events-none absolute bottom-0 left-1/3 h-32 w-64 rounded-full bg-blue-500/10 blur-3xl" />

  {/* Title */}
  <div className="relative z-10">


    <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
      Supplier Directory
    </h2>

    <p className="mt-2 text-sm leading-6 text-blue-100/75">
      Browse and manage your registered suppliers.
    </p>
  </div>

  {/* Supplier Count */}
<div className="inline-flex items-center gap-2.5 rounded-xl border border-[#D6AD60]/30 bg-white/10 px-4 py-3 shadow-sm backdrop-blur-sm">
  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D6AD60] text-[#142B4A]">
    <Building2 size={19} />
  </div>

  <span className="text-sm font-bold tracking-wide text-white">
    {filteredSuppliers.length} of {suppliers.length}{" "}
    {suppliers.length === 1 ? "supplier" : "suppliers"}
  </span>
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

            <div className="relative sm:w-52">
              <Filter
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
                className={`${inputClass} appearance-none pl-10 pr-9`}
              >
                <option value="all">All Services</option>
                {availableServices.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            <div className="relative sm:w-44">
              <ArrowUpDown
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(e.target.value as typeof sortOrder)
                }
                className={`${inputClass} appearance-none pl-10 pr-9`}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name">Name A–Z</option>
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-white text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Supplier</th>
                  <th className="px-6 py-4">Phone Number</th>
                  <th className="px-6 py-4">Services Provided</th>
                  <th className="px-6 py-4">InstaPay / Account</th>
                  <th className="px-6 py-4">Added On</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredSuppliers.map((supplier) => (
       <tr
  key={supplier.id}
  onClick={() =>
    router.push(
      `/suppliers/${encodeURIComponent(supplier.id)}?mode=view`
    )
  }
  onKeyDown={(e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      router.push(
        `/suppliers/${encodeURIComponent(supplier.id)}?mode=view`
      );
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
                          <p className="mt-1 text-xs text-slate-400">
                            {supplier.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Phone size={15} className="text-slate-400" />
                        {supplier.phone}
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex max-w-[280px] flex-wrap gap-1.5">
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

                    <td className="px-6 py-5">
                      <div className="max-w-[190px]">
                        <p className="truncate text-sm font-medium text-slate-700">
                          {supplier.instapay || "Not provided"}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-400">
                          {supplier.accountDetails || "No account details"}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-5 text-sm text-slate-500">
                      {formatDate(supplier.createdAt)}
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center justify-end gap-1">
                     <button
  type="button"
  onClick={(e) => {
    e.stopPropagation();
    router.push(
      `/suppliers/${encodeURIComponent(supplier.id)}?mode=view`
    );
  }}
  title="View supplier"
  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-blue-50 hover:text-blue-700"
>
  <Eye size={17} />
</button>

{/* Edit Supplier */}
<button
  type="button"
  onClick={(e) => {
    e.stopPropagation();
    router.push(
      `/suppliers/${encodeURIComponent(supplier.id)}?mode=edit`
    );
  }}
  title="Edit supplier"
  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-amber-50 hover:text-amber-700"
>
  <Pencil size={16} />
</button>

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
                className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-sm"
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
                      <p className="mt-1 text-xs text-slate-400">
                        {supplier.id}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openViewModal(supplier)}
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
                      onClick={() => openEditModal(supplier)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-amber-50 hover:text-amber-700"
                      aria-label="Edit supplier"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(supplier)}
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
        <div className="flex items-start gap-3 rounded-2xl border border-[#E8D7B5] bg-[#FBF7EE] p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D6AD60]/20 text-[#A77A2F]">
            <Sparkles size={19} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#142B4A]">
              Keep supplier information up to date
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Add all services provided by each supplier and keep their
              payment details accurate to make booking and payment management
              easier.
            </p>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {(modalMode === "add" || modalMode === "edit") && (
        <Modal
          title={
            modalMode === "add" ? "Add New Supplier" : "Edit Supplier"
          }
          description={
            modalMode === "add"
              ? "Enter the supplier details to add them to your network."
              : "Update the supplier's information and services."
          }
          onClose={closeModal}
          wide
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div>
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                  <Building2 size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#142B4A]">
                    Supplier Information
                  </h3>
                  <p className="text-xs text-slate-400">
                    Basic supplier contact details
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Supplier Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    autoFocus
                    required
                    value={form.name}
                    onChange={(e) => updateForm("name", e.target.value)}
                    placeholder="Enter supplier or company name"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(e) => updateForm("phone", e.target.value)}
                      placeholder="+20 1XX XXX XXXX"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100" />

            {/* Services */}
            <div>
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                  <BriefcaseBusiness size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#142B4A]">
                    Services Provided
                  </h3>
                  <p className="text-xs text-slate-400">
                    A supplier can provide multiple services.
                  </p>
                </div>
              </div>

              <label className={labelClass}>
                Add Services <span className="text-red-500">*</span>
              </label>

              <div className="flex gap-2">
                <input
                  value={serviceInput}
                  onChange={(e) => setServiceInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addService();
                    }
                  }}
                  placeholder="Type a service and press Enter"
                  className={`${inputClass} min-w-0 flex-1`}
                />

                <button
                  type="button"
                  onClick={() => addService()}
                  className="flex shrink-0 items-center gap-2 rounded-xl bg-[#142B4A] px-4 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  <Plus size={17} />
                  <span className="hidden sm:inline">Add</span>
                </button>
              </div>

              {/* Selected Services */}
              {form.services.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {form.services.map((service) => (
                    <span
                      key={service}
                      className="inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700"
                    >
                      {service}
                      <button
                        type="button"
                        onClick={() => removeService(service)}
                        className="rounded-full text-blue-500 transition hover:text-red-600"
                        aria-label={`Remove ${service}`}
                      >
                        <X size={15} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Suggested Services */}
              <div className="mt-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Suggested Services
                </p>

                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_SERVICES.filter(
                    (service) =>
                      !form.services.some(
                        (selected) =>
                          selected.toLowerCase() === service.toLowerCase()
                      )
                  ).map((service) => (
                    <button
                      type="button"
                      key={service}
                      onClick={() => addService(service)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    >
                      + {service}
                    </button>
                  ))}
                </div>
              </div>

              {form.services.length === 0 && (
                <p className="mt-3 flex items-center gap-2 text-xs text-amber-600">
                  <AlertCircle size={14} />
                  Add at least one service before saving.
                </p>
              )}
            </div>

            <div className="border-t border-slate-100" />

            {/* Payment Details */}
            <div>
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <Wallet size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#142B4A]">
                    Payment Information
                  </h3>
                  <p className="text-xs text-slate-400">
                    InstaPay and bank account details
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>InstaPay Number / Address</label>
                  <div className="relative">
                    <CreditCard
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      value={form.instapay}
                      onChange={(e) => updateForm("instapay", e.target.value)}
                      placeholder="InstaPay number or address"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Other Account Details</label>
                  <input
                    value={form.accountDetails}
                    onChange={(e) =>
                      updateForm("accountDetails", e.target.value)
                    }
                    placeholder="Bank name, account or IBAN"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-50"
              >
                <Check size={17} />
                {isSaving
                  ? "Saving..."
                  : modalMode === "add"
                    ? "Create Supplier"
                    : "Save Changes"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* View Details Modal */}
      {modalMode === "view" && selectedSupplier && (
        <Modal
          title="Supplier Details"
          description="Complete supplier information and services."
          onClose={closeModal}
        >
          <div className="space-y-5">
            <div className="flex items-center gap-4 rounded-xl bg-[#142B4A] p-5 text-white">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#D6AD60] text-xl font-bold text-[#142B4A]">
                {selectedSupplier.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h3 className="break-words text-lg font-bold">
                  {selectedSupplier.name}
                </h3>
                <p className="mt-1 text-xs text-blue-100/60">
                  {selectedSupplier.id}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Phone size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-400">Phone Number</p>
                  <p className="mt-1 break-all text-sm font-semibold text-[#142B4A]">
                    {selectedSupplier.phone || "Not provided"}
                  </p>
                </div>
                {selectedSupplier.phone && (
                  <button
                    type="button"
                    onClick={() => copyText(selectedSupplier.phone)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-blue-600"
                    aria-label="Copy phone number"
                  >
                    <Copy size={16} />
                  </button>
                )}
              </div>

              <div className="border-t border-slate-100" />

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <BriefcaseBusiness size={17} className="text-blue-600" />
                  <p className="text-sm font-semibold text-[#142B4A]">
                    Services Provided
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {selectedSupplier.services.map((service) => (
                    <ServiceBadge key={service} service={service} />
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100" />

              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <CreditCard size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-400">
                    InstaPay Number / Address
                  </p>
                  <p className="mt-1 break-all text-sm font-semibold text-[#142B4A]">
                    {selectedSupplier.instapay || "Not provided"}
                  </p>
                </div>
                {selectedSupplier.instapay && (
                  <button
                    type="button"
                    onClick={() => copyText(selectedSupplier.instapay)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-blue-600"
                    aria-label="Copy InstaPay details"
                  >
                    <Copy size={16} />
                  </button>
                )}
              </div>

              <div className="border-t border-slate-100" />

              <div>
                <p className="text-xs text-slate-400">Other Account Details</p>
                <p className="mt-1 break-words text-sm font-medium text-[#142B4A]">
                  {selectedSupplier.accountDetails || "Not provided"}
                </p>
              </div>

              <div className="border-t border-slate-100" />

              <div>
                <p className="text-xs text-slate-400">Date Added</p>
                <p className="mt-1 text-sm font-medium text-[#142B4A]">
                  {formatDate(selectedSupplier.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => openEditModal(selectedSupplier)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Pencil size={16} />
                Edit Supplier
              </button>
            </div>
          </div>
        </Modal>
      )}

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
              This supplier will be removed from your supplier directory.
              This action cannot be undone.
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
