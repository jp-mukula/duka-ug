import type { Metadata } from "next";
import { shop } from "@/lib/config";

export const metadata: Metadata = { title: "Privacy" };

// ✏️ A simple starting point, written in plain language. It is NOT
// legal advice: before you take real customers' data, read Uganda's
// Data Protection and Privacy Act (2019) and the guidance from the
// Personal Data Protection Office (pdpo.go.ug), and adapt this page.
export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-3 rounded-lg bg-white p-6 text-gray-800 shadow-sm">
      <h1 className="text-2xl font-bold">Privacy</h1>
      <p>
        {shop.name} collects only what we need to deliver your order: your <strong>name</strong>,{" "}
        <strong>phone number</strong> and <strong>delivery address</strong>.
      </p>
      <h2 className="pt-2 text-lg font-semibold">How we use it</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>To call or WhatsApp you about your order and to deliver it.</li>
        <li>We do not sell or share your details with anyone, except the rider delivering your parcel.</li>
        <li>We do not send adverts unless you ask us to.</li>
      </ul>
      <h2 className="pt-2 text-lg font-semibold">Where it is kept</h2>
      <p>
        Orders are stored securely with our database provider (Supabase). Your cart is saved only on your own
        phone or computer.
      </p>
      <h2 className="pt-2 text-lg font-semibold">Your rights</h2>
      <p>
        You can ask us what details we hold about you, ask us to correct them, or ask us to delete them. Contact us
        on WhatsApp.
      </p>
    </article>
  );
}
