
"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <section className="min-h-screen bg-[#0A0A0A] py-20">
      <div className="container-main">
        <p className="section-label">Get in touch</p>

        <h1 className="mt-4 text-5xl font-black">
          CONTACT <span className="text-[#E32932]">US.</span>
        </h1>

        <p className="mt-5 max-w-xl text-gray-400">
          Have a question about our menu or an order? Send us a message.
        </p>

        <div className="mt-14 grid gap-12 lg:grid-cols-2">
          <div className="space-y-8">
            <div className="flex gap-5">
              <MapPin className="text-[#E32932]" size={25} />
              <div>
                <h3 className="font-bold">Our location</h3>
                <p className="mt-2 text-sm text-gray-400">
                  Polokwane, Limpopo, South Africa
                </p>
              </div>
            </div>

            <div className="flex gap-5">
              <Phone className="text-[#E32932]" size={25} />
              <div>
                <h3 className="font-bold">Telephone</h3>
                <p className="mt-2 text-sm text-gray-400">
                  Contact details coming soon.
                </p>
              </div>
            </div>

            <div className="flex gap-5">
              <Mail className="text-[#E32932]" size={25} />
              <div>
                <h3 className="font-bold">Email</h3>
                <p className="mt-2 text-sm text-gray-400">
                  Contact details coming soon.
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              setSubmitted(true);
            }}
            className="space-y-5 rounded-xl border border-white/10 bg-[#151515] p-7"
          >
            <h2 className="text-2xl font-black">Send us a message</h2>

            <input
              required
              placeholder="Your name"
              className="w-full rounded-lg border border-white/10 bg-[#0A0A0A] p-4 outline-none focus:border-[#E32932]"
            />

            <input
              required
              type="email"
              placeholder="Your email address"
              className="w-full rounded-lg border border-white/10 bg-[#0A0A0A] p-4 outline-none focus:border-[#E32932]"
            />

            <textarea
              required
              rows={5}
              placeholder="How can we help?"
              className="w-full resize-none rounded-lg border border-white/10 bg-[#0A0A0A] p-4 outline-none focus:border-[#E32932]"
            />

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-3 rounded-lg bg-[#E32932] p-4 font-bold hover:bg-[#B91924]"
            >
              <Send size={18} />
              Send message
            </button>

            {submitted && (
              <p className="text-sm text-yellow-400">
                The contact form is not connected to the backend yet.
                Your message has not been sent.
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
