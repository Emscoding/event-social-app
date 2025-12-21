'use client';

import React from 'react';
import { motion } from 'framer-motion';

const screenshots = [
  {
    title: 'Event Discovery',
    description: 'Browse events near you'
  },
  {
    title: 'Live Map',
    description: 'See attendees in real-time'
  },
  {
    title: 'Messaging',
    description: 'Connect with nearby people'
  }
];

const Screenshots = () => {
  return (
    <section className="py-20 px-4 bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Beautiful. Simple. Effective.
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            An intuitive interface designed for seamless event networking
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {screenshots.map((screen, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="text-center"
            >
              {/* Phone mockup placeholder */}
              <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-3xl p-8 mx-auto max-w-xs aspect-[9/16] flex items-center justify-center mb-4 shadow-2xl">
                <div className="text-center">
                  <div className="text-5xl mb-3">
                    {index === 0 ? '🎟️' : index === 1 ? '🗺️' : '💬'}
                  </div>
                  <p className="text-sm opacity-80">Screenshot placeholder</p>
                </div>
              </div>
              <h3 className="text-xl font-semibold mb-2">{screen.title}</h3>
              <p className="text-gray-400">{screen.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Screenshots;
