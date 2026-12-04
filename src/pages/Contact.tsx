import React from 'react';
import Layout from '../components/Layout';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function Contact() {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto py-12 px-6">
        <h1 className="text-4xl font-extrabold mb-8 text-center text-ink">Contact & Support</h1>
        <p className="text-muted text-center mb-12 max-w-2xl mx-auto">
          Have feedback, found a bug, or need help with your account? Get in touch directly with our team.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
          <div className="bg-surface border border-line p-8 rounded-3xl flex items-start gap-4">
            <div className="p-3 bg-tan/40 text-accent rounded-xl">
              <Phone size={24} />
            </div>
            <div className="min-w-0">
              <h3 className="text-xl font-bold text-ink mb-2">Phone</h3>
              <p className="text-muted mb-2">Call us directly for immediate support.</p>
              <a href="tel:7558137381" className="text-lg sm:text-xl font-bold text-accent hover:underline break-all">7558137381</a>
            </div>
          </div>

          <div className="bg-surface border border-line p-8 rounded-3xl flex items-start gap-4">
            <div className="p-3 bg-mist text-mist-ink rounded-xl">
              <Mail size={24} />
            </div>
            <div className="min-w-0">
              <h3 className="text-xl font-bold text-ink mb-2">Email</h3>
              <p className="text-muted mb-2">Send us your queries and our team will get back to you within 24 hours.</p>
              <a href="mailto:teddycubed@gmail.com" className="text-xl font-bold text-accent hover:underline transition-colors">teddycubed@gmail.com</a>
            </div>
          </div>
        </div>

      </div>
    </Layout>
  );
}
