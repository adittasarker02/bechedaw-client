"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { toast } from "sonner";
import { emailError } from "@/lib/validate";
import { Field } from "@/components/ui";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  function submit(e) {
    e.preventDefault();
    const found = {
      name: form.name.trim().length < 2 ? "Enter your name" : "",
      email: emailError(form.email),
      message: form.message.trim().length < 10 ? "Write at least 10 characters" : "",
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    toast.success("Message sent. We reply within one working day.");
    setForm({ name: "", email: "", message: "" });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-extrabold">Contact us</h1>
      <p className="mt-2 text-mute">Questions about an order, a listing or becoming a seller? Write to us.</p>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <form onSubmit={submit} className="card space-y-4 p-6" noValidate>
          <Field label="Your name" error={errors.name}><input className="input" value={form.name} onChange={set("name")} /></Field>
          <Field label="Email" error={errors.email}><input className="input" type="email" value={form.email} onChange={set("email")} /></Field>
          <Field label="Message" error={errors.message}><textarea className="input min-h-36" value={form.message} onChange={set("message")} /></Field>
          <button className="btn btn-primary">Send message</button>
        </form>
        <ul className="card h-fit space-y-5 p-6">
          {[[MapPin, "House 14, Road 7, Dhanmondi, Dhaka 1209"], [Phone, "+880 1700 000000"], [Mail, "hello@bechedaw.com"], [Clock, "Sat to Thu, 10am to 7pm"]].map(([Icon, t]) => (
            <li key={t} className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-nil-100"><Icon size={18} /></span><span className="pt-2">{t}</span></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
