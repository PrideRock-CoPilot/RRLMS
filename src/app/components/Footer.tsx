import { Shield, Mail, Phone } from 'lucide-react';

// Footer configuration - easily customizable
const FOOTER_CONFIG = {
  companyName: 'Regulatory Compliance Solutions',
  year: new Date().getFullYear(),
  version: 'v2.1.0',
  supportEmail: 'support@regulatory.com',
  supportPhone: '1-800-REG-HELP',
  links: [
    { label: 'Privacy Policy', url: '#' },
    { label: 'Terms of Service', url: '#' },
    { label: 'Help & Support', url: '#' },
    { label: 'Documentation', url: '#' },
  ],
  showCompliance: true,
  complianceText: 'This system complies with all federal and state regulatory reporting requirements.',
};

export function Footer() {
  return (
    <footer className="bg-gradient-to-r from-gray-800 to-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
          {/* Company Info */}
          <div>
            <h3 className="text-white font-bold text-lg mb-3 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#2d8b5f]" />
              {FOOTER_CONFIG.companyName}
            </h3>
            <p className="text-sm text-gray-400 mb-2">
              Enterprise Regulatory Reporting Lifecycle Management System
            </p>
            <p className="text-xs text-gray-500">
              {FOOTER_CONFIG.version} | © {FOOTER_CONFIG.year} All rights reserved.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2">
              {FOOTER_CONFIG.links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.url}
                    className="text-sm text-gray-400 hover:text-[#2d8b5f] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Contact */}
          <div>
            <h4 className="text-white font-semibold mb-3">Support</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-gray-500" />
                <a
                  href={`mailto:${FOOTER_CONFIG.supportEmail}`}
                  className="text-gray-400 hover:text-[#2d8b5f] transition-colors"
                >
                  {FOOTER_CONFIG.supportEmail}
                </a>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4 text-gray-500" />
                <a
                  href={`tel:${FOOTER_CONFIG.supportPhone.replace(/[^0-9]/g, '')}`}
                  className="text-gray-400 hover:text-[#2d8b5f] transition-colors"
                >
                  {FOOTER_CONFIG.supportPhone}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 pt-6">
          {FOOTER_CONFIG.showCompliance && (
            <div className="flex items-start gap-2 mb-4 bg-gray-800/50 rounded-lg p-3">
              <Shield className="w-4 h-4 text-[#2d8b5f] flex-shrink-0 mt-0.5" />
              <p className="text-xs text-gray-400">{FOOTER_CONFIG.complianceText}</p>
            </div>
          )}
          
          <div className="text-center text-xs text-gray-500">
            <p>
              This system is for authorized personnel only. Unauthorized access is prohibited and may be subject to prosecution.
            </p>
            <p className="mt-2">
              By using this system, you acknowledge that you have read and agree to our policies and terms of service.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
