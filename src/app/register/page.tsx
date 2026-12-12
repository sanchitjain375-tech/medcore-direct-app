"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const ESTABLISHMENT_TYPES = [
  { value: "DIAGNOSTIC_LAB", label: "Diagnostic Laboratory" },
  { value: "PATHOLOGY_LAB", label: "Pathology Laboratory" },
  { value: "HOSPITAL", label: "Hospital" },
  { value: "NURSING_HOME", label: "Nursing Home" },
  { value: "CLINIC", label: "Clinic" },
  { value: "INDEPENDENT_PRACTITIONER", label: "Independent Doctor / Practitioner" },
  { value: "SAMPLE_COLLECTION_CENTRE", label: "Sample Collection Centre" },
  { value: "VETERINARY_CLINIC", label: "Veterinary Clinic" },
  { value: "VETERINARY_HOSPITAL", label: "Veterinary Hospital" },
  { value: "OTHER_HEALTHCARE", label: "Other Eligible Healthcare Establishment" },
];

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    businessName: "",
    establishmentType: "PATHOLOGY_LAB",
    ownerName: "",
    mobile: "",
    email: "",
    password: "",
    gstin: "",
    addressLine1: "",
    pincode: "110026",
  });
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Registration failed");
      return;
    }
    router.push("/dashboard");
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Register Your Healthcare Facility</h1>
      <p className="mt-1 text-sm text-slate-600">
        Onboard in minutes to order medical, surgical, and lab supplies.
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Establishment Type</label>
          <select
            value={form.establishmentType}
            onChange={(e) => setForm({ ...form, establishmentType: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5"
          >
            {ESTABLISHMENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <input
          type="text"
          required
          placeholder="Business / Facility Name"
          value={form.businessName}
          onChange={(e) => setForm({ ...form, businessName: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
        />
        <input
          type="text"
          required
          placeholder="Owner / Administrator Name"
          value={form.ownerName}
          onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            maxLength={10}
            placeholder="10-digit Mobile"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, "") })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
          />
          <input
            type="text"
            required
            maxLength={6}
            placeholder="6-digit PIN Code"
            value={form.pincode}
            onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, "") })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
          />
        </div>
        <input
          type="email"
          required
          placeholder="Email Address"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
        />
        <input
          type="password"
          required
          minLength={8}
          placeholder="Password (min 8 characters)"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
        />
        <input
          type="text"
          required
          placeholder="Facility Address"
          value={form.addressLine1}
          onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
        />
        <input
          type="text"
          placeholder="GSTIN (Optional)"
          value={form.gstin}
          onChange={(e) => setForm({ ...form, gstin: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5"
        />
        <button
          type="submit"
          className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Create Facility Account
        </button>
      </form>
    </div>
  );
}
