import React from 'react';
import Layout from '../components/Layout';

export default function Privacy() {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto py-12 px-6">
        <h1 className="text-4xl font-black mb-8">Privacy Policy</h1>
        
        <div className="space-y-8 text-muted">
          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">1. Information We Collect</h2>
            <p>
              We collect information you provide directly to us when you create an account, build a resume, or communicate with us. This incorporates your name, email address, profile photo (via Google authentication), and the professional details you enter into your resumes (education, experience, skills, etc.).
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">2. How We Use Your Information</h2>
            <p>
              The information we collect is strictly used to provide, maintain, and improve our services to you. This includes generating resumes, performing AI-powered analysis to provide ATS scoring and suggestions, and facilitating transactions and account management.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">3. AI Processing</h2>
            <p>
              To provide advanced resume optimization, the text you input may be processed by our third-party AI partners (such as Groq). We configure these services to ensure your personal data is not used to train external public models.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">4. Data Security</h2>
            <p>
              We implement robust security measures to protect your personal information on our cloud backend (Firebase). We restrict access to your personal information to solely you and authorized system processes.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">5. Contact Us</h2>
            <p>
              For any questions regarding this Privacy Policy, please contact us at: <a href="mailto:teddycubed@gmail.com" className="text-accent hover:underline">teddycubed@gmail.com</a>
            </p>
          </section>
        </div>
      </div>
    </Layout>
  );
}
