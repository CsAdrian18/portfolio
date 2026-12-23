export type DeskObjectId =
  | "hoodie"
  | "coffee"
  | "homelab"
  | "frames"
  | "badge"
  | "monitor"
  | "phone"
  | "notebook"
  | "globe"
  | "mug"
  | "camera";

export interface DeskDoorItem {
  id: DeskObjectId;
  hash: string;
  label: string;
  objectName: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  shortTitle: string;
  oneLiner: string;
  detail: string;
  stack: string[];
  status: string;
  linkLabel?: string;
  linkHref?: string;
}

export interface JourneyStop {
  id: string;
  place: string;
  statusLabel: string;
  note: string;
  coords: { lat: number; lng: number };
}

export interface NotebookEntry {
  id: string;
  title: string;
  note: string;
  tag: string;
}

export interface MajorHubScreen {
  src: string;
  caption: string;
}

/** Helper so the live site never renders raw [BRACKET] placeholders */
export function isFilledValue(val: string | undefined): val is string {
  return Boolean(val && val.trim().length > 0 && !val.trim().startsWith("["));
}

export const PORTFOLIO = {
  meta: {
    name: "Adrian Williams",
    roleLine: "IT Systems & Microsoft 365 Engineer · Local Government",
    resumePdfPath: "/resume/Adrian_Williams_Resume.pdf",
  },

  contacts: {
    // TODO(Adrian): replace "[EMAIL]" with your public contact email
    email: "[EMAIL]",
    // TODO(Adrian): replace "[LINKEDIN_URL]" with your LinkedIn URL
    linkedinUrl: "[LINKEDIN_URL]",
    // TODO(Adrian): replace "[PERSONAL_IG]" with your personal Instagram handle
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

  /** Ordered strictly left -> right across the painted desk for natural keyboard Tab order */
  doors: [
    {
      id: "hoodie",
      hash: "ba5",
      label: "Built After 5",
      objectName: "Black BA5 hoodie on chair",
    },
    {
      id: "frames",
      hash: "credentials",
      label: "Education & cert",
      objectName: "Diploma & certificate wall frames",
    },
    {
      id: "coffee",
      hash: "about",
      label: "About me",
      objectName: "Pour-over coffee setup",
    },
    {
      id: "homelab",
      hash: "homelab",
      label: "Homelab & Tolu",
      objectName: "ZimaBoard server & Raspberry Pi",
    },
    {
      id: "badge",
      hash: "experience",
      label: "9-to-5 / Experience",
      objectName: "Badge on monitor arm",
    },
    {
      id: "monitor",
      hash: "projects",
      label: "Projects",
      objectName: "34-inch ultrawide monitor",
    },
    {
      id: "phone",
      hash: "majorhub",
      label: "MajorHub",
      objectName: "Phone on stand",
    },
    {
      id: "notebook",
      hash: "notes",
      label: "Writing / notes",
      objectName: "Open spiral notebook",
    },
    {
      id: "globe",
      hash: "travel",
      label: "Travel",
      objectName: "Desk globe",
    },
    {
      id: "mug",
      hash: "contact",
      label: "Contact",
      objectName: "Mug & sticky note",
    },
    {
      id: "camera",
      hash: "content",
      label: "Content",
      objectName: "Action camera on mini tripod",
    },
  ] as DeskDoorItem[],

  about: {
    heading: "About me",
    paragraphs: [
      "I'm Adrian — a third-culture kid who grew up across Panama, Germany, Nigeria, Saudi Arabia, and Spain before moving to the U.S. for university.",
      "From 9 to 5, I work as a Technical Support Analyst in local government, administering Microsoft 365, Entra ID, Active Directory, Conditional Access, MFA, and end-to-end vendor account provisioning across a 4,000+ user environment.",
      "After 5, I pour a cup of coffee, turn the desk lamp on, and build apps, self-hosted local AI hardware, identity tools, and Built After 5.",
    ],
  },

  homelabSpec: {
    heading: "Homelab & Tolu",
    status: "active on desk",
    whatRunsWhere: [
      {
        node: "ZimaBoard x86 Server (ZimaOS + SSD)",
        role: "Runs self-hosted local LLM services (Ollama and Open WebUI) over the LAN with SSD storage so inference and voice stay offline.",
      },
      {
        node: "Raspberry Pi Cyberdeck (Tolu)",
        role: "Custom desk mic + speaker node driving the mini screen face — currently using the 'hey jarvis' placeholder wake word while custom 'hey tolu' model training wraps up.",
      },
    ],
    hardware: [
      "ZimaBoard + ZimaOS + SSD storage",
      "Ollama & Open WebUI (local LLMs)",
      "Custom Raspberry Pi cyberdeck",
    ],
    toluLines: [
      "still learning 'hey tolu' — try 'hey jarvis' for now.",
      "ZimaBoard brain online over the local network. zero cloud audio.",
      "still wiring up new local skills after 5.",
    ],
  },

  majorhubScreens: [
    {
      src: "/majorhub/01-home.webp",
      caption: "Home — federal college & major outcomes search",
    },
    {
      src: "/majorhub/02-score.webp",
      caption: "MajorHub Score — transparent pay, job growth & affordability weights",
    },
    {
      src: "/majorhub/03-compare.webp",
      caption: "Side-by-side major comparison",
    },
    {
      src: "/majorhub/04-quiz.webp",
      caption: "On-device Major-Fit Quiz (no account required)",
    },
  ] as MajorHubScreen[],

  projects: [
    {
      id: "majorhub",
      title: "MajorHub",
      shortTitle: "MajorHub",
      oneLiner:
        "Privacy-first cross-platform iOS app that ingests U.S. Department of Education and BLS datasets to compare college majors and institutions.",
      detail:
        "Majors & schools catalog, 7-question fit quiz, side-by-side compare, and transparent MajorHub Score — stored on device with no account required.",
      stack: ["React Native", "Expo", "TypeScript", "iOS"],
      status: "coming to the App Store",
      linkLabel: "View MajorHub showcase",
      linkHref: "https://github.com/CsAdrian18/majorhub-showcase",
    },
    {
      id: "sentinel-id",
      title: "Sentinel ID",
      shortTitle: "Sentinel ID",
      oneLiner:
        "Microsoft Entra ID identity-auditing tool (demo mode) using the Microsoft Graph API to detect stale accounts, missing MFA, risky sign-ins, and excess privilege.",
      detail:
        "Read-only and tested on a personal dev tenant — built after hours with planned human-in-the-loop approval gates for remediation.",
      stack: ["Python", "Microsoft Graph API", "Streamlit", "Entra ID"],
      status: "demo mode · personal dev tenant",
      linkLabel: "View Sentinel ID on GitHub",
      linkHref: "https://github.com/CsAdrian18/sentinel-id",
    },
    {
      id: "tolu",
      title: "Tolu",
      shortTitle: "Tolu",
      oneLiner:
        "Local offline voice assistant on a Raspberry Pi using my ZimaBoard server as its local LLM brain (custom 'hey tolu' wake word in training).",
      detail:
        "Currently uses 'hey jarvis' as a placeholder wake word while the custom 'hey tolu' model trains — voice-in to voice-out on my own desk hardware so conversations stay inside the room.",
      stack: ["Python", "Raspberry Pi", "openWakeWord", "Local LLM"],
      status: "in progress",
      linkLabel: "View Tolu on GitHub",
      linkHref: "https://github.com/CsAdrian18/tolu",
    },
    {
      id: "homelab",
      title: "Homelab",
      shortTitle: "Homelab",
      oneLiner:
        "Self-hosted local LLM services (Ollama and Open WebUI) on a ZimaBoard with SSD storage, alongside a custom Raspberry Pi cyberdeck.",
      detail:
        "Hands-on Linux CLI, ZimaOS systems administration, and local LAN networking infrastructure running quietly on my desk.",
      stack: ["Linux CLI", "ZimaOS", "ZimaBoard", "Raspberry Pi"],
      status: "active on desk",
    },
    {
      id: "jobradar",
      title: "JobRadar",
      shortTitle: "JobRadar",
      oneLiner:
        "Personal tool that scores and ranks fresh IT and security job postings directly against my resumes.",
      detail:
        "Filters noisy job boards down to postings that match actual hands-on identity and systems experience.",
      stack: ["Python", "Resume Matching", "Automation"],
      status: "in progress",
    },
    {
      id: "willtech",
      title: "Willtech site",
      shortTitle: "Willtech site",
      oneLiner:
        "Website rebuild for the family study-in-Germany consultancy, deployed on Cloudflare Pages.",
      detail:
        "Clean static frontend and Pages Functions tailored for prospective international students.",
      stack: ["HTML", "CSS", "JavaScript", "Cloudflare Pages"],
      status: "in progress",
    },
    {
      id: "built-after-5",
      title: "Built After 5",
      shortTitle: "BA5",
      oneLiner:
        "Clothing brand and community for people building projects, brands, and ideas after their 9-to-5.",
      detail:
        "Heavyweight pieces and late-night studio culture (@builtafter5.studio).",
      stack: ["Brand", "Apparel", "Community"],
      status: "Drop 01 — coming 2027",
      linkLabel: "Visit builtafter5studio.com",
      linkHref: "https://builtafter5studio.com",
    },
  ] as ProjectItem[],

  work: {
    heading: "9-to-5 Experience",
    role: {
      title: "Technical Support Analyst (Microsoft 365 & Systems Focus)",
      employer: "Local government",
      period: "Sep 2025 – present",
      summary:
        "Microsoft 365, identity, access, and endpoint administration across a 4,000+ user public-sector environment, with end-to-end ownership of vendor account provisioning.",
      highlights: [
        "Administers Microsoft 365 for a 4,000+ user environment: licensing, Exchange Online mailboxes, shared mailboxes, distribution lists, and Teams, SharePoint, and OneDrive escalations.",
        "Owns end-to-end vendor account provisioning (20+ accounts/month) across Entra ID, Active Directory, and Microsoft 365, scoping BeyondTrust jump-group remote access.",
        "Runs PowerShell for Group Policy updates and diagnoses Conditional Access and MFA sign-in failures, print servers, enterprise apps, and NetMotion VPN / DNS escalations.",
        "Contains compromised accounts by blocking sign-ins, revoking active sessions, resetting credentials, and escalating phishing reports to the Security team.",
      ],
      tools: [
        "Microsoft 365",
        "Exchange Online",
        "Microsoft Entra ID",
        "Active Directory",
        "Conditional Access",
        "MFA",
        "Microsoft Intune",
        "PowerShell",
        "BeyondTrust",
        "SolarWinds Service Desk",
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
        date: "Jun 2026",
      },
      {
        name: "CJIS Security & Privacy Training",
        date: "Oct 2026 (valid through Oct 2027)",
      },
      {
        name: "Anthropic Claude Academy: AI Fluency, Claude 101",
        date: "Nov 2026",
      },
    ],
  },

  contentCreator: {
    heading: "Tech Content",
    handle: "@adriandior1",
    url: "https://www.tiktok.com/@adriandior1",
    blurb:
      "Short videos on tech, homelab hardware, identity security, and building projects after 5.",
  },

  builtAfter5: {
    heading: "Built After 5",
    status: "Drop 01 — coming 2027",
    blurb:
      "A clothing brand and community for people clocking out of their 9-to-5 and putting real hours into their own projects, software, and creative work.",
    siteLabel: "builtafter5studio.com",
    siteUrl: "https://builtafter5studio.com",
    igLabel: "@builtafter5.studio",
    igUrl: "https://instagram.com/builtafter5.studio",
  },

  journey: {
    heading: "Person of the world",
    subheading:
      "I grew up in five countries and have been to 30+. Click a pin.",
    stops: [
      {
        id: "panama",
        place: "Panama",
        statusLabel: "Lived",
        // TODO(Adrian): write your own line
        note: "Panama — lived here as a kid.",
        coords: { lat: 8.9824, lng: -79.5199 },
      },
      {
        id: "germany",
        place: "Germany",
        statusLabel: "Lived",
        // TODO(Adrian): write your own line
        note: "Germany — lived here.",
        coords: { lat: 50.1109, lng: 8.6821 },
      },
      {
        id: "nigeria",
        place: "Nigeria",
        statusLabel: "Lived",
        // TODO(Adrian): write your own line
        note: "Nigeria — lived here.",
        coords: { lat: 9.0765, lng: 7.3986 },
      },
      {
        id: "saudi",
        place: "Saudi Arabia",
        statusLabel: "Lived",
        // TODO(Adrian): write your own line
        note: "Saudi Arabia — lived here.",
        coords: { lat: 24.7136, lng: 46.6753 },
      },
      {
        id: "spain",
        place: "Spain",
        statusLabel: "Lived",
        // TODO(Adrian): write your own line
        note: "Spain — lived here.",
        coords: { lat: 40.4168, lng: -3.7038 },
      },
      {
        id: "florida",
        place: "FL",
        statusLabel: "Current",
        // TODO(Adrian): write your own line
        note: "FL — FSU, then IT in local government. Building after 5.",
        coords: { lat: 30.4383, lng: -84.2807 },
      },
    ] as JourneyStop[],
  },

  notebook: {
    heading: "Desk notebook",
    // TODO(Adrian): drop real photos at public/photos/polaroid-1.jpg etc. and add { src: "/photos/polaroid-1.jpg", caption: "..." } below. Hidden until added.
    polaroids: [] as { src: string; caption: string }[],
    entries: [
      {
        id: "note-01",
        title: "Security tools should help admins think, not auto-click",
        note: "Why Sentinel ID is read-only and tested on a personal Microsoft 365 dev tenant: seeing why a Conditional Access policy or stale account matters beats blind automation.",
        tag: "Identity & Entra ID",
      },
      {
        id: "note-02",
        title: "Giving a Raspberry Pi a ZimaBoard brain",
        note: "Keeping wake-word detection on the Pi and offloading LLM reasoning over the LAN to the ZimaBoard keeps Tolu small on the desk without sending mic audio to the cloud.",
        tag: "Tolu & Homelab",
      },
      {
        id: "note-03",
        title: "Why I'm building Built After 5",
        note: "Most builders I respect have a day job or classes and still carve out two quiet hours at night to make something of their own.",
        tag: "Drop 01 · 2027",
      },
    ] as NotebookEntry[],
  },
};
