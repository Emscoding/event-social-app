'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FiCalendar, FiMap, FiMessageSquare, FiLock, FiUsers, FiZap } from 'react-icons/fi';

const features = [
  {
    icon: FiCalendar,
    title: 'Event Discovery',
    description: 'Find exciting events near you. From concerts to conferences, discover what\'s happening around you.',
    color: 'text-blue-600'
  },
  {
    icon: FiMap,
    title: 'Live Map',
    description: 'See who\'s at your event in real-time. Connect with people nearby and find your friends instantly.',
    color: 'text-green-600'
  },
  {
    icon: FiMessageSquare,
    title: 'Event Chat',
    description: 'Message nearby attendees. Start conversations and make plans with people at the same event.',
    color: 'text-purple-600'
  },
  {
    icon: FiLock,
    title: 'Privacy First',
    description: 'Your location, your control. Only visible when checked into events. Privacy is our priority.',
    color: 'text-red-600'
  },
  {
    icon: FiUsers,
    title: 'Real Connections',
    description: 'No random swiping. Connect with people who are actually at your event right now.',
    color: 'text-orange-600'
  },
  {
    icon: FiZap,
    title: 'Instant',
    description: 'Check in, see people, connect. Simple and fast. Start making connections in seconds.',
    color: 'text-yellow-600'
  }
];

const Features = () => {
  return (
    <section id="features" className="py-20 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Everything You Need to Connect
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Powerful features designed to help you meet the right people at every event
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-gray-50 rounded-xl p-6 hover:shadow-lg transition-shadow"
            >
              <div className={`${feature.color} mb-4`}>
                <feature.icon size={40} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
