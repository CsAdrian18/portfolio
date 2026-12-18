export type DeskObjectId =
  | "laptop"
  | "pi"
  | "server"
  | "phone"
  | "hoodie"
  | "notebook"
  | "globe"
  | "mug";

export type ArtifactStyle = "polaroid" | "sticker" | "notebook";

export interface DeskObjectItem {
  id: DeskObjectId;
  objectName: string;
  destinationLabel: string;
  whisper: string;
  targetSection: string;
  spotlightProjectId?: string;
  /** SVG target coordinates (0..1200, 0..680) where the desk lamp aims its light cone */
  beamTarget: { x: number; y: number; spread: number };
}

export interface ProjectItem {
  id: string;
  title: string;
  artifactStyle: ArtifactStyle;
  illustrationKey:
    | "majorhub"
    | "tolu"
    | "sentinel"
    | "homelab"
    | "builtafter5"
    | "consultancy"
    | "jobradar";
  oneLiner: string;
  detail: string;
  stack: string[];
  status: string;
  statusTone: "amber" | "sage" | "terracotta";
  linkLabel?: string;
  linkHref?: string;
  /** Initial resting tilt in degrees on the desktop workbench */
  restingRotate: number;
  tapeLabel?: string;
}

export interface JourneyStop {
  id: string;
  place: string;
  era: string;
  tag: string;
  note: string;
  /** Coordinates on our 800x380 stylized world map SVG */
  coords: { x: number; y: number };
}

export interface NotebookEntry {
  id: string;
  dateTag: string;
  title: string;
  note: string;
  tag: string;
}

export const PORTFOLIO = {
  meta: {
    name: "Adrian Williams",
    deskTitle: "Adrian's desk, after hours",
    terminalPrompt: "adrian@after-hours:~$",
    domainPlaceholder: "[DOMAIN]",
    avatarPlaceholder: "[HEADSHOT / photo for avatar]",
    resumePdfPath: "[RESUME_PDF]",
  },

  placeholders: {
    email: "[EMAIL]",
    linkedinUrl: "[LINKEDIN_URL]",
    tiktokHandle: "[TIKTOK_HANDLE]",
    personalIg: "[PERSONAL_IG]",
    brandIg: "@builtafter5.studio",
    brandIgUrl: "https://instagram.com/builtafter5.studio",
    brandSiteUrl: "https://builtafter5studio.com",
    githubHandle: "CsAdrian18",
    githubUrl: "https://github.com/CsAdrian18",
    avatarPhoto: "[HEADSHOT / photo for avatar]",
    resumePdf: "[RESUME_PDF]",
    domain: "[DOMAIN]",
  },

  nav: [
    { label: "desk", href: "#desk" },
    { label: "intro", href: "#intro" },
    { label: "projects", href: "#projects" },
    { label: "work & skills", href: "#work" },
    { label: "journey", href: "#journey" },
    { label: "notebook", href: "#notebook" },
    { label: "contact", href: "#contact" },
  ],

  deskObjects: [
    {
      id: "hoodie",
      objectName: "Hoodie on the chair",
      destinationLabel: "Built After 5",
      whisper: 'hoodie.tag -> Built After 5 ("for everyone building after hours")',
      targetSection: "projects",
      spotlightProjectId: "built-after-5",
      beamTarget: { x: 145, y: 495, spread: 145 },
    },
    {
      id: "server",
      objectName: "Small home-server box",
      destinationLabel: "Homelab",
      whisper: "homelab.local -> local LLM inference + self-hosted services online",
      targetSection: "projects",
      spotlightProjectId: "homelab",
      beamTarget: { x: 315, y: 430, spread: 120 },
    },
    {
      id: "laptop",
      objectName: "Laptop",
      destinationLabel: "Projects",
      whisper: "~/projects -> 7 builds on the workbench (open all)",
      targetSection: "projects",
      beamTarget: { x: 520, y: 435, spread: 165 },
    },
    {
      id: "pi",
      objectName: "Raspberry Pi",
      destinationLabel: "Tolu (Local AI)",
      whisper: 'tolu-pi -> custom wake word active, talking to home server "brain"',
      targetSection: "projects",
      spotlightProjectId: "tolu",
      beamTarget: { x: 690, y: 465, spread: 110 },
    },
    {
      id: "phone",
      objectName: "Phone",
      destinationLabel: "MajorHub (iOS)",
      whisper: "MajorHub.ipa -> privacy-first iOS app, coming to the App Store",
      targetSection: "projects",
      spotlightProjectId: "majorhub",
      beamTarget: { x: 785, y: 455, spread: 105 },
    },
    {
      id: "notebook",
      objectName: "Notebook",
      destinationLabel: "Writing / Journey",
      whisper: "field-notes.md -> late-night notes, lessons & road ahead",
      targetSection: "notebook",
      beamTarget: { x: 895, y: 500, spread: 125 },
    },
    {
      id: "globe",
      objectName: "Globe",
      destinationLabel: "Person of the world",
      whisper: "5 countries growing up -> FSU -> FL -> what's next",
      targetSection: "journey",
      beamTarget: { x: 965, y: 375, spread: 125 },
    },
    {
      id: "mug",
      objectName: "Sticky note & mug",
      destinationLabel: "Contact",
      whisper: "note: want to build something together? say hi ->",
      targetSection: "contact",
      beamTarget: { x: 1065, y: 485, spread: 120 },
    },
  ] as DeskObjectItem[],

  intro: {
    greeting: "hi, i'm Adrian",
    /** Conversational Vivian-style intro broken into natural segments so custom hand-drawn SVG icons sit right inline */
    leadNote: "after-hours builder · third-culture kid · identity & IT by day",
    avatarCaption: "stylized desk cameo — drop [HEADSHOT / photo for avatar] in /public/assets",
  },

  projects: [
    {
      id: "majorhub",
      title: "MajorHub",
      artifactStyle: "polaroid",
      illustrationKey: "majorhub",
      oneLiner:
        "Privacy-first iOS app that helps students pick a major and a university — with a majors & schools database, quiz, side-by-side compare, and holistic MajorHub Score.",
      detail: "No accounts required; built so students can explore options without handing over personal data.",
      stack: ["Expo", "React Native", "TypeScript", "iOS"],
      status: "coming to the App Store",
      statusTone: "amber",
      restingRotate: -2.2,
      tapeLabel: "01 · iOS APP",
    },
    {
      id: "tolu",
      title: "Tolu / Pocket AI",
      artifactStyle: "sticker",
      illustrationKey: "tolu",
      oneLiner:
        "Local voice assistant running on a Raspberry Pi with a custom wake word, using my home server as its local LLM \"brain\".",
      detail: "Voice-in to voice-out on my own hardware so conversations stay inside the room.",
      stack: ["Raspberry Pi", "Python", "Custom Wake Word", "Local LLM"],
      status: "in progress",
      statusTone: "terracotta",
      linkLabel: "GitHub (CsAdrian18)",
      linkHref: "https://github.com/CsAdrian18",
      restingRotate: 1.8,
      tapeLabel: "02 · HARDWARE + AI",
    },
    {
      id: "sentinel-id",
      title: "Sentinel ID",
      artifactStyle: "notebook",
      illustrationKey: "sentinel",
      oneLiner:
        "AI-assisted Microsoft Entra ID identity-security audit tool that inspects tenant posture through Microsoft Graph.",
      detail: "Born out of real-world identity & access questions — built to surface risky configurations clearly.",
      stack: ["Python", "Microsoft Graph", "Entra ID"],
      status: "in progress",
      statusTone: "terracotta",
      linkLabel: "GitHub (CsAdrian18)",
      linkHref: "https://github.com/CsAdrian18",
      restingRotate: -1.4,
      tapeLabel: "03 · IDENTITY SECURITY",
    },
    {
      id: "homelab",
      title: "Homelab",
      artifactStyle: "polaroid",
      illustrationKey: "homelab",
      oneLiner:
        "Home server + Raspberry Pi setup powering local AI models, experiments, and self-hosted services under my desk.",
      detail: "Acts as the compute backbone for Tolu and after-hours security & automation sandboxes.",
      stack: ["Home Server", "Raspberry Pi", "Linux", "Local LLM", "Self-Hosting"],
      status: "in progress · active at home",
      statusTone: "sage",
      restingRotate: 2.1,
      tapeLabel: "04 · INFRASTRUCTURE",
    },
    {
      id: "built-after-5",
      title: "Built After 5",
      artifactStyle: "sticker",
      illustrationKey: "builtafter5",
      oneLiner:
        "Founder of a clothing brand and community made for people building their own projects, brands, and ideas after the 9-to-5.",
      detail: "Heavyweight pieces, late-night studio ethos, and a home for builders putting in quiet hours.",
      stack: ["Brand Direction", "Apparel", "Community", "@builtafter5.studio"],
      status: "live",
      statusTone: "sage",
      linkLabel: "builtafter5studio.com ↗",
      linkHref: "https://builtafter5studio.com",
      restingRotate: -1.9,
      tapeLabel: "05 · BRAND & COMMUNITY",
    },
    {
      id: "family-consultancy",
      title: "Study-Abroad Consultancy Site",
      artifactStyle: "polaroid",
      illustrationKey: "consultancy",
      oneLiner:
        "Rebuilt the family business website for a study-abroad consultancy with modern speed, clear guidance, and edge deployment.",
      detail: "Redesigned from the ground up for prospective international students and deployed on Cloudflare.",
      stack: ["Next.js", "TypeScript", "Tailwind CSS", "Cloudflare"],
      status: "live on Cloudflare",
      statusTone: "sage",
      restingRotate: 1.5,
      tapeLabel: "06 · WEB REBUILD",
    },
    {
      id: "jobradar",
      title: "JobRadar",
      artifactStyle: "notebook",
      illustrationKey: "jobradar",
      oneLiner:
        "Personal tool that scores and ranks fresh IT & security job postings directly against my tailored resumes.",
      detail: "Cuts through noisy job boards by matching real requirements against actual hands-on skills.",
      stack: ["Python", "Resume Matching", "Automation"],
      status: "planned / in progress",
      statusTone: "amber",
      restingRotate: -1.6,
      tapeLabel: "07 · PERSONAL TOOL",
    },
  ] as ProjectItem[],

  work: {
    sectionKicker: "9-to-5 · Recruiter Brief",
    heading: "Work, Credentials & Day-to-Day Stack",
    role: {
      title: "IT Support Analyst",
      employer: "local government, FL",
      period: "Sep 2025 – present",
      summary:
        "Keeping identities, endpoints, and day-to-day access reliable and secure across a public-sector environment — while owning the vendor account provisioning lifecycle end to end.",
      highlights: [
        "Identity & access administration across Microsoft Entra ID, Active Directory, Intune, Conditional Access, and MFA.",
        "Owns vendor account provisioning — scoping access, verifying sponsorship, and maintaining clean account lifecycles.",
        "Administers Microsoft 365 and Exchange mailboxes, licensing, groups, and shared permissions.",
        "Automates routine directory and support tasks with PowerShell; resolves remote and ticketed incidents via BeyondTrust Remote Support and SolarWinds Service Desk.",
      ],
    },
    education: {
      school: "Florida State University",
      degree: "B.S. in Cyber Criminology (Computer Science track)",
      minor: "Minor in Computational Science Entrepreneurship",
    },
    certifications: [
      {
        name: "ISC2 Certified in Cybersecurity (CC)",
        issuer: "ISC2",
        status: "Active",
      },
    ],
    skillGroups: [
      {
        label: "Identity & Access",
        items: [
          "Microsoft Entra ID",
          "Active Directory",
          "Conditional Access",
          "MFA",
          "Vendor Account Provisioning",
          "Microsoft Intune",
        ],
      },
      {
        label: "Systems & Support",
        items: [
          "Microsoft 365",
          "Exchange Online",
          "PowerShell",
          "BeyondTrust Remote Support",
          "SolarWinds Service Desk",
        ],
      },
      {
        label: "After-Hours Builder Stack",
        items: [
          "Python",
          "Microsoft Graph API",
          "TypeScript / React Native (Expo)",
          "Next.js",
          "Raspberry Pi & Linux Homelab",
          "Cloudflare Pages",
        ],
      },
    ],
  },

  journey: {
    heading: "Person of the World",
    subheading:
      "Growing up across five countries teaches you early how to adapt, notice small details, and feel at home in unfamiliar systems.",
    stops: [
      {
        id: "panama",
        place: "Panama",
        era: "Stop 01 · Growing Up",
        tag: "Central America",
        note: "humid evenings, canal horizons, and first memories of living between languages and cultures.",
        coords: { x: 215, y: 218 },
      },
      {
        id: "germany",
        place: "Germany",
        era: "Stop 02 · Growing Up",
        tag: "Central Europe",
        note: "winter trains, structured streets, and picking up an appreciation for things built to last.",
        coords: { x: 412, y: 122 },
      },
      {
        id: "nigeria",
        place: "Nigeria",
        era: "Stop 03 · Growing Up",
        tag: "West Africa",
        note: "loud creative energy, warmth, community, and resourcefulness everywhere you look.",
        coords: { x: 405, y: 214 },
      },
      {
        id: "saudi",
        place: "Saudi Arabia",
        era: "Stop 04 · Growing Up",
        tag: "Middle East",
        note: "desert night skies, compound friendships with kids from everywhere, and late-night curiosity.",
        coords: { x: 486, y: 184 },
      },
      {
        id: "spain",
        place: "Spain",
        era: "Stop 05 · Growing Up",
        tag: "Southern Europe",
        note: "late dinners, walkable plazas, and learning that good design has rhythm and personality.",
        coords: { x: 378, y: 148 },
      },
      {
        id: "fsu",
        place: "FSU",
        era: "Stop 06 · University",
        tag: "Florida State University",
        note: "B.S. in Cyber Criminology (Computer Science track) + a minor in Computational Science Entrepreneurship.",
        coords: { x: 212, y: 164 },
      },
      {
        id: "fl",
        place: "FL",
        era: "Stop 07 · Today",
        tag: "Day Job + After 5",
        note: "IT Support Analyst in local government by day; building iOS apps, local AI hardware, and Built After 5 at night.",
        coords: { x: 222, y: 174 },
      },
      {
        id: "next",
        place: "What's next",
        era: "Stop 08 · Horizon",
        tag: "In Motion",
        note: "shipping MajorHub to the App Store, sharpening identity-security engineering, and seeing where the work opens doors next.",
        coords: { x: 300, y: 145 },
      },
    ] as JourneyStop[],
  },

  notebook: {
    heading: "Spiral Notebook — Field Notes",
    subheading:
      "Scraps from the desk: things i'm learning while wiring up hardware, auditing Entra ID, and shipping after 5.",
    entries: [
      {
        id: "note-01",
        dateTag: "entry 01 · identity",
        title: "Security tools should help admins think, not auto-click",
        note: "Why Sentinel ID starts read-only: in real identity tenants, seeing why a Conditional Access policy or stale account matters beats blind automation every time.",
        tag: "entra id / python",
      },
      {
        id: "note-02",
        dateTag: "entry 02 · local ai",
        title: "Giving a Raspberry Pi a home-server brain",
        note: "Keeping wake-word detection on the Pi and offloading LLM reasoning over the LAN to the homelab keeps Tolu tiny on the desk without sending voice audio to the cloud.",
        tag: "tolu / homelab",
      },
      {
        id: "note-03",
        dateTag: "entry 03 · after 5",
        title: "Why i started Built After 5",
        note: "Most builders i respect have a day job, classes, or responsibilities — and still carve out two quiet hours at night to make something real.",
        tag: "builtafter5studio.com",
      },
    ] as NotebookEntry[],
  },
};
