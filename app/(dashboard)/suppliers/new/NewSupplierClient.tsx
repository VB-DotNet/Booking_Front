"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import {
  ArrowLeft,
  AlertTriangle,
  Building2,
  Phone,
  BriefcaseBusiness,
  Wallet,
  CreditCard,
  Plus,
  X,
  Check,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  Loader2,
  Pencil,
  Eye,
} from "lucide-react";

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

const inputClass = `
  w-full rounded-xl
  border border-[#DCE4F1]
  bg-[#F1F4FC]
  px-4 py-3
  text-sm text-[#142B4A]
  outline-none
  transition-all duration-200
  placeholder:text-slate-400
  hover:border-blue-200
  focus:border-[#2563EB]
  focus:bg-white
  focus:ring-4 focus:ring-blue-500/10
  disabled:cursor-not-allowed
  disabled:opacity-70
`;

const labelClass = "mb-2 block text-sm font-semibold text-[#142B4A]";

type SupplierForm = {
  name: string;
  phone: string;
  services: string[];
  instapay: string;
  accountDetails: string;
};

const EMPTY_FORM: SupplierForm = {
  name: "",
  phone: "",
  services: [],
  instapay: "",
  accountDetails: "",
};
  function SectionCard({
    children,
    number,
    title,
    description,
    icon: Icon,
    className = "",
  }: {
    children: React.ReactNode;
    number: string;
    title: string;
    description: string;
    icon: React.ElementType;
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
        {/* Decorative background shapes */}
        <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-blue-100/20 blur-2xl" />

        <div className="pointer-events-none absolute -right-7 top-5 h-28 w-28 rounded-full border-[18px] border-white/30" />

        <div className="pointer-events-none absolute -right-5 -bottom-12 h-36 w-36 rounded-full border border-blue-100/40" />

        {/* Section content */}
        <div className="relative z-10">
          <SectionHeader
            number={number}
            title={title}
            description={description}
            icon={Icon}
          />

          {children}
        </div>
      </section>
    );
  }

  function SectionHeader({
    number,
    title,
    description,
    icon: Icon,
  }: {
    number: string;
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

export default function NewSupplierPage() {

  const router = useRouter();
  const searchParams = useSearchParams();

  const supplierId = searchParams.get("id");
 const mode = !supplierId
  ? "create"
  : searchParams.get("mode") === "edit"
    ? "edit"
    : "view";

const isReadOnly = mode === "view";
const isEditing = mode === "edit";
  const [isLoading, setIsLoading] = useState(Boolean(supplierId));

  const [form, setForm] = useState<SupplierForm>(EMPTY_FORM);
  const [serviceInput, setServiceInput] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState<string | null>(null);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);
  const allowNavigationRef = useRef(false);

// const currentSnapshot = JSON.stringify({
//   ...form,
//   serviceInput,
// });

// const savedFormSnapshot =
//   savedSnapshot !== null
//     ? JSON.stringify({
//         ...form,
//         serviceInput,
//       })
//     : null;

const isDirty =
  !isLoading &&
  !isReadOnly &&
  !isSaving &&
  savedSnapshot !== null &&
  (
    JSON.stringify(form) !== savedSnapshot ||
    serviceInput.trim() !== ""
  );
  const requestNavigation = useCallback((destination: string) => {
    if (!isDirty) {
      allowNavigationRef.current = true;
      router.push(destination);
      return;
    }
    setPendingNavigation(destination);
  }, [isDirty, router]);





  // const leaveWithoutSaving = () => {
  //   if (!pendingNavigation) return;

  //   allowNavigationRef.current = true;
  //   const destination = pendingNavigation;
  //   setPendingNavigation(null);

  //   if (destination === "__BACK__") {
  //     router.back();
  //   } else {
  //     router.push(destination);
  //   }
  // };

  const leaveWithoutSaving = () => {
    if (!pendingNavigation) return;

    allowNavigationRef.current = true;
    setPendingNavigation(null);
    router.push("/suppliers");
  };
  useEffect(() => {
    // A previous confirmed navigation must not disable the warning
    // when this page is opened again or its mode changes.
    allowNavigationRef.current = false;
  }, [supplierId, mode]);

  useEffect(() => {
    let active = true;

    // Reset immediately whenever the page is opened without a supplier ID.
    const emptyForm = { ...EMPTY_FORM, services: [] };
    setForm(emptyForm);
    setSavedSnapshot(JSON.stringify(emptyForm));
    setServiceInput("");
    setIsLoading(Boolean(supplierId));

    if (!supplierId) {
      return () => {
        active = false;
      };

    }

    apiRequest<any>(`/suppliers/${encodeURIComponent(supplierId)}`)
      .then((row) => {
        if (!active) return;

        const loadedForm: SupplierForm = {
          name: row.name ?? "",
          phone: row.telephone ?? "",
          services: (row.servicesOffered ?? "")
            .split(",")
            .map((item: string) => item.trim())
            .filter(Boolean),
          instapay: row.instapayPhone ?? "",
          accountDetails: row.accountDetails ?? "",
        };
        setForm(loadedForm);
        setSavedSnapshot(JSON.stringify(loadedForm));
      })
      .catch((error) => {
        if (!active) return;

        toast.error(
          error instanceof Error ? error.message : "Unable to load supplier.",
        );

        router.replace("/suppliers");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
    
  }, [supplierId, router]);

// Protect against accidental navigation when there are unsaved changes.
useEffect(() => {
  // Catch all internal Next.js Link navigation,
// including sidebar links and breadcrumbs.
const handleDocumentClick = (event: MouseEvent) => {
  if (!isDirty || allowNavigationRef.current) return;

  if (event.defaultPrevented) return;

  // Ignore modified clicks (new tab, etc.).
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) return;

  const target = event.target;

  if (!(target instanceof Element)) return;

  const anchor = target.closest("a[href]") as HTMLAnchorElement | null;

  if (!anchor) return;

  if (
    anchor.target === "_blank" ||
    anchor.hasAttribute("download")
  ) return;

  const destination = new URL(anchor.href, window.location.href);

  // Only protect internal navigation.
  if (destination.origin !== window.location.origin) return;

  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();

  setPendingNavigation(
    destination.pathname + destination.search + destination.hash
  );
};document.addEventListener(
  "click",
  handleDocumentClick,
  true
);
const handleAppNavigation = (event: Event) => {
  if (!isDirty || allowNavigationRef.current) return;

  const navigationEvent = event as CustomEvent<{ href?: string }>;
  const destination = navigationEvent.detail?.href;

  if (!destination) return;

  event.preventDefault();
  setPendingNavigation(destination);
};

  // Browser refresh / closing tab
  const handleBeforeUnload = (event: BeforeUnloadEvent) => {
    if (!isDirty || allowNavigationRef.current) return;

    event.preventDefault();
    event.returnValue = "";
  };

  // Browser Back / Forward
  const handlePopState = () => {
    if (!isDirty || allowNavigationRef.current) return;

    window.history.go(1);

    setPendingNavigation("__BACK__");
  };

  window.addEventListener("app:navigate", handleAppNavigation);

  window.addEventListener("beforeunload", handleBeforeUnload);

  window.addEventListener("popstate", handlePopState);

 return () => {
  document.removeEventListener(
    "click",
    handleDocumentClick,
    true
  );

  window.removeEventListener("app:navigate", handleAppNavigation);
  window.removeEventListener("beforeunload", handleBeforeUnload);
  window.removeEventListener("popstate", handlePopState);
};
}, [isDirty]);

  const updateForm = <K extends keyof SupplierForm>(
    field: K,
    value: SupplierForm[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const addService = (serviceName?: string) => {
    const value = (serviceName ?? serviceInput).trim();

    if (!value) return;

    const exists = form.services.some(
      (service) => service.toLowerCase() === value.toLowerCase(),
    );

    if (exists) {
      toast.info("This service has already been added.");
      return;
    }

    updateForm("services", [...form.services, value]);
    setServiceInput("");
  };

  const removeService = (service: string) => {
    updateForm(
      "services",
      form.services.filter((item) => item !== service),
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim())
      return toast.error("Please enter the supplier name.");
    if (!form.phone.trim())
      return toast.error("Please enter the supplier phone number.");
    if (form.services.length === 0)
      return toast.error("Please add at least one service.");
    setIsSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        telephone: form.phone.trim(),
        instapayPhone: form.instapay.trim() || null,
        servicesOffered: form.services.join(", "),
        isActive: true,
      };

    await apiRequest(
  supplierId
    ? `/suppliers/${encodeURIComponent(supplierId)}`
    : "/suppliers",
  {
    method: supplierId ? "PATCH" : "POST",
    body: JSON.stringify(payload),
  },
);

setSavedSnapshot(JSON.stringify(form));

allowNavigationRef.current = true;
setPendingNavigation(null);

toast.success(
  supplierId
    ? "Supplier updated successfully."
    : "Supplier added successfully.",
);

allowNavigationRef.current = true;

router.push("/suppliers");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to save supplier.",
      );
    } finally {
      setIsSaving(false);
    }
  };


  return (
    <main className="min-h-screen bg-[#F1F5F9]">
      {/* Page Header */}
      {/* <div className="border-b border-slate-200 bg-white">
       <div className="w-full px-4 py-5 sm:px-6 lg:px-8">
          <div className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-400">
            <Link href="/dashboard" className="hover:text-blue-600">
              Dashboard
            </Link>
            <ChevronRight size={13} />
            <Link href="/suppliers" className="hover:text-blue-600">
              Suppliers
            </Link>
            <ChevronRight size={13} />
            <span className="font-semibold text-blue-600">
              {isReadOnly ? "Supplier Details" : isEditing ? "Edit Supplier" : "New Supplier"}
            </span>
          </div>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#142B4A] sm:text-3xl">
                {isReadOnly ? "Supplier Details" : isEditing ? "Edit Supplier" : "Add New Supplier"}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {isReadOnly
                  ? "Review the supplier's contact, services and payment information."
                  : isEditing
                    ? "Update the supplier's information, services and payment details."
                    : "Register a new supplier and manage their services and payment information."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {supplierId && (
                <button
                  type="button"
                  onClick={() => {
                    if (isReadOnly) {
                      router.push(`/suppliers/new?id=${encodeURIComponent(supplierId)}&mode=edit`);
                    } else {
                      requestNavigation(`/suppliers/new?id=${encodeURIComponent(supplierId)}`);
                    }
                  }}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    isReadOnly
                      ? "bg-[#2563EB] text-white shadow-sm hover:bg-blue-700"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  {isReadOnly ? <Pencil size={17} /> : <Eye size={17} />}
                  {isReadOnly ? "Edit Supplier" : "View Supplier"}
                </button>
              )}

              <Link
                href="/suppliers"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              >
                <ArrowLeft size={17} />
                Back to Suppliers
              </Link>
            </div>
          </div>
        </div>
      </div> */}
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

    {/* Left: Page Information */}
    <div className="flex min-w-0 items-center gap-3 sm:gap-4">
      <div className="min-w-0">
        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[10px] font-medium text-[#506C91] sm:text-[11px]">
          <Link href="/dashboard" className="transition hover:text-blue-600">
            Dashboard
          </Link>

          <ChevronRight size={13} />

          <Link href="/suppliers" className="transition hover:text-blue-600">
            Suppliers
          </Link>

          <ChevronRight size={13} />

          <span className="font-semibold text-[#2563EB]">
            {isReadOnly ? "Details" : isEditing ? "Edit" : "New Supplier"}
          </span>
        </div>

        <h1 className="text-xl font-extrabold leading-tight tracking-tight text-[#142B4A] sm:text-[27px]">
          {isReadOnly
            ? "Supplier Details"
            : isEditing
              ? "Edit Supplier"
              : "Suppliers Management"}
        </h1>

        <p className="mt-1 max-w-[380px] text-[11px] font-medium leading-relaxed text-[#405A7D] sm:max-w-none sm:text-[13px]">
          {isReadOnly
            ? "Review supplier information and services."
            : isEditing
              ? "Update supplier information and payment details."
              : "Register and manage your suppliers and their services."}
        </p>
      </div>
    </div>


    {/* Back Button */}
   <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">

  {isReadOnly && supplierId && (
    <button
      type="button"
      onClick={() =>
        router.push(
          `/suppliers/new?id=${encodeURIComponent(supplierId)}&mode=edit`
        )
      }
      className="
        inline-flex w-full items-center justify-center gap-2
        rounded-xl bg-gradient-to-r from-[#3478F6] to-[#1D4ED8]
        px-5 py-2.5 text-xs font-bold text-white
        shadow-md shadow-blue-800/15
        transition-all duration-200
        hover:-translate-y-0.5 hover:shadow-lg
        active:scale-[0.98]
        sm:w-fit sm:py-3 sm:text-sm
      "
    >
      <Pencil size={15} />
      Edit Supplier
    </button>
  )}

  {isEditing && supplierId && (
    <button
      type="button"
      onClick={() =>
        requestNavigation(
          `/suppliers/new?id=${encodeURIComponent(supplierId)}`
        )
      }
      className="
        inline-flex w-full items-center justify-center gap-2
        rounded-xl border border-white/70 bg-white/85
        px-5 py-2.5 text-xs font-bold text-[#142B4A]
        shadow-sm backdrop-blur-md
        transition-all duration-200
        hover:bg-white active:scale-[0.98]
        sm:w-fit sm:py-3 sm:text-sm
      "
    >
      <Eye size={15} />
      View Supplier
    </button>
  )}

  <button
    type="button"
    onClick={() => requestNavigation("/suppliers")}
    className="
      inline-flex w-full items-center justify-center gap-2
      rounded-xl border border-white/80 bg-white/85
      px-4 py-2.5 text-[13px] font-bold text-[#142B4A]
      shadow-md shadow-blue-900/10 backdrop-blur-md
      transition-all duration-200
      hover:-translate-y-0.5 hover:bg-white hover:shadow-lg
      active:scale-[0.98]
      sm:w-fit sm:px-5 sm:py-3 sm:text-sm
    "
  >
    <ArrowLeft size={17} />
    Back to Suppliers
  </button>

</div>

  </div>
</header>

      <div className="relative z-10 -mt-8 w-full space-y-6 px-4 pb-6 pt-0 sm:px-6 lg:px-8">
        {/* <section className="relative overflow-hidden rounded-2xl bg-[#142B4A] p-6 text-white shadow-lg sm:p-8">
          <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/5" />

          <div className="relative z-10 flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#D6AD60] text-[#142B4A]">
              <Building2 size={27} />
            </div>

            <div>
              <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-medium text-blue-100">
                <Sparkles size={13} />
                Supplier Network
              </div>
              <h2 className="text-xl font-bold sm:text-2xl">
                Build better partnerships.
              </h2>
              <p className="mt-1 text-sm text-blue-100/70">
                Keep all your supplier information organized in one place.
              </p>
            </div>
          </div>
        </section> */}

        {isLoading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white text-sm font-medium text-slate-500">
            <Loader2 className="animate-spin" size={20} /> Loading supplier...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Supplier Information */}
            <SectionCard
              number="01"
              title="Supplier Information"
              description="Enter the supplier's basic contact details."
              icon={Building2}
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Supplier Name <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Building2
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input           
                      disabled={isReadOnly}
                      required
                      value={form.name}
                      onChange={(e) => updateForm("name", e.target.value)}
                      placeholder="Enter supplier or company name"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>
                    Phone Number <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Phone
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      disabled={isReadOnly}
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
            </SectionCard>

            {/* Services */}
            <SectionCard
              number="02"
              title="Services Provided"
              description="Select all services offered by this supplier."
              icon={BriefcaseBusiness}
            >
              {!isReadOnly && (
                <>
                  <label className={labelClass}>
                    Add Services <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={serviceInput}
                      disabled={isReadOnly}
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
                      className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#142B4A] px-4 text-sm font-semibold text-white transition hover:bg-blue-800"
                    >
                      <Plus size={17} />
                      <span className="hidden sm:inline">Add</span>
                    </button>
                  </div>
                </>
              )}

              {form.services.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {form.services.map((service) => (
                    <span
                      key={service}
                      className="inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700"
                    >
                      {service}
                      {!isReadOnly && (
                        <button
                          type="button"
                          onClick={() => removeService(service)}
                          aria-label={`Remove ${service}`}
                          className="text-blue-500 transition hover:text-red-600"
                        >
                          <X size={15} />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              )}

              {!isReadOnly && (
                <div className="mt-6">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Suggested Services
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_SERVICES.filter(
                      (service) =>
                        !form.services.some(
                          (selected) =>
                            selected.toLowerCase() === service.toLowerCase(),
                        ),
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
              )}

              {!isReadOnly && form.services.length === 0 && (
                <p className="mt-4 text-xs font-medium text-amber-600">
                  Please add at least one service before saving.
                </p>
              )}
            </SectionCard>

            {/* Payment Information */}
            <SectionCard
              number="03"
              title="Payment Information"
              description="Enter InstaPay and bank account details."
              icon={Wallet}
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    InstaPay Number / Address
                  </label>

                  <div className="relative">
                    <CreditCard
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      value={form.instapay}
                      disabled={isReadOnly}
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
                    disabled={isReadOnly}
                    onChange={(e) =>
                      updateForm("accountDetails", e.target.value)
                    }
                    placeholder="Bank name, account or IBAN"
                    className={inputClass}
                  />
                </div>
              </div>
            </SectionCard>

            {/* Bottom Action Bar */}
        
{/* Bottom Action Bar */}
{!isReadOnly && (
  <div className="w-full border-t border-slate-200/70 py-5">
    <div className="flex w-full flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Left: Clear Form */}
      <button
        type="button"
        disabled={isSaving}
        onClick={() => {
          const clearedForm = { ...EMPTY_FORM, services: [] };
          setForm(clearedForm);
          // setSavedSnapshot(JSON.stringify(clearedForm));
          setServiceInput("");
          toast.info("Form cleared.");
        }}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <X size={17} />
        Clear Form
      </button>

      {/* Right: Save */}
      <button
        type="submit"
        disabled={isSaving}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSaving ? (
          <>
            <Loader2 size={17} className="animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Check size={18} />
            {isEditing ? "Update Supplier" : "Create Supplier"}
          </>
        )}
      </button>
    </div>
  </div>
)}


            {/* Actions */}
            {/* <div className="sticky bottom-0 z-20 -mx-4 flex flex-col-reverse gap-3 border-t border-slate-200  p-4 backdrop-blur-md sm:-mx-6 sm:flex-row sm:justify-end sm:px-6">
            <Link
              href="/suppliers"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </Link>

            {!isReadOnly && (
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <Check size={18} />
                )}
                {isSaving
                  ? "Saving Supplier..."
                  : isEditing
                    ? "Save Changes"
                    : "Create Supplier"}
              </button>
            )}
          </div> */}
          </form>
        )}

        <div className="flex items-center justify-center gap-2 pb-4 text-xs text-slate-400">
          <ShieldCheck size={15} />
          Supplier information is saved in your Blue Horizon workspace.
        </div>
      </div>

      {pendingNavigation && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-[#0B1F38]/55 px-4 py-6 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            // Keep the warning open until the user chooses an explicit action.
            if (event.target === event.currentTarget) event.preventDefault();
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="unsaved-title"
            aria-describedby="unsaved-description"
            className="w-full max-w-md overflow-hidden rounded-3xl border border-white/70 bg-white shadow-[0_24px_80px_rgba(10,35,65,0.3)]"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-[#142B4A] to-[#1D426C] px-6 pb-7 pt-6 text-white">
              <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full border-[22px] border-white/5" />
              <div className="relative flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#D6AD60] text-[#142B4A] shadow-lg">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F4D89D]">Blue Horizon</p>
                  <h2 id="unsaved-title" className="mt-1 text-xl font-bold">Unsaved changes</h2>
                  <p id="unsaved-description" className="mt-2 text-sm leading-6 text-blue-100/85">
                    You have made changes to this supplier that haven’t been saved. Would you like to leave this page?
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-3 bg-[#F8FAFF] p-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPendingNavigation(null)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D7E0ED] bg-white px-5 py-3 text-sm font-semibold text-[#405A7D] transition hover:border-[#AFC3DE] hover:bg-[#F1F5FC]"
              >
                <Pencil size={16} />
                Continue Editing
              </button>
              <button
                type="button"
                onClick={leaveWithoutSaving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
              >
                Leave Without Saving
                <ArrowLeft size={16} />
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
