import { BRAND } from '../lib/brand';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-3xl text-left">
        <h1 className="text-3xl font-bold mb-4 text-gray-900 text-center">Privacy Policy</h1>
        <p className="text-gray-600 mb-4 text-sm text-center">Last updated: {new Date().toLocaleDateString()}</p>

        <p className="text-gray-700 mb-4">
          Welcome to {BRAND.name}. Your privacy is important to us. This Privacy Policy explains how we collect, process, and protect your personal data in accordance with the General Data Protection Regulation (GDPR) (EU) 2016/679 and other applicable data protection laws.
        </p>

        <h2 className="text-xl font-semibold text-gray-900 mt-6">1. Data Controller</h2>
        <p className="text-gray-700 mt-2">The Data Controller responsible for processing your personal data under this policy is:</p>
        <p className="text-gray-900 font-bold mt-2">{BRAND.companyName}</p>
        <p className="text-gray-900">📍 Address: {BRAND.address}</p>
        <p className="text-gray-900">📩 Email: {BRAND.supportEmail}</p>

        <h2 className="text-xl font-semibold text-gray-900 mt-6">2. What Personal Data We Collect</h2>
        <p className="text-gray-700 mt-2">We collect and process the following data:</p>
        <ul className="list-disc ml-6 text-gray-700 mt-2">
          <li><strong>Email address</strong> – Required to deliver your personalized Spiritual Gifts Guide.</li>
          <li><strong>Quiz responses</strong> – Used to calculate your spiritual gift result.</li>
          <li><strong>Payment details</strong> – Processed securely by Stripe (we do <strong>not</strong> store card details).</li>
          <li><strong>Technical data</strong> – IP address, browser type, and device info (for security and analytics).</li>
          <li><strong>User activity data</strong> – Interactions with our platform to improve our services.</li>
        </ul>

        <h2 className="text-xl font-semibold text-gray-900 mt-6">3. Legal Basis for Data Processing</h2>
        <p className="text-gray-700 mt-2">We process your personal data in compliance with Article 6 of the GDPR:</p>
        <ul className="list-disc ml-6 text-gray-700 mt-2">
          <li>📌 <strong>Consent</strong> – When you provide personal data to receive your result.</li>
          <li>📌 <strong>Contractual necessity</strong> – To deliver the guide you purchased.</li>
          <li>📌 <strong>Legitimate interest</strong> – For fraud prevention, analytics, and improvements.</li>
          <li>📌 <strong>Legal obligations</strong> – Compliance with tax, legal, and regulatory requirements.</li>
        </ul>

        <h2 className="text-xl font-semibold text-gray-900 mt-6">4. How We Use Your Data</h2>
        <ul className="list-disc ml-6 text-gray-700 mt-2">
          <li>📩 Deliver your personalized Spiritual Gifts Guide via email.</li>
          <li>🔒 Process and verify payments (via Stripe).</li>
          <li>📊 Improve user experience through analytics.</li>
          <li>🛡️ Maintain security and prevent fraud.</li>
        </ul>

        <h2 className="text-xl font-semibold text-gray-900 mt-6">5. Data Retention</h2>
        <p className="text-gray-700 mt-2">We retain your personal data only for as long as necessary to fulfill the purpose of collection or as required by law. Payment records are kept for tax & compliance purposes; email and quiz data are retained until you request deletion.</p>

        <h2 className="text-xl font-semibold text-gray-900 mt-6">6. Data Security</h2>
        <ul className="list-disc ml-6 text-gray-700 mt-2">
          <li>🔒 <strong>Encryption</strong> – Stored data is encrypted.</li>
          <li>🔐 <strong>Secure Payments</strong> – Handled by Stripe.</li>
          <li>🛡️ <strong>Access Control</strong> – Only authorized personnel can access personal data.</li>
        </ul>

        <h2 className="text-xl font-semibold text-gray-900 mt-6">7. Third-Party Data Sharing</h2>
        <p className="text-gray-700 mt-2">We only share data with trusted third-party providers when necessary for service functionality:</p>
        <ul className="list-disc ml-6 text-gray-700 mt-2">
          <li><strong>Stripe</strong> – Payment processing.</li>
          <li><strong>Supabase</strong> – Secure database storage.</li>
          <li><strong>Resend</strong> – Email delivery service.</li>
          <li><strong>Meta (Facebook) Pixel</strong> – Advertising measurement.</li>
          <li><strong>Google Analytics & Hotjar</strong> – Usage analytics.</li>
        </ul>

        <h2 className="text-xl font-semibold text-gray-900 mt-6">8. Your Rights Under GDPR</h2>
        <ul className="list-disc ml-6 text-gray-700 mt-2">
          <li>📥 <strong>Access</strong> your personal data.</li>
          <li>✏️ <strong>Correct</strong> inaccurate data.</li>
          <li>🗑️ <strong>Request deletion</strong> ("Right to be forgotten").</li>
          <li>🔄 <strong>Data portability</strong> (receive your data in a structured format).</li>
          <li>🚫 <strong>Object</strong> to certain data processing.</li>
        </ul>

        <h2 className="text-xl font-semibold text-gray-900 mt-6">9. How to Contact Us</h2>
        <p className="text-gray-700 mt-2">To exercise your rights or for privacy concerns, please contact us:</p>
        <p className="text-gray-900 font-bold mt-2">📩 Email: {BRAND.supportEmail}</p>
        <p className="text-gray-900 font-bold">📍 Address: {BRAND.address}</p>

        <button
          className="mt-6 bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition"
          onClick={() => window.history.back()}
        >
          Back
        </button>
      </div>
    </div>
  );
}
