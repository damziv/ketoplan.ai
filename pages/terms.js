import Link from "next/link";
import { BRAND } from "../lib/brand";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-3xl text-left">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">📜 Terms and Conditions</h1>

        <p className="text-gray-700 mb-4">Last updated: <strong>{new Date().toLocaleDateString()}</strong></p>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">1. Introduction</h2>
        <p className="text-gray-700">
          Welcome to {BRAND.name} ("we", "our", "us"). These Terms and Conditions govern your use of our website and services.
          By accessing or using our platform, you agree to these Terms in full.
        </p>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">2. User Eligibility</h2>
        <p className="text-gray-700">
          You must be at least <strong>18 years old</strong> to use this website. By using our services, you confirm that you meet this requirement.
        </p>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">3. Services Provided</h2>
        <p className="text-gray-700">
          {BRAND.name} provides a Scripture-based spiritual gifts assessment and a personalized digital guide based on your answers.
          Our content is for personal encouragement and reflection and does <strong>not</strong> constitute professional, medical, or pastoral counseling.
        </p>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">4. Account and Payment</h2>
        <ul className="list-disc pl-5 text-gray-700">
          <li>You agree to provide accurate information, including a valid email for delivery of your guide.</li>
          <li>We process payments securely via <strong>Stripe</strong>, and we do not store payment details.</li>
          <li>Your purchase is a <strong>one-time payment</strong>. There is no subscription.</li>
        </ul>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">5. Refund Policy</h2>
        <p className="text-gray-700">
          Please read our
          <Link href="/refund-policy" className="text-indigo-600 hover:underline"> Refund Policy</Link>. Refund requests must be made within <strong>7 days</strong> of purchase.
        </p>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">6. Data Protection (GDPR Compliance)</h2>
        <p className="text-gray-700">
          We respect your privacy and comply with the General Data Protection Regulation (GDPR).
          Your personal data is stored securely and is not sold to third parties.
          You can request data deletion at any time via <a href={`mailto:${BRAND.supportEmail}`} className="text-indigo-600 hover:underline">{BRAND.supportEmail}</a>.
        </p>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">7. Acceptable Use</h2>
        <ul className="list-disc pl-5 text-gray-700">
          <li>You must not misuse our platform, including hacking or attempting to extract unauthorized data.</li>
          <li>Your personalized guide is for personal use only and may not be resold or redistributed.</li>
        </ul>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">8. Liability & Disclaimer</h2>
        <p className="text-gray-700">
          {BRAND.name} is provided "as is". The assessment is intended for reflection and encouragement, and we make no guarantees
          about specific outcomes. You remain responsible for your own decisions.
        </p>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">9. Changes to Terms</h2>
        <p className="text-gray-700">We may update these Terms from time to time. The latest version will always be available on this page.</p>

        <h2 className="text-xl font-semibold text-gray-800 mt-6">10. Contact Us</h2>
        <p className="text-gray-700">
          If you have any questions about these Terms, contact us at
          <a href={`mailto:${BRAND.supportEmail}`} className="text-indigo-600 hover:underline"> {BRAND.supportEmail}</a>.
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
