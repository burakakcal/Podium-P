import { Product, Accessory, DiscoveryQuestion, AdminSettings } from './types';

export const PRODUCTS: Product[] = [
  {
    id: 'h2-deluxe',
    sku: '1AL-H2-D',
    name: 'H2 Deluxe Lectern',
    basePrice: 2601.50,
    category: 'Aluminum Lecterns',
    description: 'The H2 Deluxe lectern features an innovative design optimized for a single presenter. Sleek, stage-ready aluminum posts are paired with matte black details to make a striking impression on stage.',
    highlights: [
      'Black MDF top and base',
      'Powder-coated black steel and aluminum frame',
      'Tilt-back casters (wheels on base) for easy maneuverability',
      'Built-in paper stop on the speaking surface',
      'Interchangeable front panel panel inserts',
      'Ships fully assembled and ready for practical use'
    ],
    materials: [
      {
        id: 'matte-black',
        name: 'Matte Black Aluminum',
        colorClass: 'bg-brand-navy border-brand-stone',
        previewStyle: 'background: radial-gradient(circle, #2d2d2d 0%, #1a1a1a 100%);'
      },
      {
        id: 'brushed-aluminum',
        name: 'Brushed Aluminum',
        colorClass: 'bg-brand-stone border-brand-stone',
        previewStyle: 'background: linear-gradient(135deg, #e2e8f0 0%, #94a3b8 100%);'
      },
      {
        id: 'frosted-acrylic',
        name: 'Frosted Acrylic',
        colorClass: 'bg-slate-100/70 border-slate-200 backdrop-blur-sm',
        previewStyle: 'background: linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(203,213,225,0.4) 100%);'
      }
    ],
    brochureUrl: 'https://www.podiumpros.com/wp-content/uploads/2026/03/H2-H2W-Brochure.pdf',
    imageUrl: 'https://www.podiumpros.com/wp-content/uploads/2021/07/Blk-Brush-Front-1.jpg',
    images: [
      'https://www.podiumpros.com/wp-content/uploads/2021/07/Blk-Brush-Front-1.jpg',
      'https://www.podiumpros.com/wp-content/uploads/2021/07/Black-Frost-Front-3.jpg',
      'https://www.podiumpros.com/wp-content/uploads/2021/07/Blk-Brush-Back-1.jpg',
      'https://www.podiumpros.com/wp-content/uploads/2021/07/Blk-Frost-Back-3.jpg'
    ]
  },
  {
    id: 'digital-podium-v1',
    sku: 'DP-SERIES-V1',
    name: 'Digital Multimedia Podium',
    basePrice: 4850.00,
    category: 'Digital Podiums',
    description: 'A tech-forward, multimedia-ready podium designed for modern convention centers, universities, and corporate boardrooms. Features slide-out shelves and integrated rack mounts.',
    highlights: [
      'Integrated 19" rack-mount compartment with locking door',
      'Slide-out lateral keyboard tray',
      'High-impact matte-finish top with cable pass-throughs',
      'Shock-mount shock absorption for sensitive audio equipment',
      'Heavy-duty industrial casters'
    ],
    materials: [
      {
        id: 'matte-black',
        name: 'Sleek Dark Matte',
        colorClass: 'bg-brand-navy border-brand-navy',
        previewStyle: 'background: #0f172a;'
      },
      {
        id: 'brushed-aluminum',
        name: 'Brushed Steel Trim',
        colorClass: 'bg-zinc-400 border-zinc-500',
        previewStyle: 'background: linear-gradient(90deg, #d4d4d8 0%, #71717a 100%);'
      }
    ],
    imageUrl: 'https://www.podiumpros.com/wp-content/uploads/2018/11/Intellect-Front.jpg'
  },
  {
    id: 'accessible-lectern-ad1',
    sku: 'AL-AD1-END',
    name: 'ADA Accessible Height-Adjustable Lectern',
    basePrice: 3890.00,
    category: 'Accessible',
    description: 'A fully ADA-compliant wheelchair-accessible podium. Equipped with a whisper-quiet electric dual-motor lift to accommodate all speakers seamlessly.',
    highlights: [
      'Quiet motorized height adjustment range of 28" to 46"',
      'Curved front wheelchair clearance',
      'Dual grommets for comprehensive wire routing',
      'Soft-start and soft-stop safety controls with memory presets',
      'Heavy-duty build with wooden and metal accents'
    ],
    materials: [
      {
        id: 'matte-black',
        name: 'Classic Corporate Charcoal',
        colorClass: 'bg-brand-navy border-brand-navy',
        previewStyle: 'background: #262626;'
      },
      {
        id: 'brushed-aluminum',
        name: 'Brushed Charcoal Aluminum',
        colorClass: 'bg-stone-500 border-stone-600',
        previewStyle: 'background: linear-gradient(135deg, #78716c 0%, #44403c 100%);'
      }
    ],
    imageUrl: 'https://www.podiumpros.com/wp-content/uploads/2018/11/H2W-ADA-front.jpg'
  }
];

export const ACCESSORIES: Accessory[] = [
  {
    id: 'wireless-mic',
    name: 'Sennheiser XSW 1-825 Wireless Handheld Microphone',
    description: 'Professional wireless vocal microphone system featuring static-free UHF band selection, and high-quality dynamic cardioid capsule.',
    price: 538.00,
    maxQty: 1,
    imageUrl: 'https://www.podiumpros.com/wp-content/uploads/2021/07/11938191_800.jpg'
  },
  {
    id: 'gooseneck-mic',
    name: 'Audiotechnica U857Q Gooseneck Microphone (14.37")',
    description: 'High-fidelity condenser cardioid gooseneck microphone designed for high-quality sound reinforcement in lectern or podium speaking.',
    price: 418.00,
    maxQty: 2,
    imageUrl: 'https://www.podiumpros.com/wp-content/uploads/2021/07/14-Inch-Mic-Standalone.jpg'
  },
  {
    id: 'xlr-shock-1',
    name: 'XLR Shock Mount - Single Connection',
    description: 'Elastomer isolation mount that eliminates floor vibrations and physical desk impact noise. Includes quick-disconnect wiring.',
    price: 275.00,
    maxQty: 1
  },
  {
    id: 'xlr-shock-2',
    name: 'XLR Shock Mount - Dual Connection',
    description: 'Dual elastomer isolation mounts with quick-disconnect wiring to support secondary microphones or backup presenter lines.',
    price: 418.00,
    maxQty: 1
  },
  {
    id: 'compartment-door',
    name: 'Locking Rear Compartment Storage Door',
    description: 'Secure lockable rear wooden panel door that encloses the inner compartment of the H2 lectern for secure storage of AV control boxes.',
    price: 195.00,
    maxQty: 1
  }
];

export const DISCOVERY_QUESTIONS: DiscoveryQuestion[] = [
  {
    id: 'q1',
    text: 'Where will the podium mainly be used?',
    subtitle: 'This helps us understand the typical environment, aesthetics, and space constraints.',
    options: [
      {
        id: 'q1-corporate',
        text: 'Corporate Boardrooms & Executive Offices',
        scoreCard: { 'h2-deluxe': 3, 'digital-podium-v1': 2, 'accessible-lectern-ad1': 1 }
      },
      {
        id: 'q1-edu',
        text: 'Universities, Schools & Lecture Halls',
        scoreCard: { 'h2-deluxe': 1, 'digital-podium-v1': 3, 'accessible-lectern-ad1': 2 }
      },
      {
        id: 'q1-event',
        text: 'Convention Centers, Exhibition Halls & Banquets',
        scoreCard: { 'h2-deluxe': 3, 'digital-podium-v1': 2, 'accessible-lectern-ad1': 2 }
      },
      {
        id: 'q1-gov',
        text: 'Government Municipalities & Press Briefing Rooms',
        scoreCard: { 'h2-deluxe': 3, 'digital-podium-v1': 1, 'accessible-lectern-ad1': 2 }
      }
    ]
  },
  {
    id: 'q2',
    text: 'What is the primary tech requirement for your presenters?',
    subtitle: 'Choose the option that matches the media, cables, and equipment they interact with.',
    options: [
      {
        id: 'q2-simple',
        text: 'Simple presentation (just notes, a microphone, and a laptop stand)',
        scoreCard: { 'h2-deluxe': 3, 'digital-podium-v1': 0, 'accessible-lectern-ad1': 2 }
      },
      {
        id: 'q2-medium',
        text: 'Wired audio connections, HDMI laptop hookups, and shock-mounted speech microphones',
        scoreCard: { 'h2-deluxe': 3, 'digital-podium-v1': 2, 'accessible-lectern-ad1': 2 }
      },
      {
        id: 'q2-complex',
        text: 'High-end multimedia: slide-out drawers, built-in standard rack slots, and enclosed AV locks',
        scoreCard: { 'h2-deluxe': 1, 'digital-podium-v1': 3, 'accessible-lectern-ad1': 1 }
      }
    ]
  },
  {
    id: 'q3',
    text: 'Do you need to support diverse height adjustments or wheelchair access?',
    subtitle: 'ADA accessibility is a key operational and compliance requirement for government and public spaces.',
    options: [
      {
        id: 'q3-no',
        text: 'No, standard fixed standing height (approx. 43") is perfect',
        scoreCard: { 'h2-deluxe': 3, 'digital-podium-v1': 2, 'accessible-lectern-ad1': 0 }
      },
      {
        id: 'q3-yes',
        text: 'Yes, full handicap-accessible motorized lifting is mandatory/preferred',
        scoreCard: { 'h2-deluxe': 0, 'digital-podium-v1': 0, 'accessible-lectern-ad1': 3 }
      }
    ]
  }
];

export const INITIAL_ADMIN_SETTINGS: AdminSettings = {
  emailSubjectTemplate: 'Your Podium Pros Quote Proposal [QUOTE_ID]',
  emailBodyTemplate: `Dear [CLIENT_NAME],

Thank you for contacting Podium Pros. We have successfully compiled your custom product proposal based on your website selections.

PROPOSAL SUMMARY:
------------------------------------------
Quote ID: [QUOTE_ID]
Company: [COMPANY_NAME]
Date: [DATE]

ITEMS COMPLED:
[ITEMS_LIST]

------------------------------------------
ESTIMATED LOGISTICS SUMMARY:
Subtotal: $[SUBTOTAL]
Canadian Craft Packaging & Crating Fee: $[PACKAGING_FEE]
Estimated Total (Excluding Shipping/Tax): $[TOTAL]

------------------------------------------
PLEASE NOTE:
• This is a Quote Proposal only. No immediate payment is required and your credit card has not been charged.
• We manufacture and ship our premium products fully assembled from Barrie, Ontario.
• A Podium Pros sales specialist will review this brief and contact you in 1-2 business days to provide precise freight logistics quotes to your destination, calculate regional taxes, and finalize customization specs.

If you have urgent questions, please feel free to call our main line at 1-855-739-6745.

Sincerely,
The Podium Pros Sales Team
Barrie, Ontario, Canada`,
  packagingRules: [
    {
      id: 'rule-h2',
      modelFamily: 'H2 Deluxe Lectern',
      singleItemFee: 150.00,
      additionalItemFee: 75.00,
      maxPerCrate: 2
    },
    {
      id: 'rule-digital',
      modelFamily: 'Digital Multimedia Podium',
      singleItemFee: 250.00,
      additionalItemFee: 125.00,
      maxPerCrate: 1
    },
    {
      id: 'rule-accessible',
      modelFamily: 'ADA Accessible Height-Adjustable Lectern',
      singleItemFee: 200.00,
      additionalItemFee: 100.00,
      maxPerCrate: 1
    }
  ]
};
