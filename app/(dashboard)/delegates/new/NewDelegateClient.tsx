"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Check,
  ChevronDown,
  Clock,
  CreditCard,
  Eye,
  Globe,
  Landmark,
  Pencil,
  Phone,
  ShieldCheck,
  User,
  UserCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";

type LanguageOption = {
  id: string;
  name: string;
  code?: string;
};

type DelegateDraft = {
  name: string;
  phone: string;
  instapayNumber: string;
  bankName: string;
  branchName: string;
  bankAccountNumber: string;
  languageIds: string[];
  notes: string;
  hasAirportAuth: boolean;
  isSupplier: boolean;
};

type ApiDelegate = {
  id?: string;
  name?: string | null;
  phone?: string | null;
  phoneNumber?: string | null;
  instapayPhone?: string | null;
  instapayNumber?: string | null;
  bankName?: string | null;
  branchName?: string | null;
  bankBranch?: string | null;
  bankAccountNumber?: string | null;
  servicesOffered?: string | null;
  languages?:
    | string[]
    | string
    | Array<{
        languageId?: string;
        language?: {
          id?: string;
          name?: string;
          code?: string;
        } | null;
      }>
    | null;
  notes?: string | null;
  isActive?: boolean | null;
  hasLicence?: boolean | null;
  hasAirportAuth?: boolean | null;
  isSupplier?: boolean | null;
};

type NewDelegateClientProps = {
  delegateId?: string;
  readOnly?: boolean;
};

const initialDraft = (): DelegateDraft => ({
  name: "",
  phone: "",
  instapayNumber: "",
  bankName: "",
  branchName: "",
  bankAccountNumber: "",
  languageIds: [],
  notes: "",
  hasAirportAuth: false,
  isSupplier: false,
});

const inputClass = `
  h-11 w-full
  rounded-full
  border border-[#DCE4F1]
  bg-[#EEF2FC]
  px-4
  text-[13px] text-[#142B4A]
  placeholder:text-slate-400
  outline-none
  transition-all duration-200
  hover:border-blue-200
  focus:border-[#7BA9F5]
  focus:bg-white
  focus:ring-2 focus:ring-blue-500/10
  disabled:cursor-default disabled:bg-[#F1F5FC] disabled:text-[#142B4A] disabled:opacity-90 disabled:hover:border-[#DCE4F1]
`;

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

function Field({
  label,
  icon: Icon,
  children,
  required = false,
}: {
  label: string;
  icon?: React.ElementType;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <div className="min-w-0">
      <label className={labelClass}>
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate-400"
          />
        )}
        {children}
      </div>
    </div>
  );
}

function PermissionToggle({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#DCE7F5] bg-white/80 px-4 py-3.5 text-left text-sm font-medium text-[#142B4A] transition hover:border-blue-200 disabled:cursor-default"
    >
      <span>{label}</span>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked ? "bg-[#2563EB]" : "bg-slate-300"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </span>
    </button>
  );
}

function SectionCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`
        relative isolate overflow-visible
        rounded-2xl
        border border-[#E1EAF7]
        px-5 pb-5 pt-4
        shadow-[0_5px_18px_rgba(20,43,74,0.06)]
        sm:px-6 sm:pb-6
        ${className}
      `}
      style={{
        backgroundColor: "#F8FAFF",
        backgroundImage: `
          radial-gradient(
            ellipse at 100% 0%,
            rgba(211,228,255,0.42) 0%,
            transparent 35%
          ),
          radial-gradient(
            ellipse at 95% 100%,
            rgba(224,235,252,0.55) 0%,
            transparent 38%
          ),
          linear-gradient(
            135deg,
            #FFFFFF 0%,
            #F8FAFF 48%,
            #F1F5FC 100%
          )
        `,
      }}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
        <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-blue-100/20 blur-2xl" />
        <div className="absolute -right-7 top-5 h-28 w-28 rounded-full border-[18px] border-white/30" />
        <div className="absolute -bottom-12 -right-5 h-36 w-36 rounded-full border border-blue-100/40" />
      </div>
      <div className="relative z-10">{children}</div>
    </section>
  );
}

function SectionHeader({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="relative mb-5 flex items-center">
      <div className="absolute left-0 right-0 top-1/2 h-px bg-gradient-to-r from-[#D6AD60] via-[#E7D6AE] to-transparent" />

      <div className="relative z-10 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#142B4A] to-[#1D426C] py-2 pl-3 pr-6 text-white shadow-md shadow-blue-900/15">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F8E6B5] to-[#D6AD60] text-[#142B4A]">
          <Icon size={17} strokeWidth={2.3} />
        </div>

        <div>
          <h3 className="text-[13px] font-bold leading-tight tracking-wide">
            {title}
          </h3>
          <p className="mt-0.5 text-[9px] font-medium leading-tight text-blue-100/75">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

function extractLanguageIds(rawLanguages: ApiDelegate["languages"]): string[] {
  if (!rawLanguages) return [];
  if (typeof rawLanguages === "string") {
    return rawLanguages
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (Array.isArray(rawLanguages)) {
    return rawLanguages
      .map((item) => {
        if (typeof item === "string") return item.trim();
        return String(
          item?.language?.id ?? item?.languageId ?? item?.language?.name ?? "",
        ).trim();
      })
      .filter(Boolean);
  }
  return [];
}

function mapApiDelegateToDraft(raw: ApiDelegate): DelegateDraft {
  return {
    name: String(raw.name ?? ""),
    phone: String(raw.phone ?? raw.phoneNumber ?? ""),
    instapayNumber: String(raw.instapayPhone ?? raw.instapayNumber ?? ""),
    bankName: String(raw.bankName ?? ""),
    branchName: String(raw.branchName ?? raw.bankBranch ?? ""),
    bankAccountNumber: String(raw.bankAccountNumber ?? ""),
    languageIds: extractLanguageIds(raw.languages),
    notes: String(raw.notes ?? raw.servicesOffered ?? ""),
    hasAirportAuth: Boolean(raw.hasAirportAuth ?? raw.hasLicence ?? false),
    isSupplier: Boolean(raw.isSupplier ?? false),
  };
}

export default function NewDelegateClient({
  delegateId,
  readOnly = false,
}: NewDelegateClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const queryMode = searchParams.get("mode");
  const [isEditingState, setIsEditingState] = useState<boolean>(
    queryMode === "edit" ? true : queryMode === "view" ? false : !readOnly,
  );

  useEffect(() => {
    if (queryMode === "edit") {
      setIsEditingState(true);
    } else if (queryMode === "view") {
      setIsEditingState(false);
    } else {
      setIsEditingState(!readOnly);
    }
  }, [queryMode, readOnly]);

  const isReadOnly = Boolean(delegateId && !isEditingState);
  const isEditMode = Boolean(delegateId && isEditingState);

  const [draft, setDraft] = useState<DelegateDraft>(initialDraft);
  const [availableLanguages, setAvailableLanguages] = useState<
    LanguageOption[]
  >([]);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement | null>(null);

  const [isLoading, setIsLoading] = useState(Boolean(delegateId));
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;

    apiRequest<LanguageOption[]>("/languages", { method: "GET" })
      .then((langs) => {
        if (active && Array.isArray(langs)) {
          setAvailableLanguages(langs);
        }
      })
      .catch(() => {
        if (active) setAvailableLanguages([]);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        langDropdownRef.current &&
        !langDropdownRef.current.contains(e.target as Node)
      ) {
        setIsLangDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    if (!delegateId) {
      setDraft(initialDraft());
      setIsLangDropdownOpen(false);
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);

    (async () => {
      try {
        let data: ApiDelegate | null = null;
        try {
          data = await apiRequest<ApiDelegate>(
            `/representatives/${encodeURIComponent(delegateId)}`,
            { method: "GET" },
          );
        } catch {
          const all = await apiRequest<ApiDelegate[]>("/representatives", {
            method: "GET",
          });
          data = Array.isArray(all)
            ? (all.find((item) => String(item.id ?? "") === delegateId) ?? null)
            : null;
        }

        if (!active) return;

        if (!data) {
          toast.error("Delegate not found.");
          router.push("/delegates");
          return;
        }

        setDraft(mapApiDelegateToDraft(data));
      } catch (error) {
        if (!active) return;
        toast.error(
          error instanceof Error ? error.message : "Unable to load delegate.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [delegateId, router]);

  const updateField = <K extends keyof DelegateDraft>(
    field: K,
    value: DelegateDraft[K],
  ) => {
    if (isReadOnly) return;
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const toggleLanguage = (langId: string) => {
    if (isReadOnly || !langId) return;
    const exists = draft.languageIds.includes(langId);
    updateField(
      "languageIds",
      exists
        ? draft.languageIds.filter((id) => id !== langId)
        : [...draft.languageIds, langId],
    );
  };

  const addLanguage = (langId: string) => {
    if (isReadOnly || !langId) return;
    if (draft.languageIds.includes(langId)) {
      toast.info("This language has already been added.");
      return;
    }
    updateField("languageIds", [...draft.languageIds, langId]);
  };

  const removeLanguage = (langId: string) => {
    if (isReadOnly) return;
    updateField(
      "languageIds",
      draft.languageIds.filter((id) => id !== langId),
    );
  };

  const selectedLanguages = availableLanguages.filter((lang) =>
    draft.languageIds.includes(lang.id),
  );

  const unselectedLanguages = availableLanguages.filter(
    (lang) => !draft.languageIds.includes(lang.id),
  );

  const handleSave = async () => {
    if (isReadOnly) return;

    const name = draft.name.trim();
    if (!name) {
      toast.error("Please enter the delegate name.");
      return;
    }

    const payload = {
      name,
      phone: draft.phone.trim() || null,
      instapayPhone: draft.instapayNumber.trim() || null,
      bankName: draft.bankName.trim() || null,
      branchName: draft.branchName.trim() || null,
      bankAccountNumber: draft.bankAccountNumber.trim() || null,
      languageIds: draft.languageIds,
      servicesOffered: draft.notes.trim() || null,
      isActive: true,
      hasLicence: Boolean(draft.hasAirportAuth),
      hasAirportAuth: Boolean(draft.hasAirportAuth),
      isSupplier: Boolean(draft.isSupplier),
    };

    setIsSaving(true);
    try {
      await apiRequest(
        isEditMode
          ? `/representatives/${encodeURIComponent(delegateId!)}`
          : "/representatives",
        {
          method: isEditMode ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        },
      );

      toast.success(
        isEditMode
          ? "Delegate updated successfully."
          : "Delegate created successfully.",
      );
      router.push("/delegates");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : isEditMode
            ? "Unable to update delegate."
            : "Unable to create delegate.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F1F5F9] pb-12">
      <header className="relative isolate min-h-[200px] w-full overflow-hidden">
        <div
          className="absolute inset-0 z-0 hidden bg-cover bg-center bg-no-repeat sm:block"
          style={{
            backgroundImage: "url('/images/Plane.png')",
            backgroundPosition: "center 50%",
          }}
        />

        <div
          className="absolute inset-0 z-0 bg-repeat-x bg-no-repeat sm:hidden"
          style={{
            backgroundImage: "url('/images/Plane.png')",
            backgroundPosition: "right center",
            backgroundSize: "auto 100%",
          }}
        />

        <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#EAF5FF]/70 via-[#DCEEFF]/35 to-transparent sm:from-[#EAF5FF]/55 sm:via-[#DCEEFF]/15" />

        <img
          src="/images/curve7.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[140px] w-full object-fill"
        />

        <div className="relative z-10 flex min-h-[200px] flex-col justify-center gap-5 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-5 lg:px-10">
          <div className="relative z-10 min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-[10px] font-medium text-[#506C91] sm:text-[11px]">
              <Link
                href="/dashboard"
                className="transition hover:text-blue-600"
              >
                Dashboard
              </Link>
              <span>/</span>
              <Link
                href="/delegates"
                className="transition hover:text-blue-600"
              >
                Delegates
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#2563EB]">
                {isReadOnly
                  ? "Delegate Details"
                  : isEditMode
                    ? "Edit Delegate"
                    : "New Delegate"}
              </span>
            </div>

            <h1 className="text-xl font-extrabold leading-tight tracking-tight text-[#142B4A] sm:text-[27px]">
              {isReadOnly
                ? "Delegate Details"
                : isEditMode
                  ? "Edit Delegate"
                  : "Create New Delegate"}
            </h1>

            <p className="mt-1 max-w-[440px] text-[11px] font-medium leading-relaxed text-[#405A7D] sm:text-[13px]">
              {isReadOnly
                ? "Read-only delegate contact details, banking info, languages, and permissions."
                : isEditMode
                  ? "Update delegate contact details, banking info, languages, and permissions."
                  : "Add delegate contact details, banking info, languages, and permissions."}
            </p>
          </div>

          <div className="relative z-10 flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            {delegateId && (
              <button
                type="button"
                onClick={() => {
                  const nextEditing = !isEditingState;
                  setIsEditingState(nextEditing);
                  const nextMode = nextEditing ? "edit" : "view";
                  const params = new URLSearchParams(searchParams.toString());
                  params.set("mode", nextMode);
                  router.replace(`?${params.toString()}`, { scroll: false });
                }}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2 text-xs font-bold shadow-sm transition-all duration-200 active:scale-[0.98] sm:w-fit sm:py-3 sm:text-sm ${
                  isReadOnly
                    ? "bg-[#2563EB] text-white hover:bg-blue-700"
                    : "border border-white/80 bg-white/85 text-[#142B4A] backdrop-blur-md hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
                }`}
              >
                {isReadOnly ? <Pencil size={15} /> : <Eye size={15} />}
                {isReadOnly ? "Edit Delegate" : "View Delegate"}
              </button>
            )}

            <Link
              href="/delegates"
              className="
                inline-flex w-full items-center justify-center gap-2
                rounded-xl border border-white/80 bg-white/85
                px-5 py-2 text-xs font-bold text-[#142B4A]
                shadow-sm shadow-blue-900/10 backdrop-blur-md
                transition-all duration-200
                hover:-translate-y-0.5 hover:bg-white hover:shadow-md
                active:scale-[0.98]
                sm:w-fit sm:py-3 sm:text-sm
              "
            >
              <ArrowLeft size={15} className="shrink-0" />
              Back to Delegates
            </Link>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto -mt-2 w-full max-w-[1600px] space-y-6 px-4 pb-7 pt-0 sm:-mt-8 sm:px-6 lg:px-8">
        {isLoading ? (
          <SectionCard>
            <div className="py-16 text-center text-sm font-medium text-slate-500">
              Loading delegate details...
            </div>
          </SectionCard>
        ) : (
          <fieldset disabled={isReadOnly} className="space-y-6 border-0 p-0">
            <SectionCard className="z-50">
              <SectionHeader
                title="Delegate Information"
                description="Enter personal and contact information for the delegate."
                icon={UserCheck}
              />

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field label="Delegate Name" icon={User} required={!isReadOnly}>
                  <input
                    className={`${inputClass} pl-11`}
                    placeholder="Enter delegate full name"
                    value={draft.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    required={!isReadOnly}
                  />
                </Field>

                <Field label="Phone Number" icon={Phone}>
                  <input
                    className={`${inputClass} pl-11`}
                    type="tel"
                    placeholder="+20 1XX XXX XXXX"
                    value={draft.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                  />
                </Field>

                <Field label="InstaPay Number" icon={CreditCard}>
                  <input
                    className={`${inputClass} pl-11`}
                    type="text"
                    placeholder="InstaPay number or handle"
                    value={draft.instapayNumber}
                    onChange={(e) =>
                      updateField("instapayNumber", e.target.value)
                    }
                  />
                </Field>

                <div ref={langDropdownRef} className="min-w-0">
                  <label className={labelClass}>Languages</label>

                  {!isReadOnly && (
                    <div className="relative">
                      <button
                        type="button"
                        aria-expanded={isLangDropdownOpen}
                        onClick={() => setIsLangDropdownOpen((prev) => !prev)}
                        className={`${inputClass} flex items-center justify-between pl-11 pr-4 text-left`}
                      >
                        <Globe
                          size={17}
                          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <span className="truncate">
                          {selectedLanguages.length > 0
                            ? selectedLanguages
                                .map((lang) => lang.name)
                                .join(", ")
                            : "Select languages from list"}
                        </span>
                        <ChevronDown
                          size={16}
                          className={`shrink-0 text-slate-400 transition-transform ${
                            isLangDropdownOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {isLangDropdownOpen && (
                        <div className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-[#DCE4F1] bg-white p-1.5 shadow-lg">
                          {availableLanguages.map((lang) => {
                            const checked = draft.languageIds.includes(lang.id);
                            return (
                              <button
                                key={lang.id}
                                type="button"
                                onClick={() => toggleLanguage(lang.id)}
                                className="flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-sm text-[#142B4A] transition hover:bg-blue-50"
                              >
                                <span className="font-medium">{lang.name}</span>
                                <span
                                  className={`flex h-4 w-4 items-center justify-center rounded border ${
                                    checked
                                      ? "border-[#2563EB] bg-[#2563EB] text-white"
                                      : "border-slate-300 bg-white"
                                  }`}
                                >
                                  {checked && (
                                    <Check size={12} strokeWidth={2.8} />
                                  )}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {selectedLanguages.length > 0 && (
                    <div className="mt-3 flex max-h-24 flex-wrap gap-2 overflow-y-auto pr-1">
                      {selectedLanguages.map((lang) => (
                        <span
                          key={lang.id}
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700"
                        >
                          {lang.name}
                          {!isReadOnly && (
                            <button
                              type="button"
                              onClick={() => removeLanguage(lang.id)}
                              aria-label={`Remove ${lang.name}`}
                              className="text-blue-500 transition hover:text-red-600"
                            >
                              <X size={15} />
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  )}

                  {!isReadOnly && unselectedLanguages.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                        Available Languages
                      </p>
                      <div className="max-h-28 space-y-2 overflow-y-auto pr-1">
                        {unselectedLanguages.map((lang) => (
                          <button
                            key={lang.id}
                            type="button"
                            onClick={() => addLanguage(lang.id)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                          >
                            + {lang.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </SectionCard>

            <SectionCard>
              <SectionHeader
                title="Bank Details"
                description="Add banking details for payouts and reimbursements."
                icon={Landmark}
              />

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                <Field label="Bank Name" icon={Landmark}>
                  <input
                    className={`${inputClass} pl-11`}
                    placeholder="Enter bank name"
                    value={draft.bankName}
                    onChange={(e) => updateField("bankName", e.target.value)}
                  />
                </Field>

                <Field label="Branch" icon={Building2}>
                  <input
                    className={`${inputClass} pl-11`}
                    placeholder="Enter branch name"
                    value={draft.branchName}
                    onChange={(e) => updateField("branchName", e.target.value)}
                  />
                </Field>

                <Field label="Account Number" icon={UserCheck}>
                  <input
                    className={`${inputClass} pl-11`}
                    placeholder="Enter account number"
                    value={draft.bankAccountNumber}
                    onChange={(e) =>
                      updateField("bankAccountNumber", e.target.value)
                    }
                  />
                </Field>
              </div>
            </SectionCard>

            <SectionCard>
              <SectionHeader
                title="Permissions & Notes"
                description="Configure delegate access flags and internal notes."
                icon={ShieldCheck}
              />

              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <PermissionToggle
                    label="Airport Authorisation"
                    checked={draft.hasAirportAuth}
                    disabled={isReadOnly}
                    onChange={(next) => updateField("hasAirportAuth", next)}
                  />

                  <PermissionToggle
                    label="Supplier"
                    checked={draft.isSupplier}
                    disabled={isReadOnly}
                    onChange={(next) => updateField("isSupplier", next)}
                  />
                </div>

                <div>
                  <label className={labelClass}>Notes</label>
                  <textarea
                    className={`${inputClass} min-h-[100px] resize-y rounded-2xl py-3`}
                    placeholder="Add any notes about shifts, airports, or coverage..."
                    value={draft.notes}
                    onChange={(e) => updateField("notes", e.target.value)}
                  />
                </div>
              </div>
            </SectionCard>

            {!isReadOnly && (
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                {isEditMode ? (
                  <Link
                    href="/delegates"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    <X size={17} />
                    Cancel
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(initialDraft());
                      setIsLangDropdownOpen(false);
                      toast.info("Form cleared.");
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    <X size={17} />
                    Clear Form
                  </button>
                )}

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleSave}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <Clock size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check size={18} />
                      {isEditMode ? "Save Changes" : "Create Delegate"}
                    </>
                  )}
                </button>
              </div>
            )}
          </fieldset>
        )}
      </div>
    </main>
  );
}
