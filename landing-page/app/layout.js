import './globals.css';

export const metadata = {
  title: 'EventSocial - Connect at Every Event',
  description: 'Meet people at events. Real-time. Nearby. Safe. The best way to connect with attendees who share your interests.',
  keywords: 'events, social networking, meet people, event app, networking',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
