import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export const metadata = {
  title: 'Privacy Policy - EventSocial',
  description: 'EventSocial privacy policy and data protection information.',
};

export default function Privacy() {
  return (
    <>
      <Navbar />
      <main className="pt-24 pb-16 px-4 min-h-screen">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Privacy Policy
          </h1>
          <p className="text-gray-600 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

          <div className="prose prose-lg max-w-none space-y-6">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Introduction</h2>
              <p className="text-gray-700">
                EventSocial ("we," "our," or "us") respects your privacy and is committed to 
                protecting your personal data. This privacy policy explains how we collect, 
                use, and protect your information when you use our mobile application.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Information We Collect</h2>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">2.1 Information You Provide</h3>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Account information (name, email, password)</li>
                <li>Profile information (bio, interests, profile picture)</li>
                <li>Messages and communications with other users</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-900 mb-2 mt-4">2.2 Automatically Collected Information</h3>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Location data (only when checked into events)</li>
                <li>Device information (device type, operating system)</li>
                <li>Usage data (app interactions, features used)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">3. How We Use Your Information</h2>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Provide and improve our services</li>
                <li>Connect you with other attendees at events</li>
                <li>Send notifications about events and messages</li>
                <li>Ensure safety and prevent fraud</li>
                <li>Analyze usage to improve the app</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Location Data</h2>
              <p className="text-gray-700">
                We only collect your location data when you actively check into an event. 
                Your location is shared with other attendees at the same event. You can 
                check out at any time to stop sharing your location. We do not track your 
                location when you're not checked into an event.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Data Sharing</h2>
              <p className="text-gray-700">
                We do not sell your personal information. We only share your data:
              </p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>With other users as part of the app's functionality (profile, location at events)</li>
                <li>With service providers who help us operate the app</li>
                <li>When required by law or to protect rights and safety</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Data Security</h2>
              <p className="text-gray-700">
                We implement appropriate technical and organizational measures to protect 
                your personal data against unauthorized access, alteration, disclosure, or 
                destruction. However, no method of transmission over the internet is 100% secure.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Your Rights</h2>
              <p className="text-gray-700">You have the right to:</p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Access your personal data</li>
                <li>Correct inaccurate data</li>
                <li>Delete your account and data</li>
                <li>Object to data processing</li>
                <li>Export your data</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Children's Privacy</h2>
              <p className="text-gray-700">
                Our service is not intended for users under 18 years of age. We do not 
                knowingly collect personal information from children under 18.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Changes to This Policy</h2>
              <p className="text-gray-700">
                We may update this privacy policy from time to time. We will notify you 
                of any changes by posting the new policy on this page and updating the 
                "Last updated" date.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Contact Us</h2>
              <p className="text-gray-700">
                If you have questions about this privacy policy, please contact us at:
                <br />
                Email: <a href="mailto:privacy@eventsocial.com" className="text-primary-600 hover:underline">privacy@eventsocial.com</a>
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
