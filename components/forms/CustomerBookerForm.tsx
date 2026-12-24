"use client";

import React, { useState } from "react";
import {
  Users,
  Landmark,
  UserCheck,
  Plus,
  Trash2,
  Check,
  Phone,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";

export type BookerItem = {
  name: string;
  email: string;
  phoneNumber: string;
};

export type CustomerBookerSubmitPayload = {
  companyName: string;
  phone?: string;
  email?: string;
  bankAccountNumber?: string;
  bankName?: string;
  branchName?: string;
  bookers: {
    name: string;
    phone?: string;
    email?: string;
  }[];
  customers: {
    name: string;
    phoneNumber: string;
    email: string;
    bank: {
      name: string;
      branch: string;
      accountNumber: string;
    };
  };
};

type CustomerBookerFormProps = {
  onSuccess?: (data: CustomerBookerSubmitPayload) => void;
  onCancel?: () => void;
  submitLabel?: string;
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
      <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-blue-100/20 blur-2xl" />
      <div className="pointer-events-none absolute -right-7 top-5 h-28 w-28 rounded-full border-[18px] border-white/30" />
      <div className="pointer-events-none absolute -bottom-12 -right-5 h-36 w-36 rounded-full border border-blue-100/40" />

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

export default function CustomerBookerForm({
  onSuccess,
  onCancel,
  submitLabel = "Create Customer",
}: CustomerBookerFormProps) {
  const [customerValues, setCustomerValues] = useState({
    name: "",
    phoneNumber: "",
    email: "",
    bankName: "",
    bankBranch: "",
    bankAccountNumber: "",
  });

  const [bookers, setBookers] = useState<BookerItem[]>([
    { name: "", email: "", phoneNumber: "" },
  ]);

  const [isSaving, setIsSaving] = useState(false);

  const handleCustomerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCustomerValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleBookerChange = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const { name, value } = e.target;
    setBookers((prev) =>
      prev.map((booker, i) =>
        i === index ? { ...booker, [name]: value } : booker,
      ),
    );
  };

  const addBooker = () => {
    setBookers((prev) => [...prev, { name: "", email: "", phoneNumber: "" }]);
  };

  const removeBooker = (index: number) => {
    setBookers((prev) =>
      prev.length > 1
        ? prev.filter((_, i) => i !== index)
        : [{ name: "", email: "", phoneNumber: "" }],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const companyName = customerValues.name.trim();
    if (!companyName) {
      toast.error("Please enter the customer name.");
      return;
    }

    const cleanedBookers = bookers
      .map((b) => ({
        name: b.name.trim(),
        email: b.email.trim(),
        phone: b.phoneNumber.trim(),
      }))
      .filter((b) => b.name || b.email || b.phone);

    if (cleanedBookers.length === 0) {
      toast.error("Please add at least one booker.");
      return;
    }

    if (cleanedBookers.some((b) => !b.name)) {
      toast.error("Each booker must have a name.");
      return;
    }

    const phone = customerValues.phoneNumber.trim();
    const email = customerValues.email.trim();
    const bankAccountNumber = customerValues.bankAccountNumber.trim();
    const bankName = customerValues.bankName.trim();
    const branchName = customerValues.bankBranch.trim();

    const apiPayload = {
      companyName,
      ...(phone ? { phone } : {}),
      ...(email ? { email } : {}),
      ...(bankAccountNumber ? { bankAccountNumber } : {}),
      ...(bankName ? { bankName } : {}),
      ...(branchName ? { branchName } : {}),
      bookers: cleanedBookers.map((b) => ({
        name: b.name,
        ...(b.phone ? { phone: b.phone } : {}),
        ...(b.email ? { email: b.email } : {}),
      })),
    };

    const resultPayload: CustomerBookerSubmitPayload = {
      ...apiPayload,
      customers: {
        name: companyName,
        phoneNumber: phone,
        email,
        bank: {
          name: bankName,
          branch: branchName,
          accountNumber: bankAccountNumber,
        },
      },
    };

    setIsSaving(true);

    try {
      await apiRequest("/clients", {
        method: "POST",
        body: JSON.stringify(apiPayload),
      });

      toast.success("Customer created successfully!");
      onSuccess?.(resultPayload);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create customer.";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6">
      {/* Customer Information */}
      <SectionCard>
        <SectionHeader
          title="Customer Information"
          description="Enter the personal and contact details of the customer."
          icon={Users}
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>
              Customer Name <span className="ml-1 text-red-500">*</span>
            </label>
            <div className="relative">
              <Users
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate-400"
              />
              <input
                name="name"
                type="text"
                value={customerValues.name}
                onChange={handleCustomerChange}
                placeholder="Enter customer full name"
                className={`${inputClass} pl-11`}
                required
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Customer Phone Number</label>
            <div className="relative">
              <Phone
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate-400"
              />
              <input
                name="phoneNumber"
                type="tel"
                value={customerValues.phoneNumber}
                onChange={handleCustomerChange}
                placeholder="+20 1XX XXX XXXX"
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Email Address</label>
            <div className="relative">
              <Mail
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate-400"
              />
              <input
                name="email"
                type="email"
                value={customerValues.email}
                onChange={handleCustomerChange}
                placeholder="customer@example.com"
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Bank Details */}
      <SectionCard>
        <SectionHeader
          title="Bank Details"
          description="Provide bank name, branch, and account number."
          icon={Landmark}
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Bank Name</label>
            <input
              name="bankName"
              type="text"
              value={customerValues.bankName}
              onChange={handleCustomerChange}
              placeholder="Enter bank name"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Branch</label>
            <input
              name="bankBranch"
              type="text"
              value={customerValues.bankBranch}
              onChange={handleCustomerChange}
              placeholder="Enter branch"
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Account Number</label>
            <input
              name="bankAccountNumber"
              type="text"
              value={customerValues.bankAccountNumber}
              onChange={handleCustomerChange}
              placeholder="Enter account number"
              className={inputClass}
            />
          </div>
        </div>
      </SectionCard>

      {/* Bookers */}
      <SectionCard>
        <SectionHeader
          title="Bookers"
          description="Specify who manages bookings for this customer."
          icon={UserCheck}
        />

        <div className="space-y-5">
          {bookers.map((booker, index) => (
            <div
              key={index}
              className="rounded-2xl border border-[#DCE7F5] bg-gradient-to-br from-white to-[#F1F5FC] p-4 shadow-sm sm:p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="rounded-full bg-[#EEF2FC] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#142B4A]">
                  Booker #{index + 1}
                </span>

                {bookers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeBooker(index)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    title="Remove booker"
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Booker Name <span className="ml-1 text-red-500">*</span>
                  </label>
                  <input
                    name="name"
                    type="text"
                    value={booker.name}
                    onChange={(e) => handleBookerChange(index, e)}
                    placeholder="Enter booker name"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Phone Number</label>
                  <input
                    name="phoneNumber"
                    type="tel"
                    value={booker.phoneNumber}
                    onChange={(e) => handleBookerChange(index, e)}
                    placeholder="+20 1XX XXX XXXX"
                    className={inputClass}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Email</label>
                  <input
                    name="email"
                    type="email"
                    value={booker.email}
                    onChange={(e) => handleBookerChange(index, e)}
                    placeholder="booker@example.com"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addBooker}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-blue-300 bg-blue-50/50 py-4 text-sm font-semibold text-blue-700 transition hover:border-blue-500 hover:bg-blue-50"
        >
          <Plus size={18} />
          Add another booker
        </button>
      </SectionCard>

      <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-50"
        >
          <Check size={18} />
          {isSaving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
