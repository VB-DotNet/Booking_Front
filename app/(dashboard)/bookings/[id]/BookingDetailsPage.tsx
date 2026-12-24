"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";

export default function BookingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    apiRequest<any>(`/bookings/${encodeURIComponent(id)}`)
      .then((data) => active && setBooking(data))
      .catch((error) => toast.error(error instanceof Error ? error.message : "Unable to load booking."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);
  if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="animate-spin text-blue-600" /></div>;
  if (!booking) return <main className="p-8"><Link href="/bookings" className="text-blue-600">Back to bookings</Link><p className="mt-4">Booking not found.</p></main>;
  return <main className="min-h-screen bg-[#F1F5F9] p-4 sm:p-8">
    <div className="mx-auto max-w-5xl space-y-6">
      <Link href="/bookings" className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB]"><ArrowLeft size={16}/> Back to bookings</Link>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[#142B4A]">Booking Details</h1>
        <p className="mt-1 text-sm text-slate-500">{booking.client?.companyName} · {booking.status}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Contact", booking.contactName], ["Phone", booking.contactPhone],
            ["Booker", booking.booker?.name], ["Tour Operator", booking.tourOperator],
            ["Start Date", booking.startDate?.slice(0,10)], ["End Date", booking.endDate?.slice(0,10)],
            ["Tourists", booking.touristsCount], ["Notes", booking.notes],
          ].map(([label, value]) => <div key={label} className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 font-medium text-slate-800">{value || "—"}</p></div>)}
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-bold text-[#142B4A]">Services</h2>
        <div className="mt-4 divide-y divide-slate-100">{booking.services?.map((service: any) => <div key={service.id} className="flex flex-wrap justify-between gap-3 py-3 text-sm"><span className="font-medium">{service.name} <span className="text-slate-400">· {service.representativeName || "No representative"}</span></span><span>{service.price}</span></div>)}</div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-bold text-[#142B4A]">Attachments</h2>
        <div className="mt-3 space-y-2">{booking.attachments?.length ? booking.attachments.map((file: any) => <button key={file.id} className="block text-sm text-blue-600 underline" onClick={async () => {
          try {
            const blob = await apiRequest<Blob>(`/bookings/${booking.id}/attachments/${file.id}/download`);
            const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = file.fileName; anchor.click(); URL.revokeObjectURL(url);
          } catch (error) { toast.error(error instanceof Error ? error.message : "Download failed."); }
        }}>{file.fileName}</button>) : <p className="text-sm text-slate-400">No attachments.</p>}</div>
      </section>
    </div>
  </main>;
}
