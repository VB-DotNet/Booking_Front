"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Check,
  Clock,
  Landmark,
  Mail,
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

type BookerFormItem = {
  id?: string;
  name: string;
  email: string;
  phoneNumber: string;
};

type CustomerEditForm = {
  name: string;
  phoneNumber: string;
  email: string;
  bankName: string;
  bankBranch: string;
  bankAccountNumber: string;
  bookers: BookerFormItem[];
};

type ApiBooker = {
  id?: string;
  name?: string | null;
  phone?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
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
  bank?: {
    name?: string | null;
    branch?: string | null;
    accountNumber?: string | null;
  } | null;
  bookers?: ApiBooker[] | null;
};

const EMPTY_BOOKER: BookerFormItem = { name: "", email: "", phoneNumber: "" };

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

function mapApiClientToForm(raw: ApiClient): CustomerEditForm {
  const bankObj = raw.bank ?? {};
  const bookers =
    Array.isArray(raw.bookers) && raw.bookers.length > 0
      ? raw.bookers.map((b) => ({
          id: b.id,
          name: String(b.name ?? ""),
          email: String(b.email ?? ""),
          phoneNumber: String(b.phone ?? b.phoneNumber ?? ""),
        }))
      : [{ ...EMPTY_BOOKER }];

  return {
    name: String(raw.companyName ?? raw.name ?? ""),
    phoneNumber: String(raw.phone ?? raw.phoneNumber ?? ""),
    email: String(raw.email ?? ""),
    bankName: String(raw.bankName ?? bankObj.name ?? ""),
    bankBranch: String(raw.branchName ?? bankObj.branch ?? ""),
    bankAccountNumber: String(
      raw.bankAccountNumber ?? bankObj.accountNumber ?? "",
    ),
    bookers,
  };
}

export default function EditCustomerClient() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const customerId = params?.id ? decodeURIComponent(params.id) : "";
  const isReadOnly = searchParams.get("readonly") === "true";

  const [form, setForm] = useState<CustomerEditForm>({
    name: "",
    phoneNumber: "",
    email: "",
    bankName: "",
    bankBranch: "",
    bankAccountNumber: "",
    bookers: [{ ...EMPTY_BOOKER }],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!customerId) return;

    let active = true;
    setIsLoading(true);

    (async () => {
      try {
        let clientData: ApiClient | null = null;

        try {
          clientData = await apiRequest<ApiClient>(`/clients/${customerId}`, {
            method: "GET",
          });
        } catch {
          const allClients = await apiRequest<ApiClient[]>("/clients", {
            method: "GET",
          });
          clientData = Array.isArray(allClients)
            ? (allClients.find((c) => String(c.id ?? "") === customerId) ??
              null)
            : null;
        }

        if (!active) return;

        if (!clientData) {
          toast.error("Customer not found.");
          router.push("/customers");
          return;
        }

        setForm(mapApiClientToForm(clientData));
      } catch (error) {
        if (!active) return;
        const message =
          error instanceof Error ? error.message : "Unable to load customer.";
        toast.error(message);
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [customerId, router]);

  const updateField = <K extends keyof CustomerEditForm>(
    key: K,
    value: CustomerEditForm[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateBooker = (
    index: number,
    key: keyof BookerFormItem,
    value: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      bookers: prev.bookers.map((b, i) =>
        i === index ? { ...b, [key]: value } : b,
      ),
    }));
  };

  const addBooker = () => {
    setForm((prev) => ({
      ...prev,
      bookers: [...prev.bookers, { ...EMPTY_BOOKER }],
    }));
  };

  const removeBooker = (index: number) => {
    setForm((prev) => ({
      ...prev,
      bookers:
        prev.bookers.length > 1
          ? prev.bookers.filter((_, i) => i !== index)
          : [{ ...EMPTY_BOOKER }],
    }));
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isReadOnly) return;

    const companyName = form.name.trim();
    if (!companyName) {
      toast.error("Please enter the customer name.");
      return;
    }

    const cleanedBookers = form.bookers
      .map((b) => ({
        id: b.id,
        name: b.name.trim(),
        email: b.email.trim(),
        phone: b.phoneNumber.trim(),
      }))
      .filter((b) => b.name || b.email || b.phone);

    if (cleanedBookers.length === 0 || cleanedBookers.some((b) => !b.name)) {
      toast.error("Please provide a name for at least one booker.");
      return;
    }

    const payload = {
      companyName,
      phone: form.phoneNumber.trim() || null,
      email: form.email.trim() || null,
      bankName: form.bankName.trim() || null,
      branchName: form.bankBranch.trim() || null,
      bankAccountNumber: form.bankAccountNumber.trim() || null,
      bookers: cleanedBookers.map((b) => ({
        ...(b.id ? { id: b.id } : {}),
        name: b.name,
        phone: b.phone || null,
        email: b.email || null,
      })),
    };

    setIsSaving(true);
    try {
      try {
        await apiRequest(`/clients/${customerId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } catch {
        await apiRequest("/clients", {
          method: "POST",
          body: JSON.stringify({ ...payload, clientId: customerId }),
        });
      }

      toast.success("Customer updated successfully.");
      router.push("/customers");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update customer.";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F1F5F9] pb-12">
      {/* Page Header */}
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
                {isReadOnly ? "View Customer" : "Edit Customer"}
              </span>
            </div>

            <h1 className="text-xl font-extrabold leading-tight tracking-tight text-[#142B4A] sm:text-[27px]">
              {isReadOnly ? "Customer Details" : "Edit Customer"}
            </h1>

            <p className="mt-1 max-w-[440px] text-[11px] font-medium leading-relaxed text-[#405A7D] sm:text-[13px]">
              {isReadOnly
                ? "Read-only customer profile, bank details, and bookers."
                : "Update customer profile, banking details, and bookers."}
            </p>
          </div>

          <div className="relative z-10 flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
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

      {/* Main Content */}
      <div className="relative z-10 mx-auto -mt-2 w-full max-w-[1600px] space-y-6 px-4 pb-7 pt-0 sm:-mt-8 sm:px-6 lg:px-8">
        {isLoading ? (
          <SectionCard>
            <div className="py-16 text-center text-sm font-medium text-slate-500">
              Loading customer details...
            </div>
          </SectionCard>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            <fieldset disabled={isReadOnly} className="space-y-6 border-0 p-0">
              {/* 01 - Customer Information */}
              <SectionCard>
                <SectionHeader
                  title="Customer Information"
                  description="Basic customer or company details."
                  icon={Building2}
                />

                <div className="space-y-5">
                  <Field
                    label="Customer / Company Name"
                    icon={Building2}
                    required={!isReadOnly}
                  >
                    <input
                      required={!isReadOnly}
                      className={`${inputClass} pl-11`}
                      placeholder="Enter customer or company name"
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                    />
                  </Field>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Field label="Phone Number" icon={Phone}>
                      <input
                        className={`${inputClass} pl-11`}
                        type="tel"
                        placeholder="+20 1XX XXX XXXX"
                        value={form.phoneNumber}
                        onChange={(e) =>
                          updateField("phoneNumber", e.target.value)
                        }
                      />
                    </Field>

                    <Field label="Email" icon={Mail}>
                      <input
                        className={`${inputClass} pl-11`}
                        type="email"
                        placeholder="customer@example.com"
                        value={form.email}
                        onChange={(e) => updateField("email", e.target.value)}
                      />
                    </Field>
                  </div>
                </div>
              </SectionCard>

              {/* 02 - Bank Details */}
              <SectionCard>
                <SectionHeader
                  title="Bank Details"
                  description="Banking information for billing and transfers."
                  icon={Landmark}
                />

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <Field label="Bank Name" icon={Landmark}>
                    <input
                      className={`${inputClass} pl-11`}
                      placeholder="Enter bank name"
                      value={form.bankName}
                      onChange={(e) => updateField("bankName", e.target.value)}
                    />
                  </Field>

                  <Field label="Branch" icon={Building2}>
                    <input
                      className={`${inputClass} pl-11`}
                      placeholder="Enter branch name"
                      value={form.bankBranch}
                      onChange={(e) =>
                        updateField("bankBranch", e.target.value)
                      }
                    />
                  </Field>

                  <Field label="Account Number" icon={Users}>
                    <input
                      className={`${inputClass} pl-11`}
                      placeholder="Enter account number"
                      value={form.bankAccountNumber}
                      onChange={(e) =>
                        updateField("bankAccountNumber", e.target.value)
                      }
                    />
                  </Field>
                </div>
              </SectionCard>

              {/* 03 - Bookers */}
              <SectionCard>
                <SectionHeader
                  title="Bookers"
                  description="Bookers associated with this customer."
                  icon={UserCheck}
                />

                <div className="space-y-5">
                  {form.bookers.map((booker, index) => (
                    <div
                      key={booker.id ?? index}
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

                        {!isReadOnly && form.bookers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeBooker(index)}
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
                            required={!isReadOnly}
                            className={`${inputClass} pl-11`}
                            placeholder="Enter booker full name"
                            value={booker.name}
                            onChange={(e) =>
                              updateBooker(index, "name", e.target.value)
                            }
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
                                updateBooker(index, "email", e.target.value)
                              }
                            />
                          </Field>

                          <Field label="Phone Number" icon={Phone}>
                            <input
                              className={`${inputClass} pl-11`}
                              type="tel"
                              placeholder="+20 1XX XXX XXXX"
                              value={booker.phoneNumber}
                              onChange={(e) =>
                                updateBooker(
                                  index,
                                  "phoneNumber",
                                  e.target.value,
                                )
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
            </fieldset>

            {/* Actions (Edit Mode Only) */}
            {!isReadOnly && (
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <Link
                  href="/customers"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  <X size={17} />
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={isSaving}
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
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </main>
  );
}
