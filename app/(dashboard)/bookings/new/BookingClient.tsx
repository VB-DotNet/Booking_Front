
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import CustomDropdown from "@/components/ui/CustomDropdown";
import {
  ArrowLeft,
  AlertTriangle,
  Eye,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock,
  Pencil,
  Hotel,
  MapPin,
  MessageSquare,
  Plane,
  Plus,
  Receipt,
  Save,
  Sparkles,
  Trash2,
  User,
  Users,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { ElementType } from "react";


type BookingStatus = "Pending" | "Confirmed" | "Cancelled";

type BookingService = {
  id: string;
  name: string;
  amount: number;
  supplier: string;
  cost: number;
};

type BookingDraft = {
  customerName: string;
  customerPhone: string;

  existingCompany: string;
  contactPerson: string;
  contactPhone: string;

  booker: string;
  bookingCompany: string;
  tourOperator: string;

  bookingDate: string;
  travelDate: string;
  status: BookingStatus;
  paid: number;

  welcomeSign: string;
  notes: string;
  services: BookingService[];
};

const COMPANIES = [
  "Blue Horizon Travel",
  "Cairo Tourism Group",
  "Nile Travel Agency",
  "Golden Tours",
  "Other",
];

// const today = () => new Date().toISOString().split("T")[0];

const createService = (): BookingService => ({
  id: "",
  name: "",
  amount: 0,
  supplier: "",
  cost: 0,
});

const initialDraft = (): BookingDraft => ({
  customerName: "",
  customerPhone: "",

  existingCompany: "",
  contactPerson: "",
  contactPhone: "",

  booker: "",
  bookingCompany: "",
  tourOperator: "",

  bookingDate: "",
  travelDate: "",
  status: "Pending",
  paid: 0,

  welcomeSign: "",
  notes: "",
  services: [createService()],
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
`;

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";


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
      {/* Decorative right-side background shapes */}
      <div className="
        pointer-events-none absolute
        -right-10 -top-12
        h-40 w-40 rounded-full
        bg-blue-100/20 blur-2xl
      " />

      <div className="
        pointer-events-none absolute
        -right-7 top-5
        h-28 w-28 rounded-full
        border-[18px] border-white/30
      " />

      <div className="
        pointer-events-none absolute
        -right-5 -bottom-12
        h-36 w-36 rounded-full
        border border-blue-100/40
      " />

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </section>
  );
}


function SummaryRow({
  label,
  value,
  muted = false,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <span className="text-sm text-slate-500">{label}</span>
      <span
        className={`text-sm font-semibold ${muted ? "text-slate-500" : "text-[#142B4A]"
          }`}
      >
        {value}
      </span>
    </div>
  );
}
let serviceIdCounter = 0;

const generateServiceId = () => {
  serviceIdCounter += 1;
  return `service-${serviceIdCounter}`;
};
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

const dateInputValue = (value?: string | null) =>
  value ? String(value).slice(0, 10) : "";

export default function BookingPage() {
  const router = useRouter();
  const params = useParams<{ id?: string }>();
  const searchParams = useSearchParams();
  const bookingId = params?.id;
  const isExistingBooking = Boolean(bookingId);
  const isEditMode = searchParams.get("mode") === "edit";
  const isReadOnly = isExistingBooking && !isEditMode;

  const [isLoadingBooking, setIsLoadingBooking] = useState(Boolean(bookingId));
  const [draft, setDraft] = useState<BookingDraft>(initialDraft);
  const [isSaving, setIsSaving] = useState(false);
  const [savedBookings, setSavedBookings] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showSavedMessage, setShowSavedMessage] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState<string | null>(null);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);
  const allowNavigationRef = useRef(false);

  const currentSnapshot = JSON.stringify({
    draft,
    selectedFiles: selectedFiles.map((file) => ({
      name: file.name,
      size: file.size,
      lastModified: file.lastModified,
    })),
  });
  const isDirty =
  !isReadOnly &&
  !isLoadingBooking &&
  savedSnapshot !== null &&
  currentSnapshot !== savedSnapshot;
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
  //   if (destination === "__BACK__") router.back();
  //   else router.push(destination);
  // };


const leaveWithoutSaving = () => {
  allowNavigationRef.current = true;
  setPendingNavigation(null);
  router.push("/bookings");
};

//   const leaveWithoutSaving = () => {
//   allowNavigationRef.current = true;
//   setPendingNavigation(null);
//   router.push("/bookings");
// };
const selectedCompany = useMemo(
  () =>
    clients.find(
      (client) =>
        client.companyName?.toLowerCase() ===
        draft.existingCompany?.toLowerCase()
    ),
  [clients, draft.existingCompany]
);

const bookerOptions = useMemo(
  () =>
    (selectedCompany?.bookers ?? [])
      .filter((booker: any) => booker.isActive)
      .map((booker: any) => ({
        label: booker.name,
        value: booker.name,
      })),
  [selectedCompany]
);
  useEffect(() => {
    let active = true;
    const currentDate = new Date().toISOString().split("T")[0];

    if (!bookingId) {
      const newDraft: BookingDraft = {
        ...initialDraft(),
        bookingDate: currentDate,
        services: initialDraft().services.map((service) => ({
          ...service,
          id: generateServiceId(),
        })),
      };
      setDraft(newDraft);
      setSavedSnapshot(
        JSON.stringify({ draft: newDraft, selectedFiles: [] })
      );
    }

    apiRequest<any[]>("/clients")
      .then((rows) => {
        if (active) setClients(rows);
      })
      .catch((error) => {
        if (active) toast.error(error instanceof Error ? error.message : "Unable to load clients.");
      });

    if (bookingId) {
      apiRequest<any>(`/bookings/${encodeURIComponent(bookingId)}`)
        .then((row) => {
          if (!active) return;

          const services: BookingService[] = (row.services ?? []).map((service: any) => ({
            id: service.id || generateServiceId(),
            name: service.name ?? "",
            amount: Number(service.price ?? 0),
            supplier: service.representativeName ?? "",
            cost: Number(service.representativePrice ?? 0),
          }));

          if (row.client?.id) {
            setClients((current) =>
              current.some((client) => client.id === row.client.id)
                ? current
                : [...current, row.client],
            );
          }

          const loadedDraft: BookingDraft = {
            customerName: row.contactName ?? row.client?.companyName ?? "",
            customerPhone: row.contactPhone ?? row.client?.phone ?? "",
            existingCompany: row.client?.companyName ?? "",
            contactPerson: row.contactName ?? "",
            contactPhone: row.contactPhone ?? "",
            booker: row.booker?.name ?? "",
            bookingCompany: row.bookingCompany ?? row.companyName ?? "",
            tourOperator: row.tourOperator ?? "",
            bookingDate: dateInputValue(row.bookingDate ?? row.createdAt) || currentDate,
            travelDate: dateInputValue(row.startDate),
            status: row.status ?? "Pending",
            paid: Number(row.paidAmount ?? row.paid ?? 0),
            welcomeSign: row.welcomeSign ?? row.notes ?? "",
            notes: row.notes ?? "",
            services: services.length ? services : [{ ...createService(), id: generateServiceId() }],
          };
          setDraft(loadedDraft);
          setSavedSnapshot(
            JSON.stringify({ draft: loadedDraft, selectedFiles: [] })
          );
        })
        .catch((error) => {
          if (active) toast.error(error instanceof Error ? error.message : "Unable to load booking.");
        })
        .finally(() => {
          if (active) setIsLoadingBooking(false);
        });
    } else {
      setIsLoadingBooking(false);
    }

    return () => {
      active = false;
    };
  }, [bookingId]);

  // Re-enable the unsaved-changes guard whenever this booking page
  // is entered again or the booking/mode changes.
  useEffect(() => {
    allowNavigationRef.current = false;
    setPendingNavigation(null);
  }, [bookingId, isEditMode]);

  // Warn before leaving if the booking form has unsaved changes.
  useEffect(() => {
  const handleDocumentClick = (event: MouseEvent) => {
    if (!isDirty || allowNavigationRef.current) return;
    if (event.defaultPrevented) return;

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

    if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

    const destination = new URL(anchor.href, window.location.href);
    if (destination.origin !== window.location.origin) return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    setPendingNavigation(
      destination.pathname + destination.search + destination.hash
    );
  };

  const handleBeforeUnload = (event: BeforeUnloadEvent) => {
    if (!isDirty || allowNavigationRef.current) return;

    event.preventDefault();
    event.returnValue = "";
  };

  const handleAppNavigation = (event: Event) => {
    if (!isDirty || allowNavigationRef.current) return;

    const navigationEvent = event as CustomEvent<{ href: string }>;
    const destination = navigationEvent.detail?.href;

    if (!destination) return;

    event.preventDefault();
    setPendingNavigation(destination);
  };

  const handlePopState = () => {
    if (!isDirty || allowNavigationRef.current) return;

    window.history.go(1);
    setPendingNavigation("__BACK__");
  };

  document.addEventListener("click", handleDocumentClick, true);
  window.addEventListener("beforeunload", handleBeforeUnload);
  window.addEventListener("popstate", handlePopState);
  window.addEventListener("app:navigate", handleAppNavigation);

  return () => {
    document.removeEventListener("click", handleDocumentClick, true);
    window.removeEventListener("beforeunload", handleBeforeUnload);
    window.removeEventListener("popstate", handlePopState);
    window.removeEventListener("app:navigate", handleAppNavigation);
  };
}, [isDirty]);


  const totalAmount = useMemo(
    () => draft.services.reduce((sum, service) => sum + Number(service.amount || 0), 0),
    [draft.services]
  );

  const totalCost = useMemo(
    () => draft.services.reduce((sum, service) => sum + Number(service.cost || 0), 0),
    [draft.services]
  );

  const expectedProfit = totalAmount - totalCost;
  const remaining = totalAmount - Number(draft.paid || 0);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-EG", {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 2,
    }).format(amount);

  const updateField = <K extends keyof BookingDraft>(
    field: K,
    value: BookingDraft[K]
  ) => {
    setDraft((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateService = (
    id: string,
    field: keyof BookingService,
    value: string | number
  ) => {
    setDraft((previous) => ({
      ...previous,
      services: previous.services.map((service) =>
        service.id === id ? { ...service, [field]: value } : service
      ),
    }));
  };

  const addService = () => {
    const newService: BookingService = {
      id: generateServiceId(),
      name: "",
      amount: 0,
      supplier: "",
      cost: 0,
    };

    setDraft((previous) => ({
      ...previous,
      services: [...previous.services, newService],
    }));
  };

  const removeService = (id: string) => {
    setDraft((previous) => ({
      ...previous,
      services:
        previous.services.length > 1
          ? previous.services.filter((service) => service.id !== id)
          : previous.services,
    }));

    if (draft.services.length === 1) {
      toast.error("At least one service is required.");
    }
  };


  const saveBooking = async (status: "Draft" | "Created") => {
    if (!draft.customerName.trim()) {
      return toast.error("Please enter the customer name.");
    }

    if (!draft.travelDate) {
      return toast.error("Please select the travel date.");
    }

    if (
      !draft.services.length ||
      draft.services.some((service) => !service.name.trim())
    ) {
      return toast.error("Please complete at least one service.");
    }

    setIsSaving(true);

    try {
      const companyName = (
        draft.existingCompany || draft.customerName
      ).trim();

      let client = clients.find(
        (item) =>
          item.companyName?.toLowerCase() === companyName.toLowerCase()
      );

      if (!client) {
        client = await apiRequest<any>("/clients", {
          method: "POST",
          body: JSON.stringify({
            companyName,
            phone: draft.customerPhone || draft.contactPhone || null,
            bookers: [
              {
                name:
                  draft.booker.trim() ||
                  draft.contactPerson.trim() ||
                  "Main Booker",
                phone: draft.contactPhone || null,
              },
            ],
          }),
        });

        setClients((old) => [...old, client]);
      }

      const matchingBooker = (client.bookers ?? []).find(
        (item: any) =>
          item.name.toLowerCase() === draft.booker.toLowerCase() &&
          item.isActive
      );

      const payload = {
        ...(isExistingBooking && bookingId
          ? { bookingId }
          : {}),
        clientId: client.id,
        bookerId: matchingBooker?.id ?? null,
        contactName: draft.contactPerson || draft.customerName || null,
        contactPhone: draft.contactPhone || draft.customerPhone || null,
        tourOperator: draft.tourOperator || null,
        notes: draft.welcomeSign || null,
        startDate: draft.travelDate,
        endDate: draft.travelDate,
        touristsCount: 1,
        status: draft.status,
        services: draft.services.map((service) => ({
          ...(isExistingBooking && service.id && !service.id.startsWith("service-")
            ? { id: service.id }
            : {}),
          name: service.name,
          price: String(service.amount ?? 0),
          representativeName: service.supplier || null,
          representativePrice: String(service.cost ?? 0),
        })),
        attachmentIds: [],
      };

      if (selectedFiles.length > 0) {
        const formData = new FormData();
        formData.append("booking", JSON.stringify(payload));

        selectedFiles.forEach((file) => {
          formData.append("files", file);
        });

        await apiRequest("/bookings/save", {
          method: "POST",
          body: formData,
        });
      } else {
        await apiRequest("/bookings/save", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      toast.success(
        isExistingBooking
          ? "Booking updated successfully."
          : status === "Draft"
            ? "Booking saved as draft."
            : "Booking created successfully."
      );

      allowNavigationRef.current = true;
      router.push("/bookings");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to save booking."
      );
    } finally {
      setIsSaving(false);
    }
  };


  return (
    <main className="min-h-screen bg-[#F1F5F9] pb-12">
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
          href="/bookings"
          className="transition hover:text-blue-600"
        >
          Bookings
        </Link>

        <span>/</span>

        <span className="font-semibold text-[#2563EB]">
          {isExistingBooking
            ? isReadOnly
              ? "Booking Details"
              : "Edit Booking"
            : "New Booking"}
        </span>
      </div>

      <h1 className="text-xl font-extrabold leading-tight tracking-tight text-[#142B4A] sm:text-[27px]">
        {isExistingBooking
          ? isReadOnly
            ? "Booking Details"
            : "Edit Booking"
          : "Create New Booking"}
      </h1>

      <p className="mt-1 max-w-[420px] text-[11px] font-medium leading-relaxed text-[#405A7D] sm:text-[13px]">
        {isReadOnly
          ? "Review the complete booking information."
          : isExistingBooking
            ? "Update customer details, travel arrangements and services."
            : "Manage customer details, travel arrangements and services."}
      </p>
    </div>

   

{/* Right: Action Buttons */}
<div className="relative z-10 flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">

  {isReadOnly && bookingId && (
    <button
      type="button"
      onClick={() => router.push(`/bookings/${bookingId}?mode=edit`)}
      className="
        inline-flex w-full items-center justify-center gap-2
        rounded-xl bg-gradient-to-r from-[#3478F6] to-[#1D4ED8]
        px-5 py-2 text-xs font-bold text-white
        shadow-md shadow-blue-800/15
        transition-all duration-200
        hover:-translate-y-0.5 hover:shadow-lg
        active:scale-[0.98]
        sm:w-fit sm:py-3 sm:text-sm
      "
    >
      <Pencil size={15} />
      Edit Booking
    </button>
  )}

  {isExistingBooking && isEditMode && bookingId && (
    <button
      type="button"
      onClick={() => requestNavigation(`/bookings/${bookingId}`)}
      className="
        inline-flex w-full items-center justify-center gap-2
        rounded-xl border border-white/70 bg-white/85
        px-5 py-2 text-xs font-bold text-[#142B4A]
        shadow-sm backdrop-blur-md
        transition-all duration-200
        hover:bg-white active:scale-[0.98]
        sm:w-fit sm:py-3 sm:text-sm
      "
    >
      <Eye size={15} />
      View Booking
    </button>
  )}
<button
  type="button"
  onClick={() => requestNavigation("/bookings")}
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
  Back to Bookings
</button>

</div>
</div>
</header>


      <div className="relative z-10 -mt-2 mx-auto w-full max-w-[1600px] space-y-6 px-4 pb-7 pt-0 sm:-mt-8 sm:px-6 lg:px-8">
        {isLoadingBooking ? (
          <div className="flex min-h-[50vh] items-center justify-center text-sm font-medium text-slate-500">
            Loading booking information...
          </div>
        ) : (
          <>
            {/* Hero Banner */}
            {/* <div className="relative mb-7 overflow-hidden rounded-2xl bg-[#142B4A] p-6 text-white shadow-lg sm:p-8">
          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
          <div className="absolute -bottom-28 right-44 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-100">
                <Sparkles size={14} />
                Your next journey starts here
              </div>

              <h2 className="text-2xl font-bold sm:text-3xl">
                Make every journey
                <span className="block text-[#D6AD60]">
                  an unforgettable experience.
                </span>
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-6 text-blue-100/75">
                Add your customer information, organize travel services and
                prepare a personalized airport welcome experience.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3 rounded-xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6AD60] text-[#142B4A]">
                <ClipboardList size={22} />
              </div>
              <div>
                <p className="text-xs text-blue-100/70">Current services</p>
                <p className="text-2xl font-bold">
                  {draft.services.length.toString().padStart(2, "0")}
                </p>
              </div>
            </div>
          </div>
        </div> */}

            {showSavedMessage && (
              <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                <CheckCircle2 size={20} />
                Booking saved successfully.
              </div>
            )}

            {/* Main Layout */}
            <fieldset
              disabled={isReadOnly}
              className="min-w-0 border-0 p-0 disabled:cursor-default"
            >
              <div className="grid grid-cols-1 items-start gap-7 xl:grid-cols-[minmax(0,1fr)_350px]">
                {/* Booking Form */}
                <div className="space-y-6">


                  {/* Customer Information */}
                  <SectionCard>
                    <SectionHeader
                      number="01"
                      title="Customer Information"
                      description="Enter the personal details of the traveler."
                      icon={User}
                    />

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <Field label="Customer Name" icon={User} required>
                        <input
                          className={`${inputClass} pl-11`}
                          placeholder="Enter customer full name"
                          value={draft.customerName}
                          onChange={(e) =>
                            updateField("customerName", e.target.value)
                          }
                          required
                        />
                      </Field>

                      <Field label="Customer Phone Number" icon={Users} required>
                        <input
                          className={`${inputClass} pl-11`}
                          type="tel"
                          placeholder="+20 1XX XXX XXXX"
                          value={draft.customerPhone}
                          onChange={(e) =>
                            updateField("customerPhone", e.target.value)
                          }
                          required
                        />
                      </Field>
                    </div>
                  </SectionCard>


                  {/* Company Information */}
                  <SectionCard>
                    <SectionHeader
                      number="02"
                      title="Company Information"
                      description="Select an existing company and provide its contact details."
                      icon={Building2}
                    />

                    <div className="space-y-5">
<Field label="Existing Company">
  <CustomDropdown
    icon={<Building2 size={17} />}
    value={draft.existingCompany}
    onChange={(value) => {
  setDraft((previous) => ({
    ...previous,
    existingCompany: value,
    booker: "",
  }));
}}
    options={[
      { label: "Select an existing company", value: "" },
      ...(draft.existingCompany &&
      !COMPANIES.includes(draft.existingCompany)
        ? [
            {
              label: draft.existingCompany,
              value: draft.existingCompany,
            },
          ]
        : []),
      ...COMPANIES.map((company) => ({
        label: company,
        value: company,
      })),
    ]}
  />
</Field>
                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <Field label="Contact Person Name" icon={User}>
                          <input
                            className={`${inputClass} pl-11`}
                            placeholder="Enter contact person's name"
                            value={draft.contactPerson}
                            onChange={(e) =>
                              updateField("contactPerson", e.target.value)
                            }
                          />
                        </Field>

                        <Field label="Contact Phone Number" icon={Users}>
                          <input
                            className={`${inputClass} pl-11`}
                            type="tel"
                            placeholder="Enter contact phone"
                            value={draft.contactPhone}
                            onChange={(e) =>
                              updateField("contactPhone", e.target.value)
                            }
                          />
                        </Field>
                      </div>
                    </div>
                  </SectionCard>

                  {/* Booking Details */}
                  <SectionCard>
                    <SectionHeader
                      number="03"
                      title="Booking Details"
                      description="Specify who manages this booking and its travel arrangements."
                      icon={ClipboardList}
                    />

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
           <Field label="Booker" icon={User} required>
  <CustomDropdown
    icon={<User size={17} />}
    value={draft.booker}
    onChange={(value) => updateField("booker", value)}
    options={[
      {
        label: selectedCompany
          ? bookerOptions.length
            ? "Select a booker"
            : "No bookers available"
          : "Select a company first",
        value: "",
      },
      ...bookerOptions,
    ]}
  />
</Field>

                      {/* <Field label="Company Name" icon={Building2}>
                        <input
                          className={`${inputClass} pl-11`}
                          placeholder="Enter company name"
                          value={draft.bookingCompany}
                          onChange={(e) =>
                            updateField("bookingCompany", e.target.value)
                          }
                        />
                      </Field> */}

                      <Field label="Tour Operator" icon={Plane}>
                        <input
                          className={`${inputClass} pl-11`}
                          placeholder="Enter tour operator"
                          value={draft.tourOperator}
                          onChange={(e) =>
                            updateField("tourOperator", e.target.value)
                          }
                        />
                      </Field>

                      <Field label="Booking Date" icon={CalendarDays} required>
                        <input
                          className={`${inputClass} pl-11`}
                          type="date"
                          value={draft.bookingDate}
                          onChange={(e) =>
                            updateField("bookingDate", e.target.value)
                          }
                          required
                        />
                      </Field>

                      <Field label="Travel Date" icon={CalendarDays} required>
                        <input
                          className={`${inputClass} pl-11`}
                          type="date"
                          value={draft.travelDate}
                          min={draft.bookingDate}
                          onChange={(e) =>
                            updateField("travelDate", e.target.value)
                          }
                          required
                        />
                      </Field>

<Field label="Booking Status">
  <CustomDropdown
    icon={<Clock size={17} />}
    value={draft.status}
    onChange={(value) =>
      updateField("status", value as BookingStatus)
    }
    options={[
      { label: "Pending", value: "Pending" },
      { label: "Confirmed", value: "Confirmed" },
      { label: "Cancelled", value: "Cancelled" },
    ]}
  />
</Field>
                    </div>
                  </SectionCard>

                  {/* Airport Welcome Sign */}
                  <SectionCard>
                    <SectionHeader
                      number="04"
                      title="Airport Welcome Sign"
                      description="Enter the exact text that your airport representative should display."
                      icon={Plane}
                    />

                    <Field label="Welcome Sign Text" icon={MessageSquare}>
                      <textarea
                        className={`${inputClass} min-h-[110px] resize-y pl-11 pt-3`}
                        placeholder="Example: Welcome to Egypt, Mr. Ahmed..."
                        value={draft.welcomeSign}
                        onChange={(e) =>
                          updateField("welcomeSign", e.target.value)
                        }
                      />
                    </Field>

                    {/* <div className="mt-5 overflow-hidden rounded-xl border border-dashed border-blue-200 bg-blue-50/70 p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
                  <Plane size={15} />
                  Airport sign preview
                </div>

                <div className="rounded-lg bg-[#142B4A] px-5 py-7 text-center text-white shadow-inner">
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#D6AD60]">
                    Blue Horizon Welcomes You
                  </p>
                  <p className="text-lg font-bold sm:text-xl">
                    {draft.welcomeSign.trim() ||
                      "Your welcome message will appear here"}
                  </p>
                  <p className="mt-3 text-xs text-blue-200">
                    Welcome to your destination
                  </p>
                </div>
              </div> */}
                  </SectionCard>

                  {/* Additional Services */}
                  <SectionCard>
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="flex-1">
                        <SectionHeader
                          number="05"
                          title="Additional Services"
                          description="Add accommodation, transportation, tours and other travel services."
                          icon={Hotel}
                        />
                      </div>

                      {/* <button
                  type="button"
                  onClick={addService}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#142B4A] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
                >
                  <Plus size={17} />
                  Add Service
                </button> */}
                    </div>

                    <div className="space-y-5">
                      {draft.services.map((service, index) => (
                        <div
                          key={service.id}
                          className="
  rounded-2xl
  border border-[#DCE7F5]
  bg-gradient-to-br from-white to-[#F1F5FC]
  p-4 sm:p-5
  shadow-sm
"
                        >
                          <div className="mb-5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                                <Receipt size={18} />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-[#142B4A]">
                                  Service {String(index + 1).padStart(2, "0")}
                                </p>
                                <p className="text-xs text-slate-500">
                                  Service and supplier details
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeService(service.id)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                              title="Remove service"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <Field label="Service Name" required>
                              <input
                                className={inputClass}
                                placeholder="e.g. Airport Transfer"
                                value={service.name}
                                onChange={(e) =>
                                  updateService(service.id, "name", e.target.value)
                                }
                                required
                              />
                            </Field>

                            <Field label="Service Provider / Supplier" required>
                              <input
                                className={inputClass}
                                placeholder="Enter supplier name"
                                value={service.supplier}
                                onChange={(e) =>
                                  updateService(
                                    service.id,
                                    "supplier",
                                    e.target.value
                                  )
                                }
                                required
                              />
                            </Field>

                            <Field label="Amount (EGP)" required>
                              <div className="relative">
                                <input
                                  className={`${inputClass} pr-14`}
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  placeholder="0.00"
                                  value={service.amount}
                                  onChange={(e) =>
                                    updateService(
                                      service.id,
                                      "amount",
                                      Number(e.target.value)
                                    )
                                  }
                                  required
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                                  EGP
                                </span>
                              </div>
                            </Field>

                            <Field label="Cost (EGP)" required>
                              <div className="relative">
                                <input
                                  className={`${inputClass} pr-14`}
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  placeholder="0.00"
                                  value={service.cost}
                                  onChange={(e) =>
                                    updateService(
                                      service.id,
                                      "cost",
                                      Number(e.target.value)
                                    )
                                  }
                                  required
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                                  EGP
                                </span>
                              </div>
                            </Field>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
                            <span className="text-xs text-slate-500">
                              Service profit
                            </span>
                            <span
                              className={`text-sm font-bold ${Number(service.amount) - Number(service.cost) >= 0
                                  ? "text-emerald-600"
                                  : "text-red-600"
                                }`}
                            >
                              {formatCurrency(
                                Number(service.amount) - Number(service.cost)
                              )}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={addService}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-blue-300 bg-blue-50/50 py-4 text-sm font-semibold text-blue-700 transition hover:border-blue-500 hover:bg-blue-50"
                    >
                      <Plus size={18} />
                      Add another service
                    </button>
                  </SectionCard>

                  {/* Payment & Notes */}
                  {/* <SectionCard>
              <SectionHeader
                number="06"
                title="Payment & Notes"
                description="Record the amount received and any additional booking information."
                icon={Wallet}
              />

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field label="Paid Amount (EGP)" icon={Wallet}>
                  <input
                    className={`${inputClass} pl-11`}
                    type="number"
                    min="0"
                    max={totalAmount}
                    step="0.01"
                    placeholder="Enter amount paid"
                    value={draft.paid}
                    onChange={(e) =>
                      updateField("paid", Number(e.target.value))
                    }
                  />
                </Field>

                <div className="flex items-end">
                  <div className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <p className="mb-1 text-xs text-slate-500">
                      Remaining balance
                    </p>
                    <p className="text-lg font-bold text-[#142B4A]">
                      {formatCurrency(remaining)}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Booking Attachments</label>
                  <input
                    type="file"
                    multiple
                    onChange={(event) => setSelectedFiles(Array.from(event.target.files ?? []))}
                    className="block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-blue-700"
                  />
                  {selectedFiles.length > 0 && <p className="mt-2 text-xs text-slate-500">{selectedFiles.length} file(s) selected: {selectedFiles.map((file) => file.name).join(", ")}</p>}
                </div>

                <div className="md:col-span-2">
                  <Field label="Additional Notes" icon={FileText}>
                    <textarea
                      className={`${inputClass} min-h-[110px] resize-y pl-11 pt-3`}
                      placeholder="Add any special requests or internal notes..."
                      value={draft.notes}
                      onChange={(e) => updateField("notes", e.target.value)}
                    />
                  </Field>
                </div>
              </div>
            </SectionCard> */}

                  {/* Actions */}
                  {!isReadOnly && (
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          const clearedDraft = initialDraft();
                          setDraft(clearedDraft);
                          setSelectedFiles([]);
                          setSavedSnapshot(
                            JSON.stringify({ draft: clearedDraft, selectedFiles: [] })
                          );
                          toast.info("Form cleared.");
                        }}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                      >
                        <X size={17} />
                        Clear Form
                      </button>

                      <div className="flex flex-col gap-3 sm:flex-row">
                        {/* <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => saveBooking("Draft")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#142B4A] bg-white px-6 py-3.5 text-sm font-semibold text-[#142B4A] transition hover:bg-blue-50 disabled:opacity-50"
                >
                  <Save size={17} />
                  Save as Draft
                </button> */}

                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => saveBooking("Created")}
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
                              {isExistingBooking ? "Update Booking" : "Create Booking"}
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Booking Summary Sidebar */}
                <aside className="space-y-5 xl:sticky xl:top-6">
                  <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                    <div className="bg-[#142B4A] p-6 text-white">
                      <div className="mb-4 flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                          <Receipt size={20} />
                        </div>
                        <span className="rounded-full bg-[#D6AD60]/20 px-3 py-1 text-xs font-semibold text-[#F4D89D]">
                          Live Summary
                        </span>
                      </div>

                      <p className="text-sm text-blue-100/70">
                        Total booking amount
                      </p>
                      <h3 className="mt-1 text-3xl font-bold">
                        {formatCurrency(totalAmount)}
                      </h3>
                      <p className="mt-2 text-xs text-blue-100/60">
                        Based on the services you add
                      </p>
                    </div>

                    <div className="p-5">
                      <div className="divide-y divide-slate-100">
                        <SummaryRow
                          label="Number of services"
                          value={String(draft.services.length)}
                        />
                        <SummaryRow
                          label="Supplier costs"
                          value={formatCurrency(totalCost)}
                        />
                        <SummaryRow
                          label="Amount paid"
                          value={formatCurrency(Number(draft.paid))}
                        />
                        <SummaryRow
                          label="Remaining balance"
                          value={formatCurrency(remaining)}
                        />
                      </div>

                      <div className="mt-4 rounded-xl bg-emerald-50 p-4">
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-sm font-medium text-emerald-800">
                            Expected profit
                          </span>
                          <Wallet size={17} className="text-emerald-600" />
                        </div>
                        <p className="text-2xl font-bold text-emerald-700">
                          {formatCurrency(expectedProfit)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Customer Preview */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 className="mb-4 flex items-center gap-2 font-bold text-[#142B4A]">
                      <User size={18} className="text-blue-600" />
                      Customer Overview
                    </h3>

                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                        <User size={22} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#142B4A]">
                          {draft.customerName || "Customer Name"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {draft.customerPhone || "Phone number"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
                      <div className="flex items-center gap-3">
                        <CalendarDays size={17} className="text-slate-400" />
                        <div>
                          <p className="text-xs text-slate-400">Travel date</p>
                          <p className="text-sm font-medium text-slate-700">
                            {draft.travelDate || "Not selected"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Building2 size={17} className="text-slate-400" />
                        <div>
                          <p className="text-xs text-slate-400">
                            Existing company
                          </p>
                          <p className="text-sm font-medium text-slate-700">
                            {draft.existingCompany || "Not selected"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <MapPin size={17} className="text-slate-400" />
                        <div>
                          <p className="text-xs text-slate-400">Tour operator</p>
                          <p className="text-sm font-medium text-slate-700">
                            {draft.tourOperator || "Not specified"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Helpful Note */}
                  <div className="rounded-2xl border border-[#E8D7B5] bg-[#FBF7EE] p-5">
                    <div className="mb-3 flex items-center gap-2 text-[#142B4A]">
                      <Sparkles size={18} className="text-[#B78B3D]" />
                      <h3 className="text-sm font-bold">Booking tip</h3>
                    </div>
                    <p className="text-sm leading-6 text-slate-600">
                      Make sure the welcome sign text matches the customer's
                      preferred name. This helps your airport representative
                      identify the traveler easily.
                    </p>
                  </div>
                </aside>
              </div>
            </fieldset>
          </>
        )}

        {/* Saved bookings preview */}
        {/* {savedBookings.length > 0 && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#142B4A]">
                  Recently Saved Bookings
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Mock bookings saved in this browser.
                </p>
              </div>
              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                {savedBookings.length} bookings
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
                    <th className="pb-3 pr-4 font-semibold">Booking ID</th>
                    <th className="pb-3 pr-4 font-semibold">Customer</th>
                    <th className="pb-3 pr-4 font-semibold">Travel Date</th>
                    <th className="pb-3 pr-4 font-semibold">Total</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {savedBookings.slice(-5).reverse().map((booking) => (
                    <tr
                      key={booking.id}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <td className="py-4 pr-4 font-semibold text-blue-700">
                        {booking.id}
                      </td>
                      <td className="py-4 pr-4 font-medium text-[#142B4A]">
                        {booking.customerName}
                      </td>
                      <td className="py-4 pr-4 text-slate-500">
                        {booking.travelDate}
                      </td>
                      <td className="py-4 pr-4 font-semibold text-slate-700">
                        {formatCurrency(booking.totalAmount)}
                      </td>
                      <td className="py-4">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          {booking.bookingStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )} */}
      </div>

      {pendingNavigation && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-[#0B1F38]/55 px-4 py-6 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPendingNavigation(null);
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
                    You have made changes to this booking that haven’t been saved. Would you like to leave this page?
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
