import React from "react";
import { Link } from "react-router-dom";

const Footer: React.FC = () => {
  return (
    <footer className="border-t border-line bg-sunken/60 mt-24">
      <div className="mx-auto max-w-6xl px-4 py-12 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link to="/" className="flex items-center gap-3 mb-4" aria-label="Teddymade home">
            <img src="/logo.jpg" alt="" className="w-10 h-10 rounded-xl object-cover ring-1 ring-line" />
            <span className="font-extrabold text-xl tracking-tight">Teddymade</span>
          </Link>
          <p className="text-muted max-w-sm leading-relaxed">
            Not readymade. It's Teddymade. A free resume builder and career-readiness companion for college students.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-muted mb-4">Product</h2>
          <ul className="space-y-2 text-sm font-medium">
            <li><Link to="/" className="hover:text-accent">Resume builder</Link></li>
            <li><Link to="/learn" className="hover:text-accent">Learning catalog</Link></li>
            <li><Link to="/dashboard" className="hover:text-accent">Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-muted mb-4">Company</h2>
          <ul className="space-y-2 text-sm font-medium">
            <li><Link to="/contact" className="hover:text-accent">Contact</Link></li>
            <li><Link to="/privacy" className="hover:text-accent">Privacy</Link></li>
            <li><Link to="/terms" className="hover:text-accent">Terms</Link></li>
            <li><a href="mailto:teddycubed@gmail.com" className="hover:text-accent">teddycubed@gmail.com</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-muted">
          &copy; {new Date().getFullYear()} Teddymade. AI feedback is guidance, not a guarantee of interviews or offers.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
