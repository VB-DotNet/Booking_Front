"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import {
  Search,
  Plus,
  UserCheck,
  Phone,
  CreditCard,
  Pencil,
  Trash2,
  Eye,
  X,
  Check,
  ChevronDown,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/components/providers/AuthProvider";

type LanguageOption = {
  id: string;
  name: string;
  code?: string;
};

type Delegate = {
  id: string;
  organizationId?: string;
  name: string;
  phoneNumber: string;
  instapayNumber: string;
  bankName: string;
  bankBranch: string;
  bankAccountNumber: string;
  languages: LanguageOption[];
  airportAuthorization: boolean;
  supplier: boolean;
  isActive: boolean;
  services: string;
  createdAt: string;
};

type DelegateForm = {
  name: string;
  phoneNumber: string;
  instapayNumber: string;
  bankName: string;
  bankBranch: string;
  bankAccountNumber: string;
  languageIds: string[];
  airportAuthorization: boolean;
  supplier: boolean;
  services: string;
};

type ModalMode = "add" | null;

type ApiRepresentative = {
  id: string;
  organizationId?: string;
  name?: string | null;
  phone?: string | null;
  phoneNumber?: string | null;
  instapayPhone?: string | null;
  instapayNumber?: string | null;
  bankAccountNumber?: string | null;
  bankName?: string | null;
  branchName?: string | null;
  bankBranch?: string | null;
  servicesOffered?: string | null;
  services?: string | string[] | null;
  hasLicence?: boolean | null;
  airportAuthorization?: boolean | null;
  isSupplier?: boolean | null;
  supplier?: boolean | null;
  isActive?: boolean | null;
  createdAt?: string | null;
  languages?: Array<{
    languageId?: string;
    language?: {
      id?: string;
      name?: string;
      code?: string;
    } | null;
  }> | null;
};

const EMPTY_FORM: DelegateForm = {
  name: "",
  phoneNumber: "",
  instapayNumber: "",
  bankName: "",
  bankBranch: "",
  bankAccountNumber: "",
  languageIds: [],
  airportAuthorization: true,
  supplier: true,
  services: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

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

function normalizeRepresentative(raw: ApiRepresentative): Delegate {
  const rawLanguages = Array.isArray(raw.languages) ? raw.languages : [];
  const normalizedLanguages: LanguageOption[] = rawLanguages.reduce<
    LanguageOption[]
  >((acc, entry) => {
    const id = String(entry?.language?.id ?? entry?.languageId ?? "").trim();
    const name = String(entry?.language?.name ?? "").trim();
    if (!id && !name) return acc;

    acc.push({
      id: id || name,
      name: name || id,
      ...(entry?.language?.code ? { code: entry.language.code } : {}),
    });
    return acc;
  }, []);

  const servicesValue =
    raw.servicesOffered ??
    (Array.isArray(raw.services)
      ? raw.services.map(String).join(", ")
      : raw.services) ??
    "";

  return {
    id: String(raw.id ?? ""),
    organizationId: raw.organizationId,
    name: String(raw.name ?? ""),
    phoneNumber: String(raw.phone ?? raw.phoneNumber ?? ""),
    instapayNumber: String(raw.instapayPhone ?? raw.instapayNumber ?? ""),
    bankName: String(raw.bankName ?? ""),
    bankBranch: String(raw.branchName ?? raw.bankBranch ?? ""),
    bankAccountNumber: String(raw.bankAccountNumber ?? ""),
    languages: normalizedLanguages,
    airportAuthorization:
      typeof raw.hasLicence === "boolean"
        ? raw.hasLicence
        : typeof raw.airportAuthorization === "boolean"
          ? raw.airportAuthorization
          : true,
    supplier:
      typeof raw.isSupplier === "boolean"
        ? raw.isSupplier
        : typeof raw.supplier === "boolean"
          ? raw.supplier
          : true,
    isActive: typeof raw.isActive === "boolean" ? raw.isActive : true,
    services: String(servicesValue),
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

export default function DelegatesPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [delegates, setDelegates] = useState<Delegate[]>([]);
  const [availableLanguages, setAvailableLanguages] = useState<
    LanguageOption[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [authFilter, setAuthFilter] = useState<"all" | "airport" | "supplier">(
    "all",
  );
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest" | "name">(
    "newest",
  );

  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [form, setForm] = useState<DelegateForm>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Delegate | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [repsData, langsData] = await Promise.all([
        apiRequest<ApiRepresentative[]>("/representatives", { method: "GET" }),
        apiRequest<LanguageOption[]>("/languages", { method: "GET" }).catch(
          () => [] as LanguageOption[],
        ),
      ]);

      setDelegates(
        Array.isArray(repsData) ? repsData.map(normalizeRepresentative) : [],
      );
      setAvailableLanguages(Array.isArray(langsData) ? langsData : []);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to load delegates.";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredDelegates = useMemo(() => {
    const query = search.toLowerCase().trim();

    let result = delegates.filter((delegate) => {
      const matchesSearch =
        !query ||
        delegate.name.toLowerCase().includes(query) ||
        delegate.phoneNumber.toLowerCase().includes(query) ||
        delegate.instapayNumber.toLowerCase().includes(query) ||
        delegate.bankName.toLowerCase().includes(query) ||
        delegate.services.toLowerCase().includes(query) ||
        delegate.languages.some((l) => l.name.toLowerCase().includes(query));

      const matchesLanguage =
        languageFilter === "all" ||
        delegate.languages.some(
          (l) => l.id === languageFilter || l.name === languageFilter,
        );

      const matchesAuth =
        authFilter === "all" ||
        (authFilter === "airport" && delegate.airportAuthorization) ||
        (authFilter === "supplier" && delegate.supplier);

      return matchesSearch && matchesLanguage && matchesAuth;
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
  }, [delegates, search, languageFilter, authFilter, sortOrder]);

  const clearFilters = () => {
    setSearch("");
    setLanguageFilter("all");
    setAuthFilter("all");
    setSortOrder("newest");
  };

  const hasFilters = Boolean(
    search || languageFilter !== "all" || authFilter !== "all",
  );

  const updateForm = <K extends keyof DelegateForm>(
    field: K,
    value: DelegateForm[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleViewDelegate = (delegate: Delegate) => {
    setModalMode(null);
    router.push(`/delegates/${encodeURIComponent(delegate.id)}`);
  };

  const handleEditDelegate = (delegate: Delegate) => {
    setModalMode(null);
    router.push(`/delegates/${encodeURIComponent(delegate.id)}/edit`);
  };

  const closeModal = () => {
    setModalMode(null);
    setForm(EMPTY_FORM);
  };

  const handleAddSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = form.name.trim();
    if (!name) {
      toast.error("Please enter the delegate name.");
      return;
    }

    if (user?.isDev && !user.organizationId) {
      toast.error("Developer accounts require an organization ID.");
      return;
    }

    setIsSaving(true);
    try {
      const createBody: Record<string, unknown> = {
        ...(user?.isDev && user.organizationId
          ? { organizationId: user.organizationId }
          : {}),
        name,
        phone: form.phoneNumber.trim() || null,
        instapayPhone: form.instapayNumber.trim() || null,
        bankName: form.bankName.trim() || null,
        branchName: form.bankBranch.trim() || null,
        bankAccountNumber: form.bankAccountNumber.trim() || null,
        servicesOffered: form.services.trim() || null,
        hasLicence: form.airportAuthorization,
        isSupplier: form.supplier,
        isActive: true,
        languageIds: form.languageIds,
      };

      await apiRequest<ApiRepresentative>("/representatives", {
        method: "POST",
        body: JSON.stringify(createBody),
      });
      toast.success("Delegate added successfully.");

      closeModal();
      await loadData();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save delegate.";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const deleteDelegate = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await apiRequest(`/representatives/${deleteTarget.id}`, {
        method: "DELETE",
      });
      toast.success(`${deleteTarget.name} has been deleted.`);
      setDeleteTarget(null);
      await loadData();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete delegate.";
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
              <UserCheck size={25} strokeWidth={2.4} />
            </div>

            {/* Title */}
            <div className="min-w-0">
              <div className="mb-1.5 flex items-center gap-2 text-[10px] font-medium text-[#506C91] sm:text-[11px]">
                <span>Dashboard</span>
                <span>/</span>
                <span className="font-semibold text-[#2563EB]">Delegates</span>
              </div>

              <h1 className="text-xl font-extrabold leading-tight tracking-tight text-[#142B4A] sm:text-[27px]">
                Delegates Management
              </h1>

              <p className="mt-1 max-w-[280px] text-[11px] font-medium leading-relaxed text-[#405A7D] sm:max-w-none sm:text-[13px]">
                Manage mandoub profiles, bank details, languages, permissions,
                and services.
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto -mt-8 w-full max-w-[1600px] space-y-6 px-4 pb-7 pt-0 sm:px-6 lg:px-8">
        {/* Directory */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="relative isolate flex flex-col justify-between gap-5 overflow-hidden bg-[#142B4A] px-6 py-6 text-white shadow-lg sm:flex-row sm:items-center sm:px-8 sm:py-6">
            {/* Decorative Background */}
            <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/[0.04]" />
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border border-white/[0.06]" />
            <div className="pointer-events-none absolute bottom-0 left-1/3 h-32 w-64 rounded-full bg-blue-500/10 blur-3xl" />

            <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                  Delegate Directory
                </h2>

                <p className="mt-2 text-sm leading-6 text-blue-100/75">
                  Browse and manage delegates, languages, roles, and payout
                  info.
                </p>

                <div className="mt-3 inline-flex items-center gap-2">
                  <UserCheck size={15} className="text-[#E8C77F]" />
                  <span className="text-xs font-semibold text-[#E8C77F]">
                    {filteredDelegates.length} of {delegates.length}{" "}
                    {delegates.length === 1 ? "delegate" : "delegates"}
                  </span>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex shrink-0 items-center gap-3 sm:justify-end">
              <Link
                href="/delegates/new"
                className="group inline-flex h-[46px] items-center justify-center gap-2.5 rounded-xl border border-blue-400/30 bg-gradient-to-r from-[#3478F6] to-[#1D4ED8] px-6 text-sm font-bold text-white shadow-[0_5px_18px_rgba(37,99,235,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(37,99,235,0.4)] active:scale-[0.98]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 transition-transform duration-300 group-hover:rotate-90">
                  <Plus size={18} strokeWidth={2.7} />
                </span>
                New Delegate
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
                  placeholder="Search name, phone, InstaPay, bank or service..."
                  className="w-full rounded-xl border border-slate-200 bg-white/80 py-3 pl-11 pr-4 text-sm text-[#142B4A] outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-blue-200 focus:border-[#2563EB] focus:ring-4 focus:ring-blue-500/10"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { key: "all", label: "All Roles" },
                    { key: "airport", label: "Airport Authorised" },
                    { key: "supplier", label: "Supplier Role" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setAuthFilter(item.key)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                      authFilter === item.key
                        ? "bg-[#142B4A] text-white shadow-sm"
                        : "border border-slate-200 bg-white text-slate-500 hover:border-blue-200 hover:text-blue-700"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 lg:ml-auto">
                <div className="relative">
                  <select
                    aria-label="Filter by language"
                    value={languageFilter}
                    onChange={(e) => setLanguageFilter(e.target.value)}
                    className="h-10 appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 text-xs text-slate-600 outline-none focus:border-blue-400"
                  >
                    <option value="all">All Languages</option>
                    {availableLanguages.map((lang) => (
                      <option key={lang.id} value={lang.id}>
                        {lang.name}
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
                    aria-label="Sort delegates"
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
                  <th className="px-6 py-4 text-left align-middle">Delegate</th>
                  <th className="px-6 py-4 text-center">
                    Phone &amp; InstaPay
                  </th>
                  <th className="px-6 py-4 text-center">Languages</th>
                  <th className="px-6 py-4 text-center">Permissions</th>
                  <th className="px-6 py-4 text-center">Bank / Services</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredDelegates.map((delegate) => (
                  <tr
                    key={delegate.id}
                    onClick={() => handleViewDelegate(delegate)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleViewDelegate(delegate);
                      }
                    }}
                    tabIndex={0}
                    role="link"
                    aria-label={`View delegate ${delegate.name || delegate.id}`}
                    className="cursor-pointer transition hover:bg-blue-50/50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
                  >
                    <td className="px-6 py-5 align-middle">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-700">
                          {(delegate.name || "?").slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[180px] truncate font-semibold text-[#142B4A]">
                            {delegate.name || "Unnamed delegate"}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {formatDate(delegate.createdAt)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5 align-middle">
                      <div className="mx-auto max-w-[210px] space-y-1 text-sm">
                        <div className="flex items-center justify-center gap-2 text-slate-700">
                          <Phone
                            size={14}
                            className="shrink-0 text-slate-400"
                          />
                          <span className="truncate">
                            {delegate.phoneNumber || "—"}
                          </span>
                        </div>
                        <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                          <CreditCard
                            size={13}
                            className="shrink-0 text-slate-400"
                          />
                          <span className="truncate">
                            {delegate.instapayNumber || "No InstaPay"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5 text-center align-middle">
                      {delegate.languages.length > 0 ? (
                        <div className="mx-auto flex max-w-[220px] flex-wrap justify-center gap-1.5">
                          {delegate.languages.slice(0, 3).map((lang) => (
                            <span
                              key={lang.id}
                              className="rounded-md bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-700"
                            >
                              {lang.name}
                            </span>
                          ))}
                          {delegate.languages.length > 3 && (
                            <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-500">
                              +{delegate.languages.length - 3}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>

                    <td className="px-6 py-5 text-center align-middle">
                      <div className="mx-auto flex max-w-[200px] flex-wrap justify-center gap-1.5">
                        {delegate.airportAuthorization && (
                          <span className="inline-flex items-center whitespace-nowrap rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            Airport Auth
                          </span>
                        )}
                        {delegate.supplier && (
                          <span className="inline-flex items-center whitespace-nowrap rounded-full border border-amber-100 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                            Supplier
                          </span>
                        )}
                        {!delegate.airportAuthorization &&
                          !delegate.supplier && (
                            <span className="text-xs text-slate-400">None</span>
                          )}
                      </div>
                    </td>

                    <td className="px-6 py-5 text-center align-middle">
                      <div className="mx-auto max-w-[220px]">
                        <p className="truncate text-sm font-medium text-slate-700">
                          {delegate.bankName || "No bank"}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-400">
                          {delegate.services || "No services listed"}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-5 align-middle">
                      <div
                        className="flex items-center justify-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleViewDelegate(delegate)}
                          title="View delegate"
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleEditDelegate(delegate)}
                          title="Edit delegate"
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-amber-50 hover:text-amber-700"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(delegate)}
                          title="Delete delegate"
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

          {/* Mobile & Tablet Cards */}
          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:hidden">
            {filteredDelegates.map((delegate) => (
              <article
                key={delegate.id}
                onClick={() => handleViewDelegate(delegate)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleViewDelegate(delegate);
                  }
                }}
                tabIndex={0}
                role="link"
                aria-label={`View delegate ${delegate.name || delegate.id}`}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#142B4A] text-sm font-bold text-white">
                      {(delegate.name || "?").slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-[#142B4A]">
                        {delegate.name || "Unnamed delegate"}
                      </h3>
                      <p className="mt-1 truncate text-xs text-slate-400">
                        {delegate.phoneNumber || "—"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewDelegate(delegate);
                    }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-blue-50 hover:text-blue-700"
                    aria-label="View delegate"
                  >
                    <Eye size={18} />
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs text-slate-400">InstaPay</p>
                    <p className="mt-1 flex items-center gap-1.5 truncate text-sm font-semibold text-slate-700">
                      <CreditCard
                        size={14}
                        className="shrink-0 text-slate-400"
                      />
                      <span className="truncate">
                        {delegate.instapayNumber || "No InstaPay"}
                      </span>
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Bank</p>
                    <p className="mt-1 truncate text-sm font-bold text-[#142B4A]">
                      {delegate.bankName || "No bank"}
                    </p>
                  </div>

                  <div className="col-span-2">
                    <p className="mb-1.5 text-xs text-slate-400">Permissions</p>
                    <div className="flex flex-wrap gap-1.5">
                      {delegate.airportAuthorization && (
                        <span className="inline-flex items-center rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          Airport Auth
                        </span>
                      )}
                      {delegate.supplier && (
                        <span className="inline-flex items-center rounded-full border border-amber-100 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                          Supplier
                        </span>
                      )}
                      {!delegate.airportAuthorization && !delegate.supplier && (
                        <span className="text-xs text-slate-400">None</span>
                      )}
                    </div>
                  </div>
                </div>

                {delegate.languages.length > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <p className="mb-2 text-xs font-semibold text-slate-400">
                      LANGUAGES
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {delegate.languages.map((lang) => (
                        <span
                          key={lang.id}
                          className="rounded-md bg-blue-50 px-2 py-1 text-xs text-blue-700"
                        >
                          {lang.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div
                  className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-xs text-slate-400">
                    Added {formatDate(delegate.createdAt)}
                  </span>

                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => handleEditDelegate(delegate)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-amber-50 hover:text-amber-700"
                      aria-label="Edit delegate"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(delegate)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Delete delegate"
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
              Loading delegates from database...
            </div>
          )}

          {/* Empty State */}
          {!isLoading && filteredDelegates.length === 0 && (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <UserCheck size={29} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-[#142B4A]">
                {delegates.length === 0
                  ? "No delegates yet"
                  : "No matching delegates"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                {delegates.length === 0
                  ? "Start building your delegate directory by adding your first mandoub."
                  : "Try changing your search, language, or role filters."}
              </p>

              {delegates.length === 0 ? (
                <Link
                  href="/delegates/new"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <Plus size={17} />
                  Add First Delegate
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

      {/* Add Modal */}
      {modalMode === "add" && (
        <Modal
          title="Add New Delegate"
          description="Basic details, banking information, languages, permissions, and services."
          onClose={closeModal}
          wide
        >
          <form onSubmit={handleAddSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className={labelClass}>
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  autoFocus
                  required
                  value={form.name}
                  onChange={(e) => updateForm("name", e.target.value)}
                  placeholder="Enter mandoub full name"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Phone Number</label>
                  <input
                    type="tel"
                    value={form.phoneNumber}
                    onChange={(e) => updateForm("phoneNumber", e.target.value)}
                    placeholder="+20 1XX XXX XXXX"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>InstaPay Number</label>
                  <input
                    value={form.instapayNumber}
                    onChange={(e) =>
                      updateForm("instapayNumber", e.target.value)
                    }
                    placeholder="InstaPay number or handle"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <div>
                <h3 className="text-sm font-bold text-[#142B4A]">
                  Bank Details
                </h3>
                <p className="text-xs text-slate-400">
                  Bank name, branch, and account number.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className={labelClass}>Bank Name</label>
                  <input
                    value={form.bankName}
                    onChange={(e) => updateForm("bankName", e.target.value)}
                    placeholder="Bank name"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Branch</label>
                  <input
                    value={form.bankBranch}
                    onChange={(e) => updateForm("bankBranch", e.target.value)}
                    placeholder="Branch"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Account Number</label>
                  <input
                    value={form.bankAccountNumber}
                    onChange={(e) =>
                      updateForm("bankAccountNumber", e.target.value)
                    }
                    placeholder="Account number"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <span className={labelClass}>Permissions &amp; Role</span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
                  <span className="text-sm font-medium text-slate-700">
                    Airport Authorisation
                  </span>
                  <input
                    type="checkbox"
                    checked={form.airportAuthorization}
                    onChange={(e) =>
                      updateForm("airportAuthorization", e.target.checked)
                    }
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
                  <span className="text-sm font-medium text-slate-700">
                    Supplier
                  </span>
                  <input
                    type="checkbox"
                    checked={form.supplier}
                    onChange={(e) => updateForm("supplier", e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className={labelClass}>Services</label>
              <textarea
                rows={4}
                value={form.services}
                onChange={(e) => updateForm("services", e.target.value)}
                placeholder="Describe offered services..."
                className={inputClass}
              />

              {!form.name.trim() && (
                <p className="mt-2 flex items-center gap-2 text-xs text-amber-600">
                  <AlertCircle size={14} />
                  Delegate name is required.
                </p>
              )}
            </div>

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
                {isSaving ? "Saving..." : "Save Mandoub"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <Modal
          title="Delete Delegate"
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
              This delegate will be removed from your directory. This action
              cannot be undone.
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
                onClick={deleteDelegate}
                className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete Delegate"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </main>
  );
}
