import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export const metadata = {
  title: 'About Us - EventSocial',
  description: 'Learn more about EventSocial and our mission to connect people at events.',
};

export default function About() {
  return (
    <>
      <Navbar />
      <main className="pt-24 pb-16 px-4 min-h-screen">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            About EventSocial
          </h1>

          <div className="prose prose-lg max-w-none">
            <p className="text-xl text-gray-600 mb-6">
              We believe that the best moments at events happen when people connect. 
              EventSocial was born from the simple idea that events are better when 
              you can easily meet and connect with like-minded people.
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              Our Mission
            </h2>
            <p className="text-gray-700 mb-6">
              Our mission is to transform how people experience events by making 
              real-time connections simple, safe, and meaningful. We're building 
              a platform that enhances every event, from concerts to conferences, 
              by helping attendees find their tribe.
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              Why EventSocial?
            </h2>
            <ul className="space-y-3 text-gray-700">
              <li className="flex items-start">
                <span className="text-primary-600 mr-2">✓</span>
                <span><strong>Real-Time Connections:</strong> Meet people who are actually at your event right now</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary-600 mr-2">✓</span>
                <span><strong>Privacy First:</strong> Your location is only visible when you check into an event</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary-600 mr-2">✓</span>
                <span><strong>Authentic:</strong> No random swiping, just genuine connections at shared experiences</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary-600 mr-2">✓</span>
                <span><strong>Simple:</strong> Check in, see people nearby, start chatting - it's that easy</span>
              </li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              Our Values
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="font-semibold text-lg mb-2">Safety</h3>
                <p className="text-gray-700">
                  We prioritize user safety with privacy controls and moderation.
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="font-semibold text-lg mb-2">Community</h3>
                <p className="text-gray-700">
                  Building a positive, inclusive community of event enthusiasts.
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="font-semibold text-lg mb-2">Innovation</h3>
                <p className="text-gray-700">
                  Constantly improving the event experience with new features.
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="font-semibold text-lg mb-2">Authenticity</h3>
                <p className="text-gray-700">
                  Fostering genuine connections based on shared interests.
                </p>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              Get In Touch
            </h2>
            <p className="text-gray-700">
              Have questions or feedback? We'd love to hear from you! 
              Email us at <a href="mailto:hello@eventsocial.com" className="text-primary-600 hover:underline">hello@eventsocial.com</a>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
