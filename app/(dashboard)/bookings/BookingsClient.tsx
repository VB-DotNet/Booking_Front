"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import CustomDropdown from "@/components/ui/CustomDropdown";
import { apiRequest } from "@/lib/api";
import { toast } from "sonner";
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock3,
  FileText,
  Plus,
  Search,
  Sparkles,
  ArrowUpDown ,
  XCircle,
  RotateCcw,
  CalendarCheck ,
} from "lucide-react";
import { useRouter } from "next/navigation";
type BookingService = {
  id: string;
  name: string;
  amount: number;
  supplier: string;
  cost: number;
};

type Booking = {
  id: string;
  customerName: string;
  customerPhone: string;
  existingCompany?: string;
  bookingCompany?: string;
  booker?: string;
  tourOperator?: string;
  bookingDate?: string;
  travelDate: string;
  status: "Pending" | "Confirmed" | "Cancelled";
  bookingStatus: "Draft" | "Created";
  paid: number;
  services: BookingService[];
  totalAmount: number;
  totalCost: number;
  expectedProfit: number;
  remaining: number;
  createdAt: string;
};

type StatusFilter =
  "All" | "Created" | "Draft" | "Pending" | "Confirmed" | "Cancelled";

const money = (value: number) =>
  new Intl.NumberFormat("en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const dateLabel = (value?: string) => {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

function bookingStatus(booking: Booking) {
  return booking.bookingStatus === "Draft"
    ? "Draft"
    : booking.status || "Pending";
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Created: "border-blue-100 bg-blue-50 text-blue-700",
    Draft: "border-slate-200 bg-slate-100 text-slate-600",
    Pending: "border-amber-100 bg-amber-50 text-amber-700",
    Confirmed: "border-emerald-100 bg-emerald-50 text-emerald-700",
    Cancelled: "border-red-100 bg-red-50 text-red-700",
  };
  const Icon =
    status === "Confirmed"
      ? CheckCircle2
      : status === "Cancelled"
        ? XCircle
        : status === "Draft"
          ? FileText
          : Clock3;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[status] || styles.Created}`}
    >
      <Icon size={13} />
      {status}
    </span>
  );
}

function StatCard({
  title,
  value,
  note,
  icon: Icon,
  iconClass,
  iconBg,
}: {
  title: string;
  value: string | number;
  note: string;
  icon: React.ElementType;
  iconClass: string;
  iconBg: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-2xl font-bold tracking-tight text-[#142B4A]">
            {value}
          </p>
          <p className="mt-2 text-xs text-slate-400">{note}</p>
        </div>
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg} ${iconClass}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

export default function BookingsPage() {
  const router = useRouter();

const openBooking = (id: string) => {
  router.push(`/bookings/${id}`);
};
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [travelFrom, setTravelFrom] = useState("");
  const [travelTo, setTravelTo] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "amount">(
    "newest",
  );

  useEffect(() => {
    let mounted = true;
   apiRequest<any>("/bookings")
  .then((response) => {
    console.log("[BOOKINGS] Raw API response:", response);
    console.log(
      "[BOOKINGS] Is array:",
      Array.isArray(response)
    );

    const rows = Array.isArray(response)
      ? response
      : Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response?.bookings)
          ? response.bookings
          : Array.isArray(response?.data?.bookings)
            ? response.data.bookings
            : null;

    if (!rows) {
      console.error(
        "[BOOKINGS] Unexpected response structure:",
        response
      );

      toast.error("Unexpected bookings API response.");
      return;
    }

    if (!mounted) return;

    setBookings(
      rows.map((row: any) => {
        const services = Array.isArray(row.services)
          ? row.services.map((service: any) => ({
              id: service.id,
              name: service.name,
              amount: Number(service.price ?? 0),
              supplier: service.representativeName ?? "",
              cost: Number(service.representativePrice ?? 0),
            }))
          : [];

        const totalAmount = services.reduce(
          (sum: number, item: any) => sum + item.amount,
          0
        );

        const totalCost = services.reduce(
          (sum: number, item: any) => sum + item.cost,
          0
        );

        return {
          id: row.id,
          customerName: row.client?.companyName ?? "—",
          customerPhone:
            row.contactPhone ?? row.client?.phone ?? "",
          existingCompany: row.client?.companyName,
          bookingCompany: row.client?.companyName,
          booker: row.booker?.name ?? "",
          tourOperator: row.tourOperator ?? "",
          travelDate: row.startDate,
          status: row.status,
          bookingStatus: "Created" as const,
          paid: 0,
          services,
          totalAmount,
          totalCost,
          expectedProfit: totalAmount - totalCost,
          remaining: totalAmount,
          createdAt: row.createdAt,
        };
      })
    );
  })
      .catch((error) =>
        toast.error(
          error instanceof Error ? error.message : "Unable to load bookings.",
        ),
      )
      .finally(() => mounted && setHydrated(true));
    return () => {
      mounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const created = bookings.filter((b) => b.bookingStatus === "Created");
    return {
      total: bookings.length,
      confirmed: bookings.filter((b) => bookingStatus(b) === "Confirmed")
        .length,
      drafts: bookings.filter((b) => b.bookingStatus === "Draft").length,
      value: created.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0),
    };
  }, [bookings]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    let result = bookings.filter((booking) => {
      const matchesSearch =
        !query ||
        [
          booking.id,
          booking.customerName,
          booking.customerPhone,
          booking.existingCompany,
          booking.bookingCompany,
          booking.booker,
          booking.tourOperator,
          ...(booking.services || []).map((service) => service.name),
          ...(booking.services || []).map((service) => service.supplier),
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(query),
        );

      const state = bookingStatus(booking);
      const matchesStatus =
        statusFilter === "All" ||
        state === statusFilter ||
        (statusFilter === "Created" && booking.bookingStatus === "Created");
      const date = (booking.travelDate || "").slice(0, 10);
      const matchesFrom = !travelFrom || date >= travelFrom;
      const matchesTo = !travelTo || date <= travelTo;
      return matchesSearch && matchesStatus && matchesFrom && matchesTo;
    });

    if (sortBy === "amount") {
      result = [...result].sort(
        (a, b) => Number(b.totalAmount || 0) - Number(a.totalAmount || 0),
      );
    } else {
      result = [...result].sort((a, b) => {
        const left = a.createdAt || a.bookingDate || "";
        const right = b.createdAt || b.bookingDate || "";
        return sortBy === "newest"
          ? right.localeCompare(left)
          : left.localeCompare(right);
      });
    }
    return result;
  }, [bookings, search, statusFilter, travelFrom, travelTo, sortBy]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setTravelFrom("");
    setTravelTo("");
    setSortBy("newest");
  };

  const hasFilters = Boolean(
    search || statusFilter !== "All" || travelFrom || travelTo,
  );

  return (
    <main className="min-h-screen bg-[#F1F5F9] pb-10">
  



<header className="relative isolate h-[200px] overflow-hidden  ">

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
    className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[140px] w-full object-fill "
  />

  {/* Header content */}
  <div className="relative z-10 flex h-full items-center px-4 sm:px-8 lg:px-10">
    <div className="flex min-w-0 items-center gap-3 sm:gap-4">

      {/* Icon */}
      <div className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full border border-[#E8C77F] bg-gradient-to-br from-[#F8E6B5] to-[#D6AD60] text-[#142B4A] shadow-lg sm:h-[58px] sm:w-[58px]">
        <CalendarDays size={25} strokeWidth={2.4} />
      </div>

      {/* Title */}
      <div className="min-w-0">
        <div className="mb-1.5 flex items-center gap-2 text-[10px] font-medium text-[#506C91] sm:text-[11px]">
          <span>Dashboard</span>
          <span>/</span>
          <span className="font-semibold text-[#2563EB]">Bookings</span>
        </div>

        <h1 className="text-xl font-extrabold leading-tight tracking-tight text-[#142B4A] sm:text-[27px]">
          Booking Management
        </h1>

        <p className="mt-1 max-w-[280px] text-[11px] font-medium leading-relaxed text-[#405A7D] sm:max-w-none sm:text-[13px]">
          View, search and manage all your travel bookings.
        </p>
      </div>

    </div>
  </div>
</header>


     <div className="relative z-10 -mt-8 mx-auto w-full max-w-[1600px] space-y-6 px-4 pb-7 pt-0 sm:px-6 lg:px-8">
    
       <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          

<div className="relative isolate flex flex-col justify-between gap-5 overflow-hidden bg-[#142B4A] px-6 py-6 text-white shadow-lg sm:flex-row sm:items-center sm:px-8 sm:py-6">

  {/* Decorative Background */}
  <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/[0.04]" />
  <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border border-white/[0.06]" />
  <div className="pointer-events-none absolute bottom-0 left-1/3 h-32 w-64 rounded-full bg-blue-500/10 blur-3xl" />

  {/* Left: Title + Booking Count */}
  <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">

    <div>
      <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
        All Bookings
      </h2>

      <p className="mt-2 text-sm leading-6 text-blue-100/75">
        Search and manage your booking records.
      </p>
        <div className="mt-3 inline-flex items-center gap-2">
      <CalendarCheck  size={15} className="text-[#E8C77F]" />

      <span className="text-xs font-semibold text-[#E8C77F]">
           {filtered.length} of {bookings.length}{" "}
      {bookings.length === 1 ? "booking" : "bookings"}
      </span>
    </div>
    </div>


  </div>
{/* Right: Booking Count + Create Booking */}


  {/* Booking Count */}
  {/* <div className="inline-flex items-center gap-2.5 rounded-xl border border-[#D6AD60]/30 bg-white/10 px-4 py-3 shadow-sm backdrop-blur-sm">
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#D6AD60] text-[#142B4A]">
      <ClipboardList size={19} />
    </div>

    <span className="whitespace-nowrap text-sm font-bold tracking-wide text-white">
      {filtered.length} of {bookings.length}{" "}
      {bookings.length === 1 ? "booking" : "bookings"}
    </span>
  </div> */}

  {/* Original Create Booking Button - unchanged */}
  <div className="relative z-10 flex shrink-0 items-center gap-3 sm:justify-end">
  <Link
    href="/bookings/new"
    className="group inline-flex h-[46px] items-center justify-center gap-2.5 rounded-xl border border-blue-400/30 bg-gradient-to-r from-[#3478F6] to-[#1D4ED8] px-6 text-sm font-bold text-white shadow-[0_5px_18px_rgba(37,99,235,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(37,99,235,0.4)] active:scale-[0.98]"
  >
    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 transition-transform duration-300 group-hover:rotate-90">
      <Plus size={18} strokeWidth={2.7} />
    </span>

    Create New Booking
  </Link>
</div>

</div>


          <div className="space-y-4 border-b border-slate-100 bg-slate-50/60 p-4 sm:p-5">
         
<div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">

  {/* Search - Takes all available space */}
  <div className="relative min-w-0 flex-1">
    <Search
      size={18}
      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
    />

    <input
      type="search"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      placeholder="Search booking ID, customer, phone, company or service..."
      className="
        w-full rounded-xl
        border border-slate-200
        bg-white/80
        py-3 pl-11 pr-4
        text-sm text-[#142B4A]
        outline-none transition-all duration-200
        placeholder:text-slate-400
        hover:border-blue-200
        focus:border-[#2563EB]
        focus:ring-4 focus:ring-blue-500/10
      "
    />
  </div>

  {/* Booking Count - Light transparent style */}
  {/* <div className="
    inline-flex shrink-0 items-center gap-2.5
    rounded-xl border border-[#D6AD60]/40
    bg-[#F1F6FD]/80
    px-4 py-2.5
    shadow-sm
    transition-colors
  "> */}
    
   {/* <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D6AD60] text-[#142B4A]">
      <ClipboardList size={17} />
    </div> */}

    {/* <span className="whitespace-nowrap text-sm font-bold text-black">
      {filtered.length} of {bookings.length}{" "}
      {bookings.length === 1 ? "booking" : "bookings"}
    </span> */}
  </div>

{/* </div> */}

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    "All",
                    "Created",
                    "Draft",
                    "Pending",
                    "Confirmed",
                    "Cancelled",
                  ] as StatusFilter[]
                ).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${statusFilter === status ? "bg-[#142B4A] text-white shadow-sm" : "border border-slate-200 bg-white text-slate-500 hover:border-blue-200 hover:text-blue-700"}`}
                  >
                    {status}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 lg:ml-auto">
                <input
                  aria-label="Travel date from"
                  type="date"
                  value={travelFrom}
                  onChange={(e) => setTravelFrom(e.target.value)}
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-600 outline-none focus:border-blue-400"
                />
                <input
                  aria-label="Travel date to"
                  type="date"
                  min={travelFrom || undefined}
                  value={travelTo}
                  onChange={(e) => setTravelTo(e.target.value)}
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-600 outline-none focus:border-blue-400"
                />
            <div className="w-full sm:w-auto">
  <CustomDropdown
    value={sortBy}
    onChange={(value) => setSortBy(value as typeof sortBy)}
    icon={<ArrowUpDown size={15} />}
    width="w-full"
    options={[
      { label: "Newest First", value: "newest" },
      { label: "Oldest First", value: "oldest" },
      { label: "Highest Amount", value: "amount" },
    ]}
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

          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[1050px] text-left">
              <thead>
  <tr className="border-b border-slate-100 bg-white text-[11px] font-bold uppercase tracking-wider text-slate-400">
    <th className="px-6 py-4 text-left align-middle">Customer</th>
    <th className="px-6 py-4 text-center">Travel Date</th>
    <th className="px-6 py-4 text-center">Services</th>
    <th className="px-6 py-4 text-center">Total Amount</th>
    <th className="px-6 py-4 text-center">Paid</th>
    <th className="px-6 py-4 text-center">Status</th>
  </tr>
</thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((booking) => (
                  <tr
  key={booking.id}
onClick={() => openBooking(booking.id)}
onKeyDown={(e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openBooking(booking.id);
  }
}}
tabIndex={0}
role="link"
aria-label={`View booking ${booking.id}`}
  className="cursor-pointer transition hover:bg-blue-50/50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
>
                    {/* <td className="px-6 py-5">
                      <p className="font-semibold text-blue-700">
                        {booking.id}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Created {dateLabel(booking.createdAt)}
                      </p>
                    </td> */}
                    <td className="px-6 py-5 align-middle">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-700">
                          {(booking.customerName || "?")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[170px] truncate font-semibold text-[#142B4A]">
                            {booking.customerName || "Unnamed customer"}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {booking.customerPhone || "No phone"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center align-middle">
  <div className="flex items-center justify-center gap-2 text-sm font-medium text-slate-700">
    <CalendarDays size={15} className="text-slate-400" />
    {dateLabel(booking.travelDate)}
  </div>
</td>
                   <td className="px-6 py-5 text-center align-middle">
  <div className="mx-auto flex max-w-[190px] flex-wrap justify-center gap-1.5">
    {(booking.services || []).slice(0, 2).map((service) => (
      <span
        key={service.id || service.name}
        className="rounded-md bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-700"
      >
        {service.name}
      </span>
    ))}

    {(booking.services?.length || 0) > 2 && (
      <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-500">
        +{booking.services.length - 2}
      </span>
    )}
  </div>
</td><td className="px-6 py-5 text-center align-middle text-sm font-bold text-[#142B4A]">
  {money(booking.totalAmount)}
</td>
                 <td className="px-6 py-5 text-center align-middle text-sm text-slate-600">
  {money(booking.paid)}
</td>
                  <td className="px-6 py-5 text-center align-middle">
  <div className="flex justify-center">
    <StatusBadge status={bookingStatus(booking)} />
  </div>
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:hidden">
            {filtered.map((booking) => (
              <article
                key={booking.id}
                onClick={() => openBooking(booking.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openBooking(booking.id);
                  }
                }}
                tabIndex={0}
                role="link"
                aria-label={`View booking ${booking.id}`}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#142B4A] text-sm font-bold text-white">
                      {(booking.customerName || "?").slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#142B4A]">
                        {booking.customerName || "Unnamed customer"}
                      </p>
                      {/* <p className="mt-1 text-xs text-slate-400">
                        {booking.id}
                      </p> */}
                    </div>
                  </div>
                  <StatusBadge status={bookingStatus(booking)} />
                </div>
                <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs text-slate-400">Travel Date</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {dateLabel(booking.travelDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Total Amount</p>
                    <p className="mt-1 text-sm font-bold text-[#142B4A]">
                      {money(booking.totalAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Phone Number</p>
                    <p className="mt-1 truncate text-sm font-medium text-slate-700">
                      {booking.customerPhone || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Paid Amount</p>
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {money(booking.paid)}
                    </p>
                  </div>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="mb-2 text-xs font-semibold text-slate-400">
                    SERVICES
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(booking.services || []).map((service) => (
                      <span
                        key={service.id || service.name}
                        className="rounded-md bg-blue-50 px-2 py-1 text-xs text-blue-700"
                      >
                        {service.name}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {hydrated && filtered.length === 0 && (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <ClipboardList size={29} />
              </div>
              <h3 className="mt-5 text-lg font-bold text-[#142B4A]">
                {bookings.length === 0
                  ? "No bookings yet"
                  : "No matching bookings"}
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                {bookings.length === 0
                  ? "Start managing your travel arrangements by creating your first booking."
                  : "Try adjusting your search or filters to find the booking you're looking for."}
              </p>
              {bookings.length === 0 ? (
                <Link
                  href="/bookings/new"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <Plus size={17} /> Create First Booking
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
    </main>
  );
}
