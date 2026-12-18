export type DeskObjectId =
  | "hoodie"
  | "server"
  | "laptop"
  | "pi"
  | "phone"
  | "notebook"
  | "globe"
  | "mug"
  | "camera";

export type ArtifactStyle = "polaroid" | "sticker" | "notebook";

export interface DeskObjectItem {
  id: DeskObjectId;
  objectName: string;
  destinationLabel: string;
  whisper: string;
  targetSection?: string;
  spotlightProjectId?: string;
  externalHref?: string;
  /** Show in bottom quick-nav chip bar */
  showInChipBar?: boolean;
  /** SVG target coordinates (0..1200, 0..660) where the desk lamp aims its light cone */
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
  /** Lat/lng to rotate the 3D globe toward; undefined for "what's next" (pulsing, no location) */
  coords?: { lat: number; lng: number };
}

export interface NotebookEntry {
  id: string;
  dateTag: string;
  title: string;
  note: string;
  tag: string;
}

/** Helper so the live site never renders raw [BRACKET] placeholders */
export function isFilledValue(val: string | undefined): val is string {
  return Boolean(val && val.trim().length > 0 && !val.trim().startsWith("["));
}

export const PORTFOLIO = {
  meta: {
    name: "Adrian Williams",
    deskTitle: "Adrian's desk, after hours",
    terminalPrompt: "adrian@after-hours:~$",
    headshotPath: "/assets/headshot.jpg",
    // TODO(Adrian): drop your PDF at public/assets/resume.pdf and change "[RESUME_PDF]" to "/assets/resume.pdf"
    resumePdfPath: "[RESUME_PDF]",
  },

  contacts: {
    // TODO(Adrian): replace "[EMAIL]" with your public contact email (e.g. "hello@example.com")
    email: "[EMAIL]",
    // TODO(Adrian): replace "[LINKEDIN_URL]" with your LinkedIn URL (e.g. "https://www.linkedin.com/in/...")
    linkedinUrl: "[LINKEDIN_URL]",
    // TODO(Adrian): replace "[PERSONAL_IG]" with your personal Instagram handle (e.g. "@yourhandle")
    personalIg: "[PERSONAL_IG]",

    // Live public links
    tiktokHandle: "@adriandior1",
    tiktokUrl: "https://www.tiktok.com/@adriandior1",
    brandIg: "@builtafter5.studio",
    brandIgUrl: "https://instagram.com/builtafter5.studio",
    brandSiteLabel: "builtafter5studio.com",
    brandSiteUrl: "https://builtafter5studio.com",
    githubHandle: "CsAdrian18",
    githubUrl: "https://github.com/CsAdrian18",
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
      objectName: "Black BA5 hoodie",
      destinationLabel: "Built After 5",
      whisper: 'hoodie.ba5 -> Built After 5 ("Drop 01 · coming 2027")',
      targetSection: "projects",
      spotlightProjectId: "built-after-5",
      showInChipBar: true,
      beamTarget: { x: 145, y: 495, spread: 155 },
    },
    {
      id: "server",
      objectName: "ZimaBoard home server",
      destinationLabel: "Homelab",
      whisper: "zimaboard.local -> compact home server + local LLM brain (in progress)",
      targetSection: "projects",
      spotlightProjectId: "homelab",
      showInChipBar: true,
      beamTarget: { x: 318, y: 465, spread: 130 },
    },
    {
      id: "laptop",
      objectName: "Laptop",
      destinationLabel: "Projects",
      whisper: "~/projects -> 7 after-hours builds on the workbench",
      targetSection: "projects",
      showInChipBar: true,
      beamTarget: { x: 520, y: 435, spread: 175 },
    },
    {
      id: "pi",
      objectName: "Raspberry Pi (Tolu)",
      destinationLabel: "Tolu (Local AI)",
      whisper: 'tolu-pi -> "hey tolu?" custom wake word + ZimaBoard LLM brain',
      targetSection: "projects",
      spotlightProjectId: "tolu",
      showInChipBar: true,
      beamTarget: { x: 692, y: 465, spread: 120 },
    },
    {
      id: "phone",
      objectName: "Phone",
      destinationLabel: "MajorHub (iOS)",
      whisper: "MajorHub.app -> privacy-first iOS app, coming to the App Store",
      targetSection: "projects",
      spotlightProjectId: "majorhub",
      showInChipBar: true,
      beamTarget: { x: 786, y: 455, spread: 115 },
    },
    {
      id: "notebook",
      objectName: "Notebook",
      destinationLabel: "Writing / Journey",
      whisper: "field-notes.md -> late-night notes on Entra ID, local AI & building after 5",
      targetSection: "notebook",
      showInChipBar: true,
      beamTarget: { x: 896, y: 505, spread: 135 },
    },
    {
      id: "globe",
      objectName: "Globe",
      destinationLabel: "Person of the world",
      whisper: "globe -> 5 countries lived · 30+ visited -> interactive 3D route",
      targetSection: "journey",
      showInChipBar: true,
      beamTarget: { x: 965, y: 375, spread: 135 },
    },
    {
      id: "mug",
      objectName: "Sticky note & mug",
      destinationLabel: "Contact",
      whisper: "note: want to build something together? say hi ->",
      targetSection: "contact",
      showInChipBar: true,
      beamTarget: { x: 1055, y: 490, spread: 130 },
    },
    {
      id: "camera",
      objectName: "Action cam on mini tripod",
      destinationLabel: "TikTok @adriandior1",
      whisper: "action-cam.rec -> filming after-hours tech content (@adriandior1) ↗",
      externalHref: "https://www.tiktok.com/@adriandior1",
      showInChipBar: false,
      beamTarget: { x: 1142, y: 468, spread: 110 },
    },
  ] as DeskObjectItem[],

  intro: {
    kicker: "01 · hello from the night shift",
    photoCaption: "Adrian Williams — after hours",
  },

  projects: [
    {
      id: "majorhub",
      title: "MajorHub",
      artifactStyle: "polaroid",
      illustrationKey: "majorhub",
      oneLiner:
        "Privacy-first iOS app that helps students pick a major and a university — with a majors & schools database, quiz, side-by-side compare, and holistic MajorHub Score.",
      detail:
        "No accounts required; built so students can explore options without handing over personal data.",
      stack: ["Expo", "React Native", "TypeScript", "iOS"],
      status: "coming to the App Store",
      statusTone: "amber",
      restingRotate: -2.1,
      tapeLabel: "01 · iOS APP",
    },
    {
      id: "tolu",
      title: "Tolu / Pocket AI",
      artifactStyle: "sticker",
      illustrationKey: "tolu",
      oneLiner:
        'Local voice assistant running on a Raspberry Pi with a custom wake word, using my ZimaBoard home server as its local LLM "brain".',
      detail:
        "Voice-in to voice-out on my own hardware so conversations stay inside the room.",
      stack: ["Raspberry Pi", "Python", "Custom Wake Word", "Local LLM"],
      status: "in progress",
      statusTone: "terracotta",
      restingRotate: 1.7,
      tapeLabel: "02 · HARDWARE + AI",
    },
    {
      id: "sentinel-id",
      title: "Sentinel ID",
      artifactStyle: "notebook",
      illustrationKey: "sentinel",
      oneLiner:
        "AI-assisted Microsoft Entra ID identity-security audit tool that inspects tenant posture through Microsoft Graph.",
      detail:
        "Read-only · tested on a personal dev tenant — built after hours to explore identity posture checks and approval-gated remediation concepts.",
      stack: ["Python", "Microsoft Graph", "Streamlit", "Entra ID"],
      status: "in progress · read-only · personal dev tenant",
      statusTone: "terracotta",
      linkLabel: "GitHub (sentinel-id) ↗",
      linkHref: "https://github.com/CsAdrian18/sentinel-id",
      restingRotate: -1.4,
      tapeLabel: "03 · IDENTITY SECURITY",
    },
    {
      id: "homelab",
      title: "Homelab",
      artifactStyle: "polaroid",
      illustrationKey: "homelab",
      oneLiner:
        "ZimaBoard home server + Raspberry Pi setup for local AI inference, experiments, and self-hosting.",
      detail:
        "Wiring up local models and self-hosted services on compact, low-power hardware at my desk.",
      stack: ["ZimaBoard", "Raspberry Pi", "Linux", "Local LLM", "Self-Hosting"],
      status: "in progress",
      statusTone: "terracotta",
      restingRotate: 2.0,
      tapeLabel: "04 · HOMELAB",
    },
    {
      id: "built-after-5",
      title: "Built After 5",
      artifactStyle: "sticker",
      illustrationKey: "builtafter5",
      oneLiner:
        "Founder of a clothing brand and community for people building their own projects, brands, and ideas after the 9-to-5.",
      detail:
        "Heavyweight pieces and late-night studio ethos (@builtafter5.studio).",
      stack: ["Brand Direction", "Apparel", "Community", "@builtafter5.studio"],
      status: "Drop 01 · coming 2027",
      statusTone: "amber",
      linkLabel: "builtafter5studio.com ↗",
      linkHref: "https://builtafter5studio.com",
      restingRotate: -1.8,
      tapeLabel: "05 · BRAND & COMMUNITY",
    },
    {
      id: "family-consultancy",
      title: "Study-Abroad Consultancy Site",
      artifactStyle: "polaroid",
      illustrationKey: "consultancy",
      oneLiner:
        "Rebuilding the family business website for a study-abroad consultancy, deployed on Cloudflare.",
      detail:
        "Clean static architecture with Cloudflare Pages Functions for prospective international students.",
      stack: ["HTML", "CSS", "JavaScript", "Cloudflare Pages"],
      status: "in progress",
      statusTone: "terracotta",
      restingRotate: 1.5,
      tapeLabel: "06 · WEB REBUILD",
    },
    {
      id: "jobradar",
      title: "JobRadar",
      artifactStyle: "notebook",
      illustrationKey: "jobradar",
      oneLiner:
        "Personal tool that scores and ranks fresh IT & security job postings directly against my resumes.",
      detail:
        "Cuts through noisy job boards by comparing posting requirements against actual hands-on skills.",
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
      title: "Technical Support Analyst",
      employer: "local government, FL",
      period: "Sep 2025 – present",
      summary:
        "Keeping identities, endpoints, and day-to-day access reliable and secure across a public-sector environment — while owning vendor network account provisioning end to end.",
      highlights: [
        "Identity & access administration across Microsoft Entra ID, Active Directory, Intune, Conditional Access, and MFA.",
        "Owns vendor network account provisioning end to end — creating accounts across Entra ID / AD / M365 and vendor remote-access setup.",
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
          "HTML / CSS / JavaScript",
          "Next.js",
          "ZimaBoard & Raspberry Pi",
          "Cloudflare Pages",
        ],
      },
    ],
  },

  journey: {
    heading: "Person of the World",
    subheading:
      "Growing up across five countries — and visiting 30+ along the way — teaches you early how to adapt, notice small details, and feel at home in unfamiliar systems.",
    stops: [
      {
        id: "panama",
        place: "Panama",
        era: "Stop 01 · Lived",
        tag: "Central America",
        note: "humid evenings, canal horizons, and first memories of living between languages and cultures.",
        coords: { lat: 8.9824, lng: -79.5199 },
      },
      {
        id: "germany",
        place: "Germany",
        era: "Stop 02 · Lived",
        tag: "Central Europe",
        note: "winter trains, structured streets, and picking up an appreciation for things built to last.",
        coords: { lat: 50.1109, lng: 8.6821 },
      },
      {
        id: "nigeria",
        place: "Nigeria",
        era: "Stop 03 · Lived",
        tag: "West Africa",
        note: "loud creative energy, warmth, community, and resourcefulness everywhere you look.",
        coords: { lat: 9.0765, lng: 7.3986 },
      },
      {
        id: "saudi",
        place: "Saudi Arabia",
        era: "Stop 04 · Lived",
        tag: "Middle East",
        note: "desert night skies, compound friendships with kids from everywhere, and late-night curiosity.",
        coords: { lat: 24.7136, lng: 46.6753 },
      },
      {
        id: "spain",
        place: "Spain",
        era: "Stop 05 · Lived",
        tag: "Southern Europe",
        note: "late dinners, walkable plazas, and learning that good design has rhythm and personality.",
        coords: { lat: 40.4168, lng: -3.7038 },
      },
      {
        id: "fsu",
        place: "FSU (Tallahassee)",
        era: "Stop 06 · University",
        tag: "Florida State University",
        note: "B.S. in Cyber Criminology (Computer Science track) + a minor in Computational Science Entrepreneurship.",
        coords: { lat: 30.4383, lng: -84.2807 },
      },
      {
        id: "fl",
        place: "FL today",
        era: "Stop 07 · Today",
        tag: "Day Job + After 5",
        note: "Technical Support Analyst in local government, FL by day; building iOS apps, local AI hardware, and Built After 5 at night.",
        coords: { lat: 28.2, lng: -82.4 },
      },
      {
        id: "next",
        place: "what's next",
        era: "Stop 08 · Horizon",
        tag: "Pulsing · Open Horizon",
        note: "shipping MajorHub to the App Store, sharpening identity-security engineering, and preparing Built After 5 Drop 01 for 2027.",
      },
    ] as JourneyStop[],
  },

  notebook: {
    heading: "Spiral Notebook — Field Notes",
    subheading:
      "Scraps from the desk: things i'm picking up while wiring up hardware, learning Entra ID security, and shipping after 5.",
    entries: [
      {
        id: "note-01",
        dateTag: "entry 01 · personal dev tenant",
        title: "Security tools should help admins think, not auto-click",
        note: "Why Sentinel ID is read-only and tested strictly on a personal Microsoft 365 dev tenant: seeing why a Conditional Access policy or stale account matters beats blind automation every time.",
        tag: "read-only · dev tenant",
      },
      {
        id: "note-02",
        dateTag: "entry 02 · local ai",
        title: "Giving a Raspberry Pi a ZimaBoard brain",
        note: "Keeping wake-word detection on the Pi and offloading LLM reasoning over the LAN to the ZimaBoard keeps Tolu compact on the desk without sending voice audio to the cloud.",
        tag: "tolu / homelab",
      },
      {
        id: "note-03",
        dateTag: "entry 03 · est. 2027",
        title: "Why i'm building Built After 5",
        note: "Most builders i respect have a day job, classes, or responsibilities — and still carve out two quiet hours at 11pm to make something real.",
        tag: "builtafter5studio.com",
      },
    ] as NotebookEntry[],
  },
};
