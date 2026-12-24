"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  UserCheck,
  Landmark,
  Languages,
  BriefcaseBusiness,
  Phone,
  CreditCard,
  Check,
  Plus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";

type LanguageOption = {
  id: string;
  name: string;
  code?: string;
};

export type ManadiibFormValues = {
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

type ManadiibFormProps = {
  delegateId?: string;
  initialValues?: Partial<ManadiibFormValues>;
  onSuccess?: () => void;
  onCancel?: () => void;
  submitLabel?: string;
};

type OrganizationMeResponse = {
  isDev?: boolean;
  organization?: { id?: string } | null;
};

const DEFAULT_VALUES: ManadiibFormValues = {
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
  disabled:cursor-not-allowed disabled:bg-slate-100/80 disabled:text-slate-600
`;

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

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
      {/* Decorative right-side background shapes clipped to the rounded corners */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
        <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-blue-100/20 blur-2xl" />
        <div className="absolute -right-7 top-5 h-28 w-28 rounded-full border-[18px] border-white/30" />
        <div className="absolute -bottom-12 -right-5 h-36 w-36 rounded-full border border-blue-100/40" />
      </div>

      {/* Content */}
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
      {/* Gold decorative line */}
      <div className="absolute left-0 right-0 top-1/2 h-px bg-gradient-to-r from-[#D6AD60] via-[#E7D6AE] to-transparent" />

      {/* Navy pill */}
      <div className="relative z-10 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#142B4A] to-[#1D426C] py-2 pl-3 pr-6 text-white shadow-md shadow-blue-900/15">
        {/* Gold icon */}
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F8E6B5] to-[#D6AD60] text-[#142B4A]">
          <Icon size={17} strokeWidth={2.3} />
        </div>

        <div className="min-w-0">
          <h3 className="truncate text-[13px] font-bold leading-tight tracking-wide">
            {title}
          </h3>
          <p className="mt-0.5 truncate text-[9px] font-medium leading-tight text-blue-100/75">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ManadiibForm({
  delegateId,
  initialValues,
  onSuccess,
  onCancel,
  submitLabel,
}: ManadiibFormProps) {
  const isEditMode = Boolean(delegateId);

  const [values, setValues] = useState<ManadiibFormValues>({
    ...DEFAULT_VALUES,
    ...initialValues,
    languageIds: initialValues?.languageIds ?? [],
  });

  useEffect(() => {
    setValues({
      ...DEFAULT_VALUES,
      ...initialValues,
      languageIds: initialValues?.languageIds ?? [],
    });
  }, [delegateId, initialValues]);

  const [availableLanguages, setAvailableLanguages] = useState<
    LanguageOption[]
  >([]);
  const [orgContext, setOrgContext] = useState<{
    isDev: boolean;
    organizationId: string | null;
  }>({ isDev: false, organizationId: null });
  const [languageQuery, setLanguageQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const languageBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([
      apiRequest<LanguageOption[]>("/languages", { method: "GET" }).catch(
        () => [] as LanguageOption[],
      ),
      apiRequest<OrganizationMeResponse>("/organizations/me", {
        method: "GET",
      }).catch(() => null),
    ]).then(([langs, org]) => {
      if (!active) return;
      setAvailableLanguages(Array.isArray(langs) ? langs : []);
      if (org) {
        setOrgContext({
          isDev: Boolean(org.isDev),
          organizationId: org.organization?.id ?? null,
        });
      }
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        languageBoxRef.current &&
        !languageBoxRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedLanguages = useMemo(() => {
    return values.languageIds.map((id) => {
      const found = availableLanguages.find((l) => l.id === id);
      return found ?? { id, name: id };
    });
  }, [values.languageIds, availableLanguages]);

  const matchingLanguages = useMemo(() => {
    const q = languageQuery.trim().toLowerCase();
    if (!q) return availableLanguages;
    return availableLanguages.filter((lang) =>
      lang.name.toLowerCase().includes(q),
    );
  }, [availableLanguages, languageQuery]);

  const suggestedLanguages = useMemo(() => {
    return availableLanguages
      .filter((lang) => !values.languageIds.includes(lang.id))
      .slice(0, 8);
  }, [availableLanguages, values.languageIds]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const addLanguage = (languageId: string) => {
    if (!languageId) return;
    setValues((prev) =>
      prev.languageIds.includes(languageId)
        ? prev
        : { ...prev, languageIds: [...prev.languageIds, languageId] },
    );
    setLanguageQuery("");
    setIsDropdownOpen(false);
  };

  const removeLanguage = (languageId: string) => {
    setValues((prev) => ({
      ...prev,
      languageIds: prev.languageIds.filter((item) => item !== languageId),
    }));
  };

  const handleLanguageInputKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const trimmed = languageQuery.trim().toLowerCase();
      if (!trimmed) return;
      const exactMatch = availableLanguages.find(
        (l) => l.name.toLowerCase() === trimmed,
      );
      const target = exactMatch ?? matchingLanguages[0];
      if (target) {
        addLanguage(target.id);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const name = values.name.trim();
    if (!name) {
      toast.error("Please enter the delegate name.");
      return;
    }

    if (!isEditMode && orgContext.isDev && !orgContext.organizationId) {
      toast.error("Developer accounts require an organization ID.");
      return;
    }

    const payload: Record<string, unknown> = {
      ...(!isEditMode && orgContext.isDev && orgContext.organizationId
        ? { organizationId: orgContext.organizationId }
        : {}),
      name,
      phone: values.phoneNumber.trim() || null,
      instapayPhone: values.instapayNumber.trim() || null,
      bankName: values.bankName.trim() || null,
      branchName: values.bankBranch.trim() || null,
      bankAccountNumber: values.bankAccountNumber.trim() || null,
      servicesOffered: values.services.trim() || null,
      hasLicence: values.airportAuthorization,
      isSupplier: values.supplier,
      isActive: true,
      languageIds: values.languageIds,
    };

    setIsSaving(true);
    try {
      if (isEditMode && delegateId) {
        await apiRequest(`/representatives/${delegateId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        toast.success("Mandoub updated successfully.");
      } else {
        await apiRequest("/representatives", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Mandoub saved to database successfully.");
      }
      onSuccess?.();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save delegate.";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const buttonText =
    submitLabel ?? (isEditMode ? "Save Changes" : "Save Mandoub");

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6">
      {/* Basic Information */}
      <SectionCard>
        <SectionHeader
          icon={UserCheck}
          title="Basic Information"
          description="Name, phone number, and InstaPay details."
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass}>
              Name <span className="ml-1 text-red-500">*</span>
            </label>
            <input
              name="name"
              type="text"
              value={values.name}
              onChange={handleChange}
              placeholder="Enter mandoub full name"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Phone Number</label>
            <div className="relative">
              <Phone
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate-400"
              />
              <input
                name="phoneNumber"
                type="tel"
                value={values.phoneNumber}
                onChange={handleChange}
                placeholder="+20 1XX XXX XXXX"
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>InstaPay Number</label>
            <div className="relative">
              <CreditCard
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate-400"
              />
              <input
                name="instapayNumber"
                type="text"
                value={values.instapayNumber}
                onChange={handleChange}
                placeholder="InstaPay number or address"
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Bank Details */}
      <SectionCard>
        <SectionHeader
          icon={Landmark}
          title="Bank Details"
          description="Bank name, branch, and account number."
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label className={labelClass}>Bank Name</label>
            <input
              name="bankName"
              type="text"
              value={values.bankName}
              onChange={handleChange}
              placeholder="Bank name"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Branch</label>
            <input
              name="bankBranch"
              type="text"
              value={values.bankBranch}
              onChange={handleChange}
              placeholder="Branch"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Account Number</label>
            <input
              name="bankAccountNumber"
              type="text"
              value={values.bankAccountNumber}
              onChange={handleChange}
              placeholder="Account number"
              className={inputClass}
            />
          </div>
        </div>
      </SectionCard>

      {/* Languages, Permissions & Role */}
      <SectionCard className="z-30">
        <SectionHeader
          icon={Languages}
          title="Languages, Permissions & Role"
          description="Spoken languages, airport authorization, and supplier status."
        />

        <div ref={languageBoxRef} className="space-y-3">
          <label className={labelClass}>Spoken Languages</label>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <input
                type="text"
                value={languageQuery}
                onFocus={() => setIsDropdownOpen(true)}
                onChange={(e) => {
                  setLanguageQuery(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onKeyDown={handleLanguageInputKeyDown}
                placeholder="Type a language and press Enter or pick from list"
                className={inputClass}
              />

              {isDropdownOpen && matchingLanguages.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-visible rounded-2xl border border-[#E1EAF7] bg-white p-1.5 shadow-lg">
                  {matchingLanguages.map((lang) => {
                    const isSelected = values.languageIds.includes(lang.id);
                    return (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => addLanguage(lang.id)}
                        className="flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-sm text-slate-700 transition hover:bg-blue-50"
                      >
                        <span className="font-medium">{lang.name}</span>
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                            <Check size={14} />
                            Added
                          </span>
                        ) : (
                          <Plus size={14} className="text-slate-400" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                const trimmed = languageQuery.trim().toLowerCase();
                const target =
                  availableLanguages.find(
                    (l) => l.name.toLowerCase() === trimmed,
                  ) ??
                  matchingLanguages.find(
                    (l) => !values.languageIds.includes(l.id),
                  ) ??
                  matchingLanguages[0];
                if (target) {
                  addLanguage(target.id);
                } else {
                  setIsDropdownOpen(true);
                }
              }}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#142B4A] to-[#1D426C] px-5 text-sm font-semibold text-white shadow-md shadow-blue-900/15 transition hover:opacity-95"
            >
              <Plus size={16} />
              Add
            </button>
          </div>

          {selectedLanguages.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {selectedLanguages.map((lang) => (
                <span
                  key={lang.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-2xs"
                >
                  <span>{lang.name}</span>
                  <button
                    type="button"
                    onClick={() => removeLanguage(lang.id)}
                    aria-label={`Remove ${lang.name}`}
                    className="rounded-full p-0.5 text-blue-600 transition hover:bg-blue-100 hover:text-blue-900"
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}

          {suggestedLanguages.length > 0 && (
            <div className="pt-1">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Suggested Languages
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestedLanguages.map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => addLanguage(lang.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#DCE4F1] bg-[#EEF2FC] px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-blue-200 hover:bg-white hover:text-blue-700"
                  >
                    <span>+ {lang.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            {
              name: "airportAuthorization" as const,
              label: "Airport Authorisation",
              checked: values.airportAuthorization,
            },
            {
              name: "supplier" as const,
              label: "Supplier",
              checked: values.supplier,
            },
          ].map((item) => (
            <button
              key={item.name}
              type="button"
              role="switch"
              aria-checked={item.checked}
              onClick={() =>
                setValues((prev) => ({
                  ...prev,
                  [item.name]: !prev[item.name],
                }))
              }
              className="flex items-center justify-between rounded-2xl border border-[#DCE4F1] bg-white/90 px-4 py-3.5 text-left shadow-2xs transition hover:border-blue-200"
            >
              <span className="text-sm font-semibold text-[#142B4A]">
                {item.label}
              </span>
              <span
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors ${
                  item.checked ? "bg-[#2563EB]" : "bg-slate-200"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    item.checked ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </span>
            </button>
          ))}
        </div>
      </SectionCard>

      {/* Services */}
      <SectionCard>
        <SectionHeader
          icon={BriefcaseBusiness}
          title="Services"
          description="Describe offered services and notes."
        />

        <div>
          <label className={labelClass}>Services Provided</label>
          <textarea
            name="services"
            value={values.services}
            onChange={handleChange}
            placeholder="Enter services provided..."
            rows={4}
            className="
    min-h-[110px] w-full resize-y
    rounded-2xl
    border border-[#DCE4F1]
    bg-[#EEF2FC]
    px-4 py-3
    text-[13px] text-[#142B4A]
    placeholder:text-slate-400
    outline-none
    transition-all duration-200
    hover:border-blue-200
    focus:border-[#7BA9F5]
    focus:bg-white
    focus:ring-2 focus:ring-blue-500/10
    disabled:cursor-not-allowed disabled:bg-slate-100/80 disabled:text-slate-600
  "
          />
        </div>
      </SectionCard>

      {/* Footer Actions */}
      <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Back to Delegates
          </button>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-50"
        >
          <Check size={18} />
          {isSaving ? "Saving..." : buttonText}
        </button>
      </div>
    </form>
  );
}
