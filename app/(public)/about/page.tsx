import React from "react";
import type { Metadata } from "next";
import { Target, Eye, Compass, ExternalLink, Award, MapPin } from "lucide-react";
import { clubConfig } from "@/config/club.config";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn more about the IEEE Student Branch at Nepal College of Information Technology (NCIT).",
};

export default function AboutPage() {
  const objectives = [
    "Empower students with deep, practical knowledge of emerging engineering and computing fields.",
    "Build a strong platform for technical collaborations, hacking events, and academic research.",
    "Form mentorship bridges between current IEEE student members, alumni, and industry professionals.",
    "Promote technical development activities under the standards of the IEEE global community.",
    "Inspire diverse participation through the local Women in Engineering (WIE) Affinity Group."
  ];

  return (
    <div className="w-full bg-white pt-24">
      <section className="py-20 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Block */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h1 className="font-display font-bold text-4xl text-ieee-navy">
              Advancing Technology for Humanity
            </h1>
            <div className="w-16 h-1 bg-ieee-blue mx-auto my-4 rounded"></div>
            <p className="text-slate-500 text-sm">
              Learn more about the Institute of Electrical and Electronics Engineers and our local Student Branch activities.
            </p>
          </div>

          {/* Brand Description & Details */}
          <div className="grid lg:grid-cols-12 gap-12 items-start">
            {/* Left Block - IEEE Info */}
            <div className="lg:col-span-7 space-y-6">
              <h3 className="font-display font-bold text-xl text-slate-800 flex items-center space-x-2">
                <span className="text-ieee-blue font-mono font-black">#</span>
                <span>What is IEEE?</span>
              </h3>
              <p className="text-slate-600 leading-relaxed">
                IEEE (the Institute of Electrical and Electronics Engineers) is the world's largest technical professional organization dedicated to advancing technology for the benefit of humanity. Through its highly cited publications, conferences, technology standards, and professional and educational activities, IEEE is the trusted voice in a wide variety of areas ranging from aerospace systems, computers, and telecommunications to biomedical engineering, electric power, and consumer electronics.
              </p>
              <p className="text-slate-600 leading-relaxed">
                With over 400,000 members across more than 160 countries, IEEE provides an active gateway to global academic and industrial communities, publishing over 30% of the world's literature in electrical, electronic, and computer sciences.
              </p>

              <div className="pt-2">
                <a
                  href="https://www.ieee.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 text-ieee-blue font-bold text-sm hover:text-ieee-navy transition-colors hover:underline group"
                >
                  <span>Visit IEEE Global Portal</span>
                  <ExternalLink className="h-4 w-4 transform group-hover:translate-y-[-1px] group-hover:translate-x-[1px] transition-transform" />
                </a>
              </div>

              {/* Division Line */}
              <div className="h-px bg-slate-100 my-8"></div>

              {/* Student Branch History */}
              <h3 className="font-display font-bold text-xl text-slate-800 flex items-center space-x-2">
                <span className="text-ieee-blue font-mono font-black">#</span>
                <span>Branch History & Affiliation</span>
              </h3>
              <p className="text-slate-600 leading-relaxed">
                The official IEEE Student Branch at Nepal College of Information Technology (NCIT) was established to guide student activity, hardware experimentation, and technical workshops. Since then, the branch has been affiliated directly with the Section Headquarters, forming a crucial node for student activity, hardware experimentation, and regional conferences in Nepal.
              </p>

              <div className="grid sm:grid-cols-3 gap-4 pt-4">
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl">
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-mono">Branch Code</p>
                  <p className="text-base font-bold text-slate-800 font-display">STB98471</p>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl">
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-mono">Section Region</p>
                  <p className="text-base font-bold text-slate-800 font-display">Region 10 (R10)</p>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl">
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-mono">Institution</p>
                  <p className="text-base font-bold text-slate-800 font-display">{clubConfig.college.name}</p>
                </div>
              </div>
            </div>

            {/* Right Block - Stats & Context */}
            <div className="lg:col-span-5 space-y-6">
              {/* Vision & Mission Cards */}
              <div className="bg-slate-50 border border-slate-100 p-6 rounded-2xl space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2.5 text-ieee-blue">
                    <Eye className="h-5 w-5" />
                    <h4 className="font-display font-bold text-lg text-slate-800">Our Vision</h4>
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    To be a premier learning and innovation community that empowers future technologists to create standard engineering solutions for global community enhancement.
                  </p>
                </div>

                <div className="h-px bg-slate-200/60"></div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2.5 text-emerald-600">
                    <Target className="h-5 w-5" />
                    <h4 className="font-display font-bold text-lg text-slate-800">Our Mission</h4>
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    To foster technical education, scientific research, and active engineering practices through local student chapters, collaborative project builds, and industry mentorships.
                  </p>
                </div>
              </div>

              {/* Objectives */}
              <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm">
                <div className="flex items-center space-x-2.5 text-ieee-gold mb-4">
                  <Compass className="h-5 w-5" />
                  <h4 className="font-display font-bold text-lg text-slate-800">Core Objectives</h4>
                </div>
                <ul className="space-y-3.5">
                  {objectives.map((obj, i) => (
                    <li key={i} className="flex items-start space-x-3 text-sm text-slate-600">
                      <span className="flex-shrink-0 w-5 h-5 bg-blue-50 text-ieee-blue rounded-full flex items-center justify-center text-xs font-bold font-mono mt-0.5">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
