"use client";

import React, { useState } from "react";
import { Sparkles, BookOpen, Globe, Award, HelpCircle, ChevronDown, ChevronUp, Check, ExternalLink } from "lucide-react";

export default function MembershipPage() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const benefits = [
    {
      icon: <BookOpen className="h-6 w-6 text-ieee-blue" />,
      title: "IEEE Xplore Digital Library",
      description: "Get substantial discounts or free institutional access to over 5 million high-quality technical documents and research papers."
    },
    {
      icon: <Globe className="h-6 w-6 text-ieee-cyan" />,
      title: "Global Networking Portal",
      description: "Connect with a vast global ecosystem of over 400,000 professional engineers, researchers, and tech industry leaders."
    },
    {
      icon: <Sparkles className="h-6 w-6 text-ieee-gold" />,
      title: "vTools & Google Apps Suite",
      description: "Unlock premium IEEE email aliases (e.g., yourname@ieee.org) and access standard collaborative tools, forums, and SIGs."
    },
    {
      icon: <Award className="h-6 w-6 text-emerald-600" />,
      title: "Prestigious Scholarships",
      description: "Qualify for exclusive member-only scholarships and travel grants, such as the Richard E. Merwin Student Scholarship."
    }
  ];

  const steps = [
    {
      num: "01",
      title: "Create an Account",
      desc: "Visit ieee.org/membership and click 'Join as a Student'. Fill in your standard academic credentials."
    },
    {
      num: "02",
      title: "Select Student Grade",
      desc: "Choose Undergraduate or Graduate student options. Ensure you designate your major (CS, EE, Telecom, etc.)."
    },
    {
      num: "03",
      title: "Add Branch Code",
      desc: "Enter our official Student Branch Code: STB98471 so you are linked to our local campus unit automatically."
    },
    {
      num: "04",
      title: "Complete Payment",
      desc: "Complete payment using international debit/credit cards. Use regional promotional coupons if available."
    }
  ];

  const faqs = [
    {
      q: "How much does IEEE Student Membership cost?",
      a: "The global rate for annual IEEE Student Membership is $27.00 USD. However, regional discounts and special promo codes (e.g., during IEEE Day or membership drives) can reduce this cost significantly. Chapter add-ons (Computer Society, PES) range from $4 to $8 USD extra."
    },
    {
      q: "Do I have to study Computer Science or Electrical Engineering to join?",
      a: "No! IEEE welcomes students from all technical backgrounds, including Mathematics, Physics, Biotechnology, Data Science, Civil Engineering, and Technical Management. Anyone interested in technical innovation is welcome."
    },
    {
      q: "What is the role of our local Student Branch?",
      a: "Our student branch (STB98471) acts as a local node on campus. We organize practical workshops, hackathons, guest speaker lectures, and provide peer mentorship, which helps you put theoretical engineering classes into action."
    },
    {
      q: "How do I log in to IEEE Collabratec?",
      a: "Once your membership fee payment is processed, you will receive a global IEEE login ID. Use these credentials to log in to IEEE Collabratec (the professional social network for engineers) and explore global forums."
    }
  ];

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  return (
    <div className="w-full bg-white pt-24 min-h-screen">
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Block */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h1 className="font-display font-bold text-4xl text-ieee-navy">
              Become an IEEE Student Member
            </h1>
            <div className="w-16 h-1 bg-ieee-blue mx-auto my-4 rounded"></div>
            <p className="text-slate-500 text-sm">
              Empower your university journey. Learn about member privileges, pricing schedules, and follow our step-by-step registration instructions.
            </p>
          </div>

          {/* Benefits Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
            {benefits.map((b, idx) => (
              <div
                key={idx}
                className="bg-slate-50 border border-slate-100 p-6 rounded-2xl space-y-4 hover:shadow-sm transition-all duration-300"
              >
                <div className="bg-white w-12 h-12 rounded-xl flex items-center justify-center shadow-sm border border-slate-100">
                  {b.icon}
                </div>
                <h3 className="font-display font-bold text-base text-slate-800">
                  {b.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {b.description}
                </p>
              </div>
            ))}
          </div>

          {/* Steps Guide & Quick Card Grid */}
          <div className="grid lg:grid-cols-12 gap-12 items-start mb-20">
            {/* Left Block - Steps Guide */}
            <div className="lg:col-span-7 space-y-6">
              <h3 className="font-display font-bold text-xl text-slate-800 flex items-center space-x-2">
                <span className="text-ieee-blue font-mono font-black">#</span>
                <span>Step by Step Joining Guide</span>
              </h3>
              
              <div className="grid sm:grid-cols-2 gap-6 pt-2">
                {steps.map((s) => (
                  <div key={s.num} className="bg-white border border-slate-100 p-5 rounded-2xl relative shadow-sm hover:shadow-md transition-shadow">
                    <span className="absolute top-4 right-4 text-3xl font-black text-slate-100 font-display">
                      {s.num}
                    </span>
                    <h4 className="font-display font-bold text-sm text-slate-800 mb-1 relative z-10">
                      {s.title}
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed relative z-10">
                      {s.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Block - Official Rates and Portal */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-gradient-to-br from-ieee-blue to-ieee-navy text-white p-6 rounded-2xl shadow-lg space-y-5">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-blue-200 tracking-wider uppercase font-mono">GLOBAL PORTAL</p>
                  <h3 className="font-display font-bold text-lg">IEEE Student Membership Rates</h3>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="text-[10px] text-blue-200">Global Annual Student Fee</p>
                    <p className="text-2xl font-black font-display text-white">$27.00 USD</p>
                  </div>
                  <div className="bg-white/10 p-2 rounded-lg">
                    <Check className="h-5 w-5 text-ieee-cyan" />
                  </div>
                </div>

                {/* Fee and Grade */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center text-blue-100 border-b border-white/10 pb-2">
                    <span>Student Member Grade</span>
                    <strong className="text-white">$27.00 USD / yr</strong>
                  </div>
                  <div className="flex justify-between items-center text-blue-100 border-b border-white/10 pb-2">
                    <span>Graduate Student Grade</span>
                    <strong className="text-white">$27.00 USD / yr</strong>
                  </div>
                  <div className="flex justify-between items-center text-blue-100">
                    <span>IEEE Computer Society Add-on</span>
                    <strong className="text-white">+$8.00 USD / yr</strong>
                  </div>
                </div>

                <div className="pt-2">
                  <a
                    href="https://www.ieee.org/membership/join/index.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-ieee-cyan hover:bg-cyan-400 text-slate-950 py-3 rounded-xl text-center text-xs font-bold font-display shadow transition-colors inline-flex items-center justify-center space-x-2 cursor-pointer font-bold"
                  >
                    <span>Join IEEE Globally</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* FAQ Accordion Section */}
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="flex items-center space-x-2.5 text-ieee-navy mb-6 justify-center">
              <HelpCircle className="h-5 w-5 text-ieee-blue" />
              <h4 className="font-display font-bold text-lg">Frequently Asked Questions</h4>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 border border-slate-100 rounded-xl overflow-hidden transition-all duration-200"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex items-center justify-between p-4 text-left font-semibold text-sm text-slate-800 hover:text-ieee-blue transition-colors focus:outline-none cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {openFaqIndex === idx ? (
                      <ChevronUp className="h-4 w-4 text-slate-400 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-400 flex-shrink-0" />
                    )}
                  </button>

                  {openFaqIndex === idx && (
                    <div className="px-4 pb-4 text-xs text-slate-500 leading-relaxed border-t border-slate-200/40 pt-2 bg-white animate-fadeIn">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
