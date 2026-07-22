import React from "react";
import Link from "next/link";
import { clubConfig } from "@/config/club.config";
import IEEELogo from "@/components/branding/IEEELogo";

export function Footer() {
  return (
    <footer className="bg-white text-slate-700 border-t border-slate-200 font-sans shadow-inner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="space-y-4 col-span-2">
            <div className="flex items-center space-x-3">
              <IEEELogo className="h-10 text-ieee-blue" />
              <span className="font-display font-semibold text-sm text-ieee-blue tracking-wider">STUDENT BRANCH</span>
            </div>
            <p className="text-xs text-slate-600 max-w-sm leading-relaxed">
              Empowering college tech enthusiasts. An official affiliated student branch (STB98471) under the IEEE global Region 10 section congress.
            </p>
            <p className="text-[10px] text-slate-400 font-mono">STB Code: STB98471 • Section Region: Region 10</p>
            
            {/* Mandatory Webmaster Disclaimer */}
            <div className="border-l-2 border-ieee-blue pl-3 mt-4">
              <p className="text-[10px] text-slate-500 leading-relaxed italic">
                "The content of this website is the sole responsibility of the IEEE Student Branch at {clubConfig.college.name} and does not necessarily reflect the views of the IEEE."
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-xs text-slate-800 uppercase tracking-wider font-display">Branch Affiliations</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>IEEE Computer Society</li>
              <li>IEEE Power & Energy Society (PES)</li>
              <li>IEEE Women in Engineering (WIE)</li>
              <li>IEEE SIGHT Affinity Group</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-xs text-slate-800 uppercase tracking-wider font-display">IEEE Webmaster Links</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <a href="https://www.ieee.org" target="_blank" rel="noopener noreferrer" className="hover:text-ieee-blue hover:underline">
                  IEEE Global Home
                </a>
              </li>
              <li>
                <a href="https://www.ieee.org/sitemap.html" target="_blank" rel="noopener noreferrer" className="hover:text-ieee-blue hover:underline">
                  IEEE Sitemap
                </a>
              </li>
              <li>
                <a href="https://www.ieee.org/security-privacy.html" target="_blank" rel="noopener noreferrer" className="hover:text-ieee-blue hover:underline">
                  IEEE Privacy Policy
                </a>
              </li>
              <li>
                <a href="https://www.ieee.org/about/help/site_terms_conditions.html" target="_blank" rel="noopener noreferrer" className="hover:text-ieee-blue hover:underline">
                  IEEE Terms & Conditions
                </a>
              </li>
              <li>
                <a href="https://www.ieee.org/about/corporate/governance/p9-26.html" target="_blank" rel="noopener noreferrer" className="hover:text-ieee-blue hover:underline">
                  IEEE Nondiscrimination
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100 mt-10 pt-6 flex flex-col sm:flex-row sm:justify-between sm:items-center text-[10px] text-slate-400 space-y-4 sm:space-y-0">
          <p>© {new Date().getFullYear()} {clubConfig.name}. All Rights Reserved.</p>
          <div className="flex items-center space-x-3">
            {Object.entries(clubConfig.social).map(([platform, url]) => (
              <a
                key={platform}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ieee-blue hover:underline capitalize"
              >
                {platform}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
