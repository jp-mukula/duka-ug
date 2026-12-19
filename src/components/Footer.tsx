import Link from "next/link";
import { shop } from "@/lib/config";

export default function Footer() {
  return (
    <footer className="mt-10 bg-gray-900 text-sm text-gray-300">
      <div className="mx-auto grid max-w-6xl gap-6 px-3 py-8 sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-white">{shop.name}</p>
          <p>{shop.tagline}.</p>
        </div>
        <div>
          <p className="font-semibold text-white">How to pay</p>
          <p>Cash or Mobile Money on delivery.</p>
          <p>MTN MoMo and Airtel Money online: coming soon.</p>
        </div>
        <div>
          <p className="font-semibold text-white">Delivery</p>
          <p>Kampala, Entebbe and Wakiso: same or next day.</p>
          <p>Upcountry: 2 to 3 days by bus courier.</p>
        </div>
      </div>
      <p className="border-t border-gray-800 py-4 text-center text-xs">
        © {shop.name} ·{" "}
        <Link href="/privacy" className="underline">
          Privacy
        </Link>
      </p>
    </footer>
  );
}
