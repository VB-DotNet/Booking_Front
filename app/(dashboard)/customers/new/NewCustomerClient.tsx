"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Check,
  Clock,
  Eye,
  Landmark,
  Mail,
  Pencil,
  Phone,
  Plus,
  Trash2,
  User,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";

type BookerItem = {
  id: string;
  existingId?: string;
  name: string;
  email: string;
  phone: string;
};

type CustomerDraft = {
  companyName: string;
  phone: string;
  email: string;
  bankName: string;
  branchName: string;
  bankAccountNumber: string;
  bookers: BookerItem[];
};

type ApiBooker = {
  id?: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  isActive?: boolean | null;
};

type ApiCustomer = {
  id?: string;
  companyName?: string | null;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  bankName?: string | null;
  branchName?: string | null;
  bankAccountNumber?: string | null;
  bookers?: ApiBooker[] | null;
};

type NewCustomerClientProps = {
  customerId?: string;
  readOnly?: boolean;
};

let bookerCounter = 0;
const nextBookerId = () => {
  bookerCounter += 1;
  return `booker-${bookerCounter}`;
};

const createBooker = (
  initial?: Partial<Omit<BookerItem, "id">>,
): BookerItem => ({
  id: nextBookerId(),
  existingId: initial?.existingId,
  name: initial?.name ?? "",
  email: initial?.email ?? "",
  phone: initial?.phone ?? "",
});

const initialDraft = (): CustomerDraft => ({
  companyName: "",
  phone: "",
  email: "",
  bankName: "",
  branchName: "",
  bankAccountNumber: "",
  bookers: [createBooker()],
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
        relative isolate overflow-hidden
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
      <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-blue-100/20 blur-2xl" />
      <div className="pointer-events-none absolute -right-7 top-5 h-28 w-28 rounded-full border-[18px] border-white/30" />
      <div className="pointer-events-none absolute -right-5 -bottom-12 h-36 w-36 rounded-full border border-blue-100/40" />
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

function mapApiCustomerToDraft(raw: ApiCustomer): CustomerDraft {
  const activeBookers = Array.isArray(raw.bookers)
    ? raw.bookers.filter((b) => b?.isActive !== false)
    : [];

  const mappedBookers =
    activeBookers.length > 0
      ? activeBookers.map((b) => ({
          id: b?.id ? String(b.id) : nextBookerId(),
          existingId: b?.id ? String(b.id) : undefined,
          name: String(b?.name ?? ""),
          email: String(b?.email ?? ""),
          phone: String(b?.phone ?? ""),
        }))
      : [createBooker()];

  return {
    companyName: String(raw.companyName ?? raw.name ?? ""),
    phone: String(raw.phone ?? ""),
    email: String(raw.email ?? ""),
    bankName: String(raw.bankName ?? ""),
    branchName: String(raw.branchName ?? ""),
    bankAccountNumber: String(raw.bankAccountNumber ?? ""),
    bookers: mappedBookers,
  };
}

export default function NewCustomerClient({
  customerId,
  readOnly = false,
}: NewCustomerClientProps) {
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

  const isReadOnly = Boolean(customerId && !isEditingState);
  const isEditMode = Boolean(customerId && isEditingState);

  const [draft, setDraft] = useState<CustomerDraft>(initialDraft);
  const [isLoading, setIsLoading] = useState(Boolean(customerId));
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!customerId) {
      setDraft(initialDraft());
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);

    (async () => {
      try {
        let data: ApiCustomer | null = null;
        try {
          data = await apiRequest<ApiCustomer>(
            `/clients/${encodeURIComponent(customerId)}`,
            { method: "GET" },
          );
        } catch {
          const all = await apiRequest<ApiCustomer[]>("/clients", {
            method: "GET",
          });
          data = Array.isArray(all)
            ? (all.find((item) => String(item.id ?? "") === customerId) ?? null)
            : null;
        }

        if (!active) return;

        if (!data) {
          toast.error("Customer not found.");
          router.push("/customers");
          return;
        }

        setDraft(mapApiCustomerToDraft(data));
      } catch (error) {
        if (!active) return;
        toast.error(
          error instanceof Error ? error.message : "Unable to load customer.",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [customerId, router]);

  const updateField = <K extends keyof CustomerDraft>(
    field: K,
    value: CustomerDraft[K],
  ) => {
    if (isReadOnly) return;
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const updateBooker = (
    id: string,
    field: keyof Omit<BookerItem, "id" | "existingId">,
    value: string,
  ) => {
    if (isReadOnly) return;
    setDraft((prev) => ({
      ...prev,
      bookers: prev.bookers.map((booker) =>
        booker.id === id ? { ...booker, [field]: value } : booker,
      ),
    }));
  };

  const addBooker = () => {
    if (isReadOnly) return;
    setDraft((prev) => ({
      ...prev,
      bookers: [...prev.bookers, createBooker()],
    }));
  };

  const removeBooker = (id: string) => {
    if (isReadOnly) return;
    if (draft.bookers.length === 1) {
      toast.error("At least one booker is required.");
      return;
    }

    setDraft((prev) => ({
      ...prev,
      bookers: prev.bookers.filter((booker) => booker.id !== id),
    }));
  };

  const handleSave = async () => {
    if (isReadOnly) return;

    const companyName = draft.companyName.trim();
    if (!companyName) {
      toast.error("Please enter the customer or company name.");
      return;
    }

    const cleanedBookers = draft.bookers
      .map((b) => ({
        ...(b.existingId ? { id: b.existingId } : {}),
        name: b.name.trim(),
        email: b.email.trim() || null,
        phone: b.phone.trim() || null,
      }))
      .filter((b) => b.name || b.email || b.phone);

    if (cleanedBookers.length === 0) {
      toast.error("Please add at least one booker.");
      return;
    }

    if (cleanedBookers.some((b) => !b.name)) {
      toast.error("Please enter a name for every booker.");
      return;
    }

    const payload = {
      ...(isEditMode && customerId ? { clientId: customerId } : {}),
      companyName,
      phone: draft.phone.trim() || null,
      email: draft.email.trim() || null,
      bankName: draft.bankName.trim() || null,
      branchName: draft.branchName.trim() || null,
      bankAccountNumber: draft.bankAccountNumber.trim() || null,
      bookers: cleanedBookers,
    };

    setIsSaving(true);
    try {
      await apiRequest("/clients", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      toast.success(
        isEditMode
          ? "Customer updated successfully."
          : "Customer created successfully.",
      );
      router.push("/customers");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : isEditMode
            ? "Unable to update customer."
            : "Unable to create customer.",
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
                href="/customers"
                className="transition hover:text-blue-600"
              >
                Customers
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#2563EB]">
                {isReadOnly
                  ? "Customer Details"
                  : isEditMode
                    ? "Edit Customer"
                    : "New Customer"}
              </span>
            </div>

            <h1 className="text-xl font-extrabold leading-tight tracking-tight text-[#142B4A] sm:text-[27px]">
              {isReadOnly
                ? "Customer Details"
                : isEditMode
                  ? "Edit Customer"
                  : "Create New Customer"}
            </h1>

            <p className="mt-1 max-w-[440px] text-[11px] font-medium leading-relaxed text-[#405A7D] sm:text-[13px]">
              {isReadOnly
                ? "Read-only customer profile, banking details, and bookers."
                : isEditMode
                  ? "Update customer profile, banking details, and bookers."
                  : "Add customer profile, banking details, and bookers for travel management."}
            </p>
          </div>

          <div className="relative z-10 flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            {customerId && (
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
                {isReadOnly ? "Edit Customer" : "View Customer"}
              </button>
            )}

            <Link
              href="/customers"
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
              Back to Customers
            </Link>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto -mt-2 w-full max-w-[1600px] space-y-6 px-4 pb-7 pt-0 sm:-mt-8 sm:px-6 lg:px-8">
        {isLoading ? (
          <SectionCard>
            <div className="py-16 text-center text-sm font-medium text-slate-500">
              Loading customer details...
            </div>
          </SectionCard>
        ) : (
          <fieldset disabled={isReadOnly} className="space-y-6 border-0 p-0">
            <SectionCard>
              <SectionHeader
                title="Customer Information"
                description="Enter the basic customer or company details."
                icon={Building2}
              />

              <div className="space-y-5">
                <Field
                  label="Customer / Company Name"
                  icon={Building2}
                  required={!isReadOnly}
                >
                  <input
                    className={`${inputClass} pl-11`}
                    placeholder="Enter customer or company name"
                    value={draft.companyName}
                    onChange={(e) => updateField("companyName", e.target.value)}
                    required={!isReadOnly}
                  />
                </Field>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <Field label="Phone Number" icon={Phone}>
                    <input
                      className={`${inputClass} pl-11`}
                      type="tel"
                      placeholder="+20 1XX XXX XXXX"
                      value={draft.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                    />
                  </Field>

                  <Field label="Email" icon={Mail}>
                    <input
                      className={`${inputClass} pl-11`}
                      type="email"
                      placeholder="customer@example.com"
                      value={draft.email}
                      onChange={(e) => updateField("email", e.target.value)}
                    />
                  </Field>
                </div>
              </div>
            </SectionCard>

            <SectionCard>
              <SectionHeader
                title="Bank Details"
                description="Add banking information for billing and transfers."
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

                <Field label="Account Number" icon={Users}>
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
                title="Bookers"
                description="Add one or more bookers responsible for reservations."
                icon={UserCheck}
              />

              <div className="space-y-5">
                {draft.bookers.map((booker, index) => (
                  <div
                    key={booker.id}
                    className="rounded-2xl border border-[#DCE7F5] bg-gradient-to-br from-white to-[#F1F5FC] p-4 shadow-sm sm:p-5"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                          <UserPlus size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#142B4A]">
                            Booker {String(index + 1).padStart(2, "0")}
                          </p>
                          <p className="text-xs text-slate-500">
                            Booker contact details
                          </p>
                        </div>
                      </div>

                      {!isReadOnly && (
                        <button
                          type="button"
                          onClick={() => removeBooker(booker.id)}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          title="Remove booker"
                        >
                          <Trash2 size={17} />
                        </button>
                      )}
                    </div>

                    <div className="space-y-4">
                      <Field
                        label="Booker Name"
                        icon={User}
                        required={!isReadOnly}
                      >
                        <input
                          className={`${inputClass} pl-11`}
                          placeholder="Enter booker full name"
                          value={booker.name}
                          onChange={(e) =>
                            updateBooker(booker.id, "name", e.target.value)
                          }
                          required={!isReadOnly}
                        />
                      </Field>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Field label="Email" icon={Mail}>
                          <input
                            className={`${inputClass} pl-11`}
                            type="email"
                            placeholder="booker@example.com"
                            value={booker.email}
                            onChange={(e) =>
                              updateBooker(booker.id, "email", e.target.value)
                            }
                          />
                        </Field>

                        <Field label="Phone Number" icon={Phone}>
                          <input
                            className={`${inputClass} pl-11`}
                            type="tel"
                            placeholder="+20 1XX XXX XXXX"
                            value={booker.phone}
                            onChange={(e) =>
                              updateBooker(booker.id, "phone", e.target.value)
                            }
                          />
                        </Field>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {!isReadOnly && (
                <button
                  type="button"
                  onClick={addBooker}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-blue-300 bg-blue-50/50 py-4 text-sm font-semibold text-blue-700 transition hover:border-blue-500 hover:bg-blue-50"
                >
                  <Plus size={18} />
                  Add another booker
                </button>
              )}
            </SectionCard>

            {!isReadOnly && (
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                {isEditMode ? (
                  <Link
                    href="/customers"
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
                      {isEditMode ? "Save Changes" : "Create Customer"}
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
