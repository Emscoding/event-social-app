'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FiApple, FiSmartphone } from 'react-icons/fi';

const CTA = () => {
  return (
    <section id="download" className="py-20 px-4 bg-gradient-to-br from-primary-600 to-primary-800 text-white">
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Connect?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Download the app and start making meaningful connections at every event
          </p>

          {/* Download Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <a
              href="#"
              className="flex items-center justify-center gap-2 bg-white text-gray-900 px-8 py-4 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <FiApple size={24} />
              <div className="text-left">
                <div className="text-xs">Download on the</div>
                <div className="text-lg font-semibold">App Store</div>
              </div>
            </a>
            <a
              href="#"
              className="flex items-center justify-center gap-2 bg-white text-gray-900 px-8 py-4 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <FiSmartphone size={24} />
              <div className="text-left">
                <div className="text-xs">GET IT ON</div>
                <div className="text-lg font-semibold">Google Play</div>
              </div>
            </a>
          </div>

          {/* QR Code Placeholders */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <div className="text-center">
              <div className="bg-white w-32 h-32 rounded-lg mb-2 flex items-center justify-center">
                <span className="text-4xl">📱</span>
              </div>
              <p className="text-sm opacity-80">iOS QR Code</p>
            </div>
            <div className="text-center">
              <div className="bg-white w-32 h-32 rounded-lg mb-2 flex items-center justify-center">
                <span className="text-4xl">🤖</span>
              </div>
              <p className="text-sm opacity-80">Android QR Code</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTA;
