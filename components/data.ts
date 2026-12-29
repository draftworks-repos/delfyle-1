/**
 * Safely encode every segment of a /public file path so spaces, '+', and '&'
 * load reliably across Next.js dev/prod and all browsers.
 */
export function assetPath(rawPath: string): string {
  return rawPath
    .split('/')
    .map((segment, index) => (index === 0 && segment === '' ? '' : encodeURIComponent(segment)))
    .join('/');
}

export interface ServiceItem {
  name: string;
  href: string;
  icon: string;
}

export interface ServiceCategory {
  id: string;
  title: string;
  summary: string;
  contactOption: ContactServiceOption;
  color: string;
  accentColor: string;
  heroIcon: string;
  services: ServiceItem[];
}

export interface DashboardRow {
  service: string;
  category: string;
  status: 'Certificate issued' | 'Filed' | 'Documents needed' | 'Scheduled';
  note: string;
  progress: number;
  icon: string;
}

export interface WhatWeDoCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  sweepFrom: string;
  sweepTo: string;
  contactOption: ContactServiceOption;
  direction: 'left' | 'bottom' | 'right';
}

export interface ClientLogo {
  id: number;
  src: string;
  alt: string;
}

export interface WhyPoint {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
}

export interface StageCard {
  id: string;
  title: string;
  description: string;
  contactOption: ContactServiceOption;
  topColor: string;
  barColor: string;
  icon: string;
  services: string[];
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface TeamMember {
  name: string;
  role: string;
  photo: string;
  specialty: string;
}

export interface GalleryPhoto {
  src: string;
  alt: string;
  group: 'Annual trip' | 'Forum';
}

export interface ClientReview {
  name: string;
  photo: string;
  rating: number;
  text: string;
}

export const CONTACT_SERVICE_OPTIONS = [
  'Business registration',
  'Trademark',
  'License',
  'Goods & Service Tax',
  'Compliance',
  'Services',
  'Income Tax',
  'Other',
] as const;

export type ContactServiceOption = (typeof CONTACT_SERVICE_OPTIONS)[number];

export const COMPANY_INFO = {
  name: 'Delfyle',
  city: 'Kolkata, India',
  founded: '2020',
  email: 'delfylesales@gmail.com',
  whatsappUrl: 'https://wa.me/917439587419',
  phones: [
    { display: '+91 74395 87419', href: 'tel:+917439587419' },
    { display: '+91 86976 03824', href: 'tel:+918697603824' },
  ],
  address: '11 Brabourne Road, Draupadi Mansion, Kolkata\u00a0700001',
} as const;

export const HERO_FLOATING_BADGES = [
  {
    label: 'Incorporation',
    icon: assetPath('/main-icons/companies/private-limited.png'),
  },
  {
    label: 'Trademarks',
    icon: assetPath('/main-icons/trademark/Trademark Registration.png'),
  },
  {
    label: 'GST filings',
    icon: assetPath('/main-icons/gst/Gst registration.png'),
  },
  {
    label: 'Income tax',
    icon: assetPath('/main-icons/itr/ITR filing 1.png'),
  },
];

export const DASHBOARD_ROWS: DashboardRow[] = [
  {
    service: 'Private Limited Company',
    category: 'Startup',
    status: 'Certificate issued',
    note: 'Incorporation paperwork ready to download',
    progress: 100,
    icon: assetPath('/main-icons/companies/private-limited.png'),
  },
  {
    service: 'Trademark Registration',
    category: 'Trademark',
    status: 'Filed',
    note: 'Application submitted with supporting documents',
    progress: 78,
    icon: assetPath('/main-icons/trademark/Trademark Registration.png'),
  },
  {
    service: 'FSSAI Registration',
    category: 'Registration',
    status: 'Certificate issued',
    note: 'Licence issued and sent to your inbox',
    progress: 100,
    icon: assetPath('/main-icons/registrations/FSSAI Registration.png'),
  },
  {
    service: 'GST Return Filing',
    category: 'GST',
    status: 'Documents needed',
    note: 'Upload monthly invoices to proceed',
    progress: 48,
    icon: assetPath('/main-icons/gst/gst return filing.png'),
  },
  {
    service: 'Company Compliance',
    category: 'MCA',
    status: 'Filed',
    note: 'Annual MCA filing submitted for review',
    progress: 72,
    icon: assetPath('/main-icons/mca/company compliance.png'),
  },
  {
    service: 'HR & Payroll Services',
    category: 'Compliance',
    status: 'Scheduled',
    note: 'Monthly statutory cycle queued with team',
    progress: 35,
    icon: assetPath('/main-icons/compliance/HR & Payroll Services.png'),
  },
  {
    service: 'ITR-6 Return Filing',
    category: 'Income Tax',
    status: 'Scheduled',
    note: 'Queued with your assigned tax team',
    progress: 30,
    icon: assetPath('/main-icons/itr/ITR 5.png'),
  },
  {
    service: 'GST Registration',
    category: 'GST',
    status: 'Certificate issued',
    note: 'GSTIN generated and uploaded to records',
    progress: 100,
    icon: assetPath('/main-icons/gst/Gst registration.png'),
  },
  {
    service: 'DIN eKYC Filing',
    category: 'MCA',
    status: 'Documents needed',
    note: 'Confirm director OTP and identity proof',
    progress: 40,
    icon: assetPath('/main-icons/mca/DIN E-KYC FILING.png'),
  },
  {
    service: 'TDS Return Filing',
    category: 'Income Tax',
    status: 'Filed',
    note: 'Quarterly statement filed successfully',
    progress: 82,
    icon: assetPath('/main-icons/itr/TDS.png'),
  },
];

export const CLIENT_LOGOS: ClientLogo[] = Array.from({ length: 30 }, (_, i) => {
  const num = i + 1;
  return {
    id: num,
    src: assetPath(`/CompanyLogos/${num}.png`),
    alt: `Delfyle client ${num}`,
  };
});

export const WHAT_WE_DO_CARDS: WhatWeDoCard[] = [
  {
    id: 'personal-tax',
    title: 'Personal Tax',
    description: 'Tax planning and return filing for individuals',
    icon: assetPath('/main-icons/itr/ITR filing 1.png'),
    sweepFrom: '#FDBDBF',
    sweepTo: '#B9C5F4',
    contactOption: 'Income Tax',
    direction: 'left',
  },
  {
    id: 'business-tax',
    title: 'Business Tax',
    description: 'Returns, planning and notices for businesses',
    icon: assetPath('/main-icons/gst/gst return filing.png'),
    sweepFrom: '#B2F0C9',
    sweepTo: '#9FDCB8',
    contactOption: 'Goods & Service Tax',
    direction: 'bottom',
  },
  {
    id: 'legal-services',
    title: 'Legal Services',
    description: 'Registration, compliance and documentation',
    icon: assetPath('/main-icons/companies/private-limited.png'),
    sweepFrom: '#FFE0AC',
    sweepTo: '#FFBEA7',
    contactOption: 'Business registration',
    direction: 'right',
  },
];

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'startup',
    title: 'Startup',
    summary: 'Entity structures for new ventures, social organisations and growing founders.',
    contactOption: 'Business registration',
    color: '#7B0047',
    accentColor: '#FFD6EA',
    heroIcon: assetPath('/main-icons/companies/private-limited.png'),
    services: [
      { name: 'Private Limited Company', href: '#', icon: assetPath('/main-icons/companies/private-limited.png') },
      { name: 'Limited Liability Partnership (LLP)', href: '#', icon: assetPath('/main-icons/companies/llp.png') },
      { name: 'One Person Company (OPC)', href: '#', icon: assetPath('/main-icons/companies/opc.png') },
      { name: 'Section 8 Company', href: '#', icon: assetPath('/main-icons/companies/section-8-company.png') },
      { name: 'Partnership Firm', href: '#', icon: assetPath('/main-icons/companies/partnership-firm.png') },
      { name: 'Trust Registration', href: '#', icon: assetPath('/main-icons/companies/trust-registration.png') },
      { name: 'Public Company', href: '#', icon: assetPath('/main-icons/companies/public-company.png') },
      { name: 'Producer Company', href: '#', icon: assetPath('/main-icons/companies/producer-company.png') },
      { name: 'Nidhi Company', href: '#', icon: assetPath('/main-icons/companies/nidhi-company.png') },
    ],
  },
  {
    id: 'trademark',
    title: 'Trademark',
    summary: 'Brand protection, objections, hearings, renewals, design and copyright filings.',
    contactOption: 'Trademark',
    color: '#B40068',
    accentColor: '#FFE0F1',
    heroIcon: assetPath('/main-icons/trademark/Trademark Registration.png'),
    services: [
      { name: 'Trademark Registration', href: '#', icon: assetPath('/main-icons/trademark/Trademark Registration.png') },
      { name: 'Trademark Objection', href: '#', icon: assetPath('/main-icons/trademark/Trademark Objection.png') },
      { name: 'Trademark Certificate', href: '#', icon: assetPath('/main-icons/trademark/Trademark Certificate.png') },
      { name: 'Trademark Opposition', href: '#', icon: assetPath('/main-icons/trademark/Trademark Opposition.png') },
      { name: 'Trademark Hearing', href: '#', icon: assetPath('/main-icons/trademark/Trademark_Hearing_Transparent__1_-removebg-preview.png') },
      { name: 'Trademark Rectification', href: '#', icon: assetPath('/main-icons/trademark/Trademark Rectification.png') },
      { name: 'Trademark Infringement Notice', href: '#', icon: assetPath('/main-icons/trademark/Trademark Infringement Notice.png') },
      { name: 'Trademark Renewal', href: '#', icon: assetPath('/main-icons/trademark/Trademark Renewal.png') },
      { name: 'Trademark Restoration', href: '#', icon: assetPath('/main-icons/trademark/Trademark Restoration.png') },
      { name: 'Trademark Transfer', href: '#', icon: assetPath('/main-icons/trademark/Trademark Transfer.png') },
      { name: 'Expedited Trademark Registration', href: '#', icon: assetPath('/main-icons/trademark/Expedited Trademark Registration.png') },
      { name: 'Logo Design + Trademark Protection', href: '#', icon: assetPath('/main-icons/trademark/Logo Design + Trademark Protection.png') },
      { name: 'Design Registration', href: '#', icon: assetPath('/main-icons/trademark/Design Registration.png') },
      { name: 'Design Objection', href: '#', icon: assetPath('/main-icons/trademark/Design Objection.png') },
      { name: 'Copyright Registration', href: '#', icon: assetPath('/main-icons/trademark/Copyright Registration.png') },
      { name: 'Copyright Objections', href: '#', icon: assetPath('/main-icons/trademark/Copyright Objections.png') },
    ],
  },
  {
    id: 'registration',
    title: 'Registration',
    summary: 'Business licences, government registrations, labour codes and certifications.',
    contactOption: 'License',
    color: '#D4006E',
    accentColor: '#FFE5F2',
    heroIcon: assetPath('/main-icons/registrations/StartUp Registration.png'),
    services: [
      { name: 'StartUp Registration', href: '#', icon: assetPath('/main-icons/registrations/StartUp Registration.png') },
      { name: 'Trade License', href: '#', icon: assetPath('/main-icons/registrations/Trade License.png') },
      { name: 'FSSAI Registration', href: '#', icon: assetPath('/main-icons/registrations/FSSAI Registration.png') },
      { name: 'FSSAI License', href: '#', icon: assetPath('/main-icons/registrations/FSSAI License.png') },
      { name: 'Halal Certification', href: '#', icon: assetPath('/main-icons/registrations/halal.png') },
      { name: 'ICEGATE Registration', href: '#', icon: assetPath('/main-icons/registrations/ICEGATE Registration.png') },
      { name: 'ISO Registration', href: '#', icon: assetPath('/main-icons/registrations/ISO Registration.png') },
      { name: 'PF Registration', href: '#', icon: assetPath('/main-icons/registrations/PF Registration.png') },
      { name: 'ESI Registration', href: '#', icon: assetPath('/main-icons/registrations/ESI Registration.png') },
      { name: 'Professional Tax Registration', href: '#', icon: assetPath('/main-icons/registrations/Professional Tax Registration.png') },
      { name: 'RCMC Registration', href: '#', icon: assetPath('/main-icons/registrations/RCMC Registration.png') },
      { name: 'WB RERA Registration', href: '#', icon: assetPath('/main-icons/registrations/WB RERA Registration.png') },
      { name: '12A and 80G Registration', href: '#', icon: assetPath('/main-icons/registrations/12A and 80G Registration.png') },
      { name: '12A Registration', href: '#', icon: assetPath('/main-icons/registrations/12A Registration.png') },
      { name: '80G Registration', href: '#', icon: assetPath('/main-icons/registrations/80G Registration.png') },
      { name: 'Darpan Registration', href: '#', icon: assetPath('/main-icons/registrations/Darpan Registration.png') },
      { name: 'Udyam Registration', href: '#', icon: assetPath('/main-icons/registrations/Udyam Registration.png') },
      { name: 'Digital Signature', href: '#', icon: assetPath('/main-icons/registrations/DIGITAL SIGN.png') },
      { name: 'Shop and Establishment Act Registration', href: '#', icon: assetPath('/main-icons/registrations/SHOP AND ESTABLISHMENT ACT.png') },
      { name: 'Drug License', href: '#', icon: assetPath('/main-icons/registrations/DRUG LICENSE.png') },
      { name: 'FCRA Registration', href: '#', icon: assetPath('/main-icons/registrations/FCRA REGISTRATION.png') },
      { name: 'Fire License', href: '#', icon: assetPath('/main-icons/registrations/FIRE LICENSE.png') },
    ],
  },
  {
    id: 'gst',
    title: 'GST',
    summary: 'Registrations, periodic returns, amendments, LUT forms and notice responses.',
    contactOption: 'Goods & Service Tax',
    color: '#5B2C82',
    accentColor: '#EADCF9',
    heroIcon: assetPath('/main-icons/gst/Gst registration.png'),
    services: [
      { name: 'GST Registration', href: '#', icon: assetPath('/main-icons/gst/Gst registration.png') },
      { name: 'GST Return Filing', href: '#', icon: assetPath('/main-icons/gst/gst return filing.png') },
      { name: 'GST Annual Return Filing (GSTR - 9)', href: '#', icon: assetPath('/main-icons/gst/gst annual return.png') },
      { name: 'GST LUT Form', href: '#', icon: assetPath('/main-icons/gst/gst lut form.png') },
      { name: 'GST Tax Notice', href: '#', icon: assetPath('/main-icons/gst/gst tax notice.png') },
      { name: 'GST Amendment', href: '#', icon: assetPath('/main-icons/gst/gst amendment.png') },
      { name: 'GST Revocation', href: '#', icon: assetPath('/main-icons/gst/gst revocation.png') },
      { name: 'GSTR-10', href: '#', icon: assetPath('/main-icons/gst/gstr-10.png') },
    ],
  },
  {
    id: 'mca',
    title: 'MCA',
    summary: 'Annual filings, structural changes, director updates, shares and wind-ups.',
    contactOption: 'Compliance',
    color: '#6C3FA8',
    accentColor: '#EFE6FC',
    heroIcon: assetPath('/main-icons/mca/company compliance.png'),
    services: [
      { name: 'Company Compliance', href: '#', icon: assetPath('/main-icons/mca/company compliance.png') },
      { name: 'LLP Compliance', href: '#', icon: assetPath('/main-icons/mca/llp-compliance.png') },
      { name: 'OPC Compliance', href: '#', icon: assetPath('/main-icons/mca/opc-compliance.png') },
      { name: 'Name Change - Company', href: '#', icon: assetPath('/main-icons/mca/name-change-company.png') },
      { name: 'Company Registered Office Change', href: '#', icon: assetPath('/main-icons/mca/company registered office change.png') },
      { name: 'DIN eKYC Filing', href: '#', icon: assetPath('/main-icons/mca/DIN E-KYC FILING.png') },
      { name: 'DIN Reactivation', href: '#', icon: assetPath('/main-icons/mca/DIN RE-ACTIVATION.png') },
      { name: 'Director Change', href: '#', icon: assetPath('/main-icons/mca/DIRECTOR CHANGE.png') },
      { name: 'Remove Director', href: '#', icon: assetPath('/main-icons/mca/director-remove.png') },
      { name: 'Appointment of Auditor', href: '#', icon: assetPath('/main-icons/mca/APPOINTMENT OF AUDITOR.png') },
      { name: 'DPT-3 Filing', href: '#', icon: assetPath('/main-icons/mca/dpt-3-filling.png') },
      { name: 'LLP Form 11 Filing', href: '#', icon: assetPath('/main-icons/mca/llp-form-11-filling.png') },
      { name: 'Dormant Status Filing', href: '#', icon: assetPath('/main-icons/mca/dormant-status-filing.png') },
      { name: 'MOA Amendment', href: '#', icon: assetPath('/main-icons/mca/moa-amenement.png') },
      { name: 'AOA Amendment', href: '#', icon: assetPath('/main-icons/mca/aoa-amendment.png') },
      { name: 'Authorized Capital Increase', href: '#', icon: assetPath('/main-icons/mca/AUTHORIZED CAPITAL INCREASE.png') },
      { name: 'Share Transfer', href: '#', icon: assetPath('/main-icons/mca/share-transfer.png') },
      { name: 'Demat of Shares', href: '#', icon: assetPath('/main-icons/mca/DEMAT OF SHARES.png') },
      { name: 'Winding Up - LLP', href: '#', icon: assetPath('/main-icons/mca/winding-up-llp.png') },
      { name: 'Winding Up - Company', href: '#', icon: assetPath('/main-icons/mca/winding-up-company.png') },
    ],
  },
  {
    id: 'compliance',
    title: 'Compliance',
    summary: 'Ongoing renewals, payroll, statutory returns and day-to-day book-keeping.',
    contactOption: 'Services',
    color: '#C83B5E',
    accentColor: '#FFE4EA',
    heroIcon: assetPath('/main-icons/compliance/HR & Payroll Services.png'),
    services: [
      { name: 'FSSAI Renewal', href: '#', icon: assetPath('/main-icons/compliance/FSSAI renewal.png') },
      { name: 'FSSAI Return Filing', href: '#', icon: assetPath('/main-icons/compliance/FSSAI return filing.png') },
      { name: 'HR & Payroll Services', href: '#', icon: assetPath('/main-icons/compliance/HR & Payroll Services.png') },
      { name: 'PF Return Filing', href: '#', icon: assetPath('/main-icons/compliance/PF Return Filing.png') },
      { name: 'ESI Return Filing', href: '#', icon: assetPath('/main-icons/compliance/ESI Return Filing.png') },
      { name: 'Professional Tax Return Filing', href: '#', icon: assetPath('/main-icons/compliance/professional tax return filing.png') },
      { name: 'Partnership Compliance', href: '#', icon: assetPath('/main-icons/compliance/Partnership Compliance.png') },
      { name: 'Proprietorship Compliance', href: '#', icon: assetPath('/main-icons/compliance/Proprietorship Compliance.png') },
      { name: 'Book-keeping', href: '#', icon: assetPath('/main-icons/compliance/book keeping.png') },
    ],
  },
  {
    id: 'income-tax',
    title: 'Income Tax',
    summary: 'Individual and entity tax returns, TDS filings, TAN setup and tax notices.',
    contactOption: 'Income Tax',
    color: '#540B2E',
    accentColor: '#FADBE8',
    heroIcon: assetPath('/main-icons/itr/ITR filing 1.png'),
    services: [
      { name: 'ITR-1 Return Filing', href: '#', icon: assetPath('/main-icons/itr/ITR filing 1.png') },
      { name: 'ITR-2 Return Filing', href: '#', icon: assetPath('/main-icons/itr/ITR filing 2.png') },
      { name: 'ITR-3 Return Filing', href: '#', icon: assetPath('/main-icons/itr/ITR filing 3.png') },
      { name: 'ITR-4 Return Filing', href: '#', icon: assetPath('/main-icons/itr/ITR filing 4.png') },
      { name: 'ITR-5 Return Filing', href: '#', icon: assetPath('/main-icons/itr/ITR 5.png') },
      { name: 'ITR-6 Return Filing', href: '#', icon: assetPath('/main-icons/itr/ITR 5.png') },
      { name: 'ITR-7 Return Filing', href: '#', icon: assetPath('/main-icons/itr/ITR 7.png') },
      { name: 'TDS Return Filing', href: '#', icon: assetPath('/main-icons/itr/TDS.png') },
      { name: 'Income Tax Notice', href: '#', icon: assetPath('/main-icons/itr/INCOME TAX NOTICE.png') },
      { name: 'TAN Registration', href: '#', icon: assetPath('/main-icons/itr/TAN Registration.png') },
      { name: '15CA & 15CB Filing', href: '#', icon: assetPath('/main-icons/itr/15CA 15 CB FILING.png') },
    ],
  },
];

export const WHY_DELFYLE_POINTS: WhyPoint[] = [
  {
    id: 'end-to-end',
    title: 'End-to-end services',
    subtitle: 'Setup to yearly filings, handled under one roof without switching providers.',
    icon: assetPath('/icon/trustDelfyle1.png'),
  },
  {
    id: 'expert-team',
    title: 'Expert team',
    subtitle: 'CA, CS and lawyers working together on every registration, tax return and notice.',
    icon: assetPath('/icon/trustDelfyle2.png'),
  },
  {
    id: 'pan-india',
    title: 'Pan-India presence',
    subtitle: 'Based in Kolkata, serving businesses and institutions across all of India.',
    icon: assetPath('/icon/trustDelfyle3.png'),
  },
  {
    id: 'secure',
    title: 'Secure and confidential',
    subtitle: 'Your financial records and legal documents stay strictly protected with our team.',
    icon: assetPath('/icon/trustDelfyle4.png'),
  },
  {
    id: 'paperless',
    title: 'Paperless process',
    subtitle: 'Digital document sharing and filing updates from start to completion.',
    icon: assetPath('/icon/trustDelfyle5.png'),
  },
];

export const STAGE_CARDS: StageCard[] = [
  {
    id: 'startups',
    title: 'Startups (idea to Series A)',
    description: 'Incorporate cleanly, protect your brand name and stay ready for early operations.',
    contactOption: 'Business registration',
    topColor: '#7B0047',
    barColor: '#E30077',
    icon: assetPath('/main-icons/companies/private-limited.png'),
    services: [
      'Private Limited Company',
      'Trademark Registration',
      'GST Registration',
    ],
  },
  {
    id: 'smes',
    title: 'SMEs and MSMEs',
    description: 'Keep registrations active, returns filed and accounts organised as you operate.',
    contactOption: 'Goods & Service Tax',
    topColor: '#B40068',
    barColor: '#7B0047',
    icon: assetPath('/main-icons/registrations/Udyam Registration.png'),
    services: ['Udyam Registration', 'GST Return Filing', 'Book-keeping'],
  },
  {
    id: 'corporates',
    title: 'Corporates and enterprises',
    description: 'Structured governance, annual filings and payroll handled by a single outside team.',
    contactOption: 'Compliance',
    topColor: '#5B2C82',
    barColor: '#B40068',
    icon: assetPath('/main-icons/mca/company compliance.png'),
    services: [
      'Company Compliance',
      'Appointment of Auditor',
      'HR & Payroll Services',
    ],
  },
  {
    id: 'ngos',
    title: 'NGOs and trusts',
    description: 'Dedicated support for non-profit formation, governance and statutory registrations.',
    contactOption: 'Business registration',
    topColor: '#C83B5E',
    barColor: '#6C3FA8',
    icon: assetPath('/main-icons/companies/section-8-company.png'),
    services: [
      'Trust Registration',
      'Section 8 Company',
      '12A and 80G Registration',
    ],
  },
  {
    id: 'government',
    title: 'Government bodies and PSUs',
    description: 'Tax deductions, statutory registrations and clear accounting records across departments.',
    contactOption: 'Income Tax',
    topColor: '#540B2E',
    barColor: '#E30077',
    icon: assetPath('/main-icons/itr/TDS.png'),
    services: ['TAN Registration', 'TDS Return Filing', 'Book-keeping'],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Tell us what you need',
    description: 'Send a quick inquiry through the form or WhatsApp so our team understands your requirement.',
  },
  {
    number: '02',
    title: 'Get your document checklist and fee',
    description: 'We review your scope and share a clear list of required documents along with the fee.',
  },
  {
    number: '03',
    title: 'Share your documents',
    description: 'Upload or share your documents digitally in a confidential, paperless workflow.',
  },
  {
    number: '04',
    title: 'Track it to completion',
    description: 'Stay updated with one team from start to finish until your filing or registration is complete.',
  },
];

export const PROUD_STATS = [
  { value: 1500, suffix: '+', label: 'Businesses served' },
  { value: 95, suffix: '', label: 'Services' },
  { value: 7, suffix: '', label: 'Practice areas' },
  { value: 2020, prefix: 'Since ', suffix: '', label: 'Kolkata, India' },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Sonam Singh',
    role: 'Founder and Managing Director',
    photo: assetPath('/images/team-members/sonam.png'),
    specialty: 'Strategy and legal consulting',
  },
  {
    name: 'Avinash Roy',
    role: 'Senior Tax Associate',
    photo: assetPath('/images/team-members/avinash.png'),
    specialty: 'Direct and indirect tax',
  },
  {
    name: 'Debangshu Auddy',
    role: 'Compliance Executive',
    photo: assetPath('/images/team-members/debangshu.png'),
    specialty: 'ROC compliance',
  },
  {
    name: 'Abhinandan Das',
    role: 'Legal Associate',
    photo: assetPath('/images/team-members/abhinandan.png'),
    specialty: 'Corporate advisory',
  },
  {
    name: 'Sourav Mukherjee',
    role: 'Legal Associate',
    photo: assetPath('/images/team-members/sourav.png'),
    specialty: 'Commercial law',
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  { src: assetPath('/annual-trips/annual-trip-1.jpg'), alt: 'Delfyle team annual trip 1', group: 'Annual trip' },
  { src: assetPath('/forums/forums-1.jpg'), alt: 'Delfyle business forum 1', group: 'Forum' },
  { src: assetPath('/annual-trips/annual-trip-2.jpg'), alt: 'Delfyle team annual trip 2', group: 'Annual trip' },
  { src: assetPath('/forums/forums-2.jpg'), alt: 'Delfyle business forum 2', group: 'Forum' },
  { src: assetPath('/annual-trips/annual-trip-3.jpg'), alt: 'Delfyle team annual trip 3', group: 'Annual trip' },
  { src: assetPath('/forums/forums-3.jpg'), alt: 'Delfyle business forum 3', group: 'Forum' },
  { src: assetPath('/annual-trips/annual-trip-4.jpg'), alt: 'Delfyle team annual trip 4', group: 'Annual trip' },
  { src: assetPath('/forums/forums-4.jpg'), alt: 'Delfyle business forum 4', group: 'Forum' },
  { src: assetPath('/annual-trips/annual-trip-5.jpg'), alt: 'Delfyle team annual trip 5', group: 'Annual trip' },
  { src: assetPath('/forums/forums-5.jpg'), alt: 'Delfyle business forum 5', group: 'Forum' },
  { src: assetPath('/forums/forums-6.jpg'), alt: 'Delfyle business forum 6', group: 'Forum' },
];

export const CLIENT_REVIEWS: ClientReview[] = [
  {
    name: 'Angana Roy',
    photo: assetPath('/images/testimonial/angana-roy.png'),
    rating: 5,
    text: 'I had gotten in touch with them through a friend. Adwitiya was extremely helpful and prompt with all of my queries. They provided legal advice in a way which was easy to understand for a layman like me. All love and wishes to them. Would definitely recommend further.',
  },
  {
    name: 'Shyam Gupta',
    photo: assetPath('/images/testimonial/shyam-gupta.png'),
    rating: 5,
    text: 'Delfyle Solutions Private limited is one Platform to Company wonderful Work in A to Z Service.',
  },
  {
    name: 'Mechtrobo Private Limited',
    photo: assetPath('/images/testimonial/anupal.png'),
    rating: 5,
    text: "Thank you Team Delfyle for on time delivering you commitment. Recommended by one of my friend when I'm struggling with my ITR & license related work, you people's really help us in a great manner.",
  },
  {
    name: 'Shantanu Samaddar',
    photo: assetPath('/images/testimonial/shantanu-samaddar.png'),
    rating: 5,
    text: 'The team is vey friendly in communication, yet professional in execution. Makes best and correct use of information provided and usually comes up with the best solution possible. There is usually no back and forth with information and documents to reach a conclusion or solution. In short, friendly, quick, confident and fair priced.',
  },
  {
    name: 'Shashank Shekhar Singh',
    photo: assetPath('/images/testimonial/shashank-shekhar.png'),
    rating: 5,
    text: "We've had an outstanding experience working with Delfyle. Their team has been absolutely helpful at every step—whether it was company registration, trademark filings, GST, ITR, tax audits, or accounting and other matters. They were always available, responsive, and proactive in finding the right solutions for our compliance needs.\n\nWhat sets Delfyle apart is their deep understanding of regulatory requirements and their commitment to making the process seamless and stress-free. Their support has been instrumental in helping our organization stay compliant and grow with confidence.",
  },
  {
    name: 'Trishila Roy',
    photo: assetPath('/images/testimonial/trishila.png'),
    rating: 5,
    text: 'I have approached Delfyle for Trademark few months back. Loved their energy towards their work!! The team is highly professional and enthusiastic!\nGot my services delivered on time with minimal fees!\nThank you Team Delfyle! You guys are amazing. Period.',
  },
  {
    name: 'Subhanil Basu',
    photo: assetPath('/images/testimonial/subnail-basu.png'),
    rating: 5,
    text: 'Great service provided by the team. The professionals are highly talented and does the work seamlessly and efficiently! Highly recommend.',
  },
  {
    name: 'Shreyash Subudhi',
    photo: assetPath('/images/testimonial/shreyash.png'),
    rating: 5,
    text: 'The team has been very helpful in delivering my needful requirements. The team have been able to provide services beyond their area of presence. A professional and humble team at the same time.',
  },
];
