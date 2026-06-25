import Link from "next/link";
import { BRAND } from "../lib/brand";

export default function RefundPolicy() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-3xl text-left">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">🔄 Refund Policy</h1>

        <p className="text-gray-700 mb-4">Last updated: <strong>{new Date().toLocaleDateString()}</strong></p>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">1. Introduction</h2>
        <p className="text-gray-700">
          {BRAND.name} ("we", "our", "us") provides a digital, personalized Spiritual Gifts Guide.
          As our service is a digital product, this policy complies with the EU Consumer Rights Directive.
        </p>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">2. Our 7-Day Guarantee</h2>
        <p className="text-gray-700">
          We want your guide to genuinely bless you. If it doesn't, you may request a full refund within
          <strong> 7 days</strong> of purchase — simply email us.
        </p>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">3. Eligibility for Refund</h2>
        <p className="text-gray-700">Refunds will be considered in cases including:</p>
        <ul className="list-disc pl-5 text-gray-700">
          <li>❌ You were charged multiple times due to a technical issue.</li>
          <li>❌ Your guide was <strong>not delivered</strong>.</li>
          <li>❌ There was an error on our part.</li>
          <li>❌ The service did not match the description on our website.</li>
        </ul>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">4. How to Request a Refund</h2>
        <p className="text-gray-700">To request a refund, send an email to:</p>
        <p className="text-gray-700 font-bold">
          📩 <a href={`mailto:${BRAND.supportEmail}`} className="text-indigo-600 hover:underline">{BRAND.supportEmail}</a>
        </p>
        <p className="text-gray-700 mt-2">Please include:</p>
        <ul className="list-disc pl-5 text-gray-700">
          <li>✅ Your <strong>order ID</strong> or the <strong>email used for purchase</strong>.</li>
          <li>✅ A brief explanation of your issue.</li>
          <li>✅ Screenshots (if applicable).</li>
        </ul>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">5. Refund Processing Time</h2>
        <p className="text-gray-700">If approved, the amount will be credited to your original payment method within:</p>
        <ul className="list-disc pl-5 text-gray-700">
          <li>💳 <strong>Credit/Debit Card</strong>: 5–10 business days</li>
          <li>💰 <strong>Stripe</strong>: 3–5 business days</li>
        </ul>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">6. Contact Us</h2>
        <p className="text-gray-700">If you have further questions about refunds, reach out to:</p>
        <p className="text-gray-700 font-bold">
          📩 <a href={`mailto:${BRAND.supportEmail}`} className="text-indigo-600 hover:underline">{BRAND.supportEmail}</a>
        </p>

        <div className="text-center mt-6">
          <Link href="/" className="bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
