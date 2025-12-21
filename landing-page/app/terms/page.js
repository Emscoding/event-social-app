import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export const metadata = {
  title: 'Terms of Service - EventSocial',
  description: 'EventSocial terms of service and user agreement.',
};

export default function Terms() {
  return (
    <>
      <Navbar />
      <main className="pt-24 pb-16 px-4 min-h-screen">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Terms of Service
          </h1>
          <p className="text-gray-600 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

          <div className="prose prose-lg max-w-none space-y-6">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Acceptance of Terms</h2>
              <p className="text-gray-700">
                By accessing and using EventSocial ("the App"), you accept and agree to be 
                bound by these Terms of Service. If you do not agree to these terms, please 
                do not use the App.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Eligibility</h2>
              <p className="text-gray-700">
                You must be at least 18 years old to use this App. By using the App, you 
                represent and warrant that you are 18 years of age or older.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">3. User Accounts</h2>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">3.1 Account Creation</h3>
              <p className="text-gray-700 mb-4">
                To use certain features, you must create an account. You agree to provide 
                accurate, current, and complete information during registration.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-2">3.2 Account Security</h3>
              <p className="text-gray-700">
                You are responsible for maintaining the confidentiality of your account 
                credentials and for all activities that occur under your account.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. User Conduct</h2>
              <p className="text-gray-700 mb-4">You agree not to:</p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Use the App for any illegal purpose</li>
                <li>Harass, abuse, or harm other users</li>
                <li>Impersonate any person or entity</li>
                <li>Post offensive, discriminatory, or inappropriate content</li>
                <li>Spam or send unsolicited messages</li>
                <li>Attempt to gain unauthorized access to the App</li>
                <li>Use automated systems to access the App</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Content</h2>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">5.1 Your Content</h3>
              <p className="text-gray-700 mb-4">
                You retain ownership of content you post on the App. However, by posting 
                content, you grant us a worldwide, non-exclusive, royalty-free license to 
                use, display, and distribute your content in connection with the App.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-2">5.2 Content Standards</h3>
              <p className="text-gray-700">
                All content must comply with applicable laws and our community guidelines. 
                We reserve the right to remove any content that violates these terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Privacy</h2>
              <p className="text-gray-700">
                Your use of the App is also governed by our Privacy Policy. Please review 
                our Privacy Policy to understand our practices.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Location Services</h2>
              <p className="text-gray-700">
                The App uses location services to provide core functionality. By using the 
                App, you consent to the collection and use of your location data as 
                described in our Privacy Policy. You can control location sharing through 
                the App settings.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Intellectual Property</h2>
              <p className="text-gray-700">
                The App and its original content, features, and functionality are owned by 
                EventSocial and are protected by international copyright, trademark, and 
                other intellectual property laws.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Termination</h2>
              <p className="text-gray-700">
                We reserve the right to suspend or terminate your account at any time for 
                any reason, including violation of these Terms. You may also delete your 
                account at any time through the App settings.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Disclaimers</h2>
              <p className="text-gray-700">
                THE APP IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND. WE DO NOT 
                GUARANTEE THAT THE APP WILL BE ERROR-FREE OR UNINTERRUPTED. USE THE APP 
                AT YOUR OWN RISK.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Limitation of Liability</h2>
              <p className="text-gray-700">
                TO THE MAXIMUM EXTENT PERMITTED BY LAW, EVENTSOCIAL SHALL NOT BE LIABLE 
                FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES 
                ARISING OUT OF YOUR USE OF THE APP.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">12. Changes to Terms</h2>
              <p className="text-gray-700">
                We reserve the right to modify these Terms at any time. We will notify 
                users of any material changes. Your continued use of the App after changes 
                constitutes acceptance of the new Terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">13. Governing Law</h2>
              <p className="text-gray-700">
                These Terms shall be governed by and construed in accordance with the laws 
                of the jurisdiction in which EventSocial operates, without regard to its 
                conflict of law provisions.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">14. Contact Information</h2>
              <p className="text-gray-700">
                If you have any questions about these Terms, please contact us at:
                <br />
                Email: <a href="mailto:legal@eventsocial.com" className="text-primary-600 hover:underline">legal@eventsocial.com</a>
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
