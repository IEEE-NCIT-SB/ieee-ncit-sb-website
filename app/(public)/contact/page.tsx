import type { Metadata } from "next";
import { clubConfig } from "@/config/club.config";
import { ContactForm } from "./contact-form";
import { Mail, Phone, MapPin, Instagram, Linkedin, Twitter, Github } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Official Branch",
  description: "Get in touch with the IEEE NCIT Student Branch coordinator, chairs, or volunteers.",
};

export default function ContactPage() {
  const socials = [
    { icon: <Instagram className="h-4 w-4" />, link: clubConfig.social.instagram, label: "Instagram", color: "hover:text-pink-500 hover:bg-pink-50 border-slate-200" },
    { icon: <Linkedin className="h-4 w-4" />, link: clubConfig.social.linkedin, label: "LinkedIn", color: "hover:text-blue-600 hover:bg-blue-50 border-slate-200" },
    { icon: <Twitter className="h-4 w-4" />, link: clubConfig.social.twitter, label: "Twitter", color: "hover:text-sky-500 hover:bg-sky-50 border-slate-200" },
    { icon: <Github className="h-4 w-4" />, link: clubConfig.social.github, label: "GitHub", color: "hover:text-slate-900 hover:bg-slate-100 border-slate-200" }
  ];

  return (
    <div className="w-full bg-white pt-24 min-h-screen">
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Block */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h1 className="font-display font-bold text-4xl text-ieee-navy">
              Contact Official Branch
            </h1>
            <div className="w-16 h-1 bg-ieee-blue mx-auto my-4 rounded"></div>
            <p className="text-slate-500 text-sm">
              Have questions about student memberships, event registrations, or partner collaborations? Write to us directly!
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-12 items-start">
            
            {/* Left Column - Coordinates & Map */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-6">
                <h3 className="font-display font-bold text-lg text-slate-800">
                  Branch Headquarters
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-start space-x-3.5">
                    <div className="p-2.5 rounded-lg bg-blue-50 text-ieee-blue mt-0.5">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider">Office Address</h4>
                      <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                        {clubConfig.contact.address}, {clubConfig.college.fullName} Campus, Balkumari, Lalitpur, Nepal.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3.5">
                    <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 mt-0.5">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider">Email Correspondence</h4>
                      <p className="text-xs text-slate-500 mt-0.5 font-semibold">{clubConfig.contact.email}</p>
                      <p className="text-[10px] text-slate-400">Response within 24 working hours</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3.5">
                    <div className="p-2.5 rounded-lg bg-amber-50 text-ieee-gold mt-0.5">
                      <Phone className="h-4 w-4 text-amber-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider">Volunteers Helpdesk</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{clubConfig.contact.phone}</p>
                      <p className="text-[10px] text-slate-400">Sun-Fri (10:00 AM - 04:00 PM)</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social handles */}
              <div className="space-y-3">
                <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider">Join Social Channels</h4>
                <div className="flex items-center gap-3">
                  {socials.map((soc, idx) => (
                    <a
                      key={idx}
                      href={soc.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`p-2.5 rounded-xl border text-slate-500 transition-all duration-200 shadow-sm ${soc.color}`}
                      title={soc.label}
                    >
                      {soc.icon}
                    </a>
                  ))}
                </div>
              </div>

              {/* Campus Vector Map representation */}
              <div className="bg-slate-100 border border-slate-200 rounded-2xl h-56 overflow-hidden relative shadow-sm">
                <div className="absolute inset-0 z-0 bg-blue-50/50">
                  <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
                    <line x1="0" y1="80" x2="100%" y2="80" stroke="#fff" strokeWidth="6" />
                    <line x1="0" y1="180" x2="100%" y2="180" stroke="#fff" strokeWidth="12" />
                    <line x1="120" y1="0" x2="120" y2="100%" stroke="#fff" strokeWidth="8" />
                    <line x1="280" y1="0" x2="280" y2="100%" stroke="#fff" strokeWidth="6" />
                    <rect x="0" y="0" width="80" height="100%" fill="#bae6fd" opacity="0.4" />
                    <rect x="150" y="20" width="80" height="50" rx="10" fill="#bbf7d0" opacity="0.6" />
                  </svg>
                </div>

                {/* Map Pin */}
                <div className="absolute top-[100px] left-[200px] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                  <div className="bg-ieee-navy text-white text-[9px] font-bold px-2 py-1 rounded shadow-md border border-white whitespace-nowrap mb-1">
                    🏫 {clubConfig.college.fullName}
                  </div>
                  <div className="h-4 w-4 rounded-full bg-ieee-blue animate-ping absolute -bottom-1"></div>
                  <div className="h-3 w-3 rounded-full bg-ieee-blue border-2 border-white shadow-md"></div>
                </div>

                <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur p-2.5 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-700 shadow-sm flex items-center space-x-1">
                  <MapPin className="h-3.5 w-3.5 text-ieee-blue" />
                  <span>{clubConfig.college.location}</span>
                </div>
              </div>
            </div>

            {/* Right Column - Redesigned contact form */}
            <div className="lg:col-span-7">
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-sm">
                <h3 className="font-display font-bold text-lg text-slate-800 mb-6">
                  Send Digital Message
                </h3>
                <ContactForm />
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
