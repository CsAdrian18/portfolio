export type DeskObjectId =
  | "hoodie"
  | "about_spot"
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

export interface ProjectScreenshot {
  src: string;
  alt: string;
  caption: string;
}

export interface ProjectLink {
  label: string;
  href: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  shortTitle: string;
  oneLiner: string;
  detail: string;
  whyBuilt: string;
  howItWorks: string;
  wentWrong: string;
  whatNext: string;
  stack: string[];
  status: string;
  linkLabel?: string;
  linkHref?: string;
  links: ProjectLink[];
  screenshots: ProjectScreenshot[];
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

export interface TrashFailedItem {
  id: string;
  title: string;
  project: string;
  whatHappened: string;
}

/** Helper so the live site never renders raw [BRACKET] placeholders */
export function isFilledValue(val: string | undefined): val is string {
  return Boolean(val && val.trim().length > 0 && !val.trim().startsWith("["));
}

export const PORTFOLIO = {
  meta: {
    name: "Adrian Williams",
    roleLine: "IT Systems & Microsoft 365 · Local Government",
    resumePdfPath: "/resume/Adrian_Williams_Resume.pdf",
  },

  contacts: {
    email: "csadrian30@gmail.com",
    linkedinLabel: "linkedin.com/in/adrian-williams-433b39250",
    linkedinUrl: "https://www.linkedin.com/in/adrian-williams-433b39250",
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
      id: "about_spot",
      hash: "about",
      label: "About me",
      objectName: "Left desk corner",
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
      label: "Work experience",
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
      label: "Notes",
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
      "I'm Adrian. I grew up all over. A lot of it was in the U.S., in a bunch of different cities, and the rest was in Panama, Germany, Nigeria, Saudi Arabia, Spain and a few more places it would take too long to explain.",
      "I work in IT for local government. Most days that's Microsoft 365, Entra ID and Active Directory for about 4,000 people. I set up accounts for outside vendors, figure out why someone's sign-in got blocked, and take the tickets that need a second look.",
      "The rest of what's on this site happened after work. There's an iOS app for picking a college major, a voice assistant that lives on a Raspberry Pi, a small server on my desk, and a clothing brand called Built After 5.",
      "I like knowing how things work, and the quickest way I've found is to build one and see where it breaks.",
    ],
  },

  homelabSpec: {
    heading: "Homelab & Tolu",
    status: "running on my desk",
    whatRunsWhere: [
      {
        node: "ZimaBoard x86 Server (ZimaOS + added SSD)",
        role: "Runs Ollama and Open WebUI for local model testing, plus an SMB network share used as a central model library across my machines.",
      },
      {
        node: "Raspberry Pi 4 (Tolu)",
        role: "Runs Tolu's audio pipeline, deterministic intent router, Ollama (llama3.2:1b), neural TTS, and 60 fps kiosk face locally inside 4 GB of RAM.",
      },
    ],
    hardware: [
      "ZimaBoard + ZimaOS + added SSD",
      "Ollama & Open WebUI",
      "Raspberry Pi 4 voice companion",
    ],
    toluLines: [
      "custom 'hey Tolu' wake word never triggered reliably, so try 'hey jarvis' for now.",
      "running locally on a Raspberry Pi 4. zero cloud audio.",
      "testing new local tools after work.",
    ],
  },

  /**
   * Projects in exact required site order everywhere (BA5 last):
   * 1. Sentinel ID -> 2. MajorHub -> 3. Tolu -> 4. Homelab -> 5. Willtech site -> 6. BA5
   */
  projects: [
    {
      id: "sentinel-id",
      title: "Sentinel ID",
      shortTitle: "Sentinel ID",
      oneLiner:
        "An identity security audit tool for Microsoft Entra ID that finds risky account and policy gaps in read-only mode, strips personal data before generating an executive brief, and previews fixes before anything runs.",
      detail:
        "Runs seven read-only Entra ID checks out of the box in offline Demo Mode, redacts PII with salted HMAC-SHA256 tokens, and gates remediation behind dry-run diffs and typed per-user approval.",
      whyBuilt:
        "At work in local government, much of my week is Entra ID, Active Directory, Conditional Access, and troubleshooting blocked sign-ins or vendor accounts. Small IT teams know where identity drift hides, like old vendor guests or admins without MFA, but pulling those checks across separate Microsoft Graph endpoints takes time. I started Sentinel ID to run them in one read-only pass.",
      howItWorks: [
        "Written in Python as both a CLI and a Streamlit dashboard. It runs offline in Demo Mode against a synthetic 18-user mock tenant, and authenticates through MSAL with read-only Microsoft Graph scopes in Live Mode.",
        "Seven checks exist in the code today: active users with zero MFA methods, enabled accounts inactive 90+ days, excess Global Administrators (over four) or privileged roles with weak MFA, Entra ID P2 risky users and sign-ins, dormant B2B guests in internal groups, Conditional Access gaps (Admin MFA left in Report-Only, legacy authentication unblocked, or MFA excluding more than two break-glass accounts), and disabled users still holding licenses, groups, or roles.",
        "Before an optional LLM API call builds an executive summary, a local redaction pass replaces names, UPNs, emails, IP addresses, domains, and GUIDs with salted HMAC-SHA256 tokens. Without an API key, it falls back to an offline summary.",
        "Optional fixes stay off by default and require a dry-run diff plus a typed APPROVE confirmation per user, logged to JSONL.",
      ].join("\n\n"),
      wentWrong:
        "Microsoft Graph's Identity Protection checks require an Entra ID P2 license, so tenants without P2 return HTTP 403 or 400 errors. Instead of letting a missing license abort the whole audit, the snapshot collector catches those responses, marks the Identity Protection check unavailable, and runs the other six checks normally. The redaction layer also scrubs free-text finding descriptions alongside structured fields, backed by an automated test verifying that zero raw tenant identifiers remain in the serialized prompt.",
      whatNext:
        "Planned work includes live sandbox-tenant validation, checks for expiring app registration secrets and service principals, and diffing two audit runs.",
      stack: [
        "Python",
        "Microsoft Graph API",
        "MSAL",
        "Streamlit",
        "Pydantic",
        "Pytest",
        "LLM API",
      ],
      status: "In progress · runs in Demo Mode",
      linkLabel: "GitHub (CsAdrian18/sentinel-id)",
      linkHref: "https://github.com/CsAdrian18/sentinel-id",
      links: [
        {
          label: "GitHub repository",
          href: "https://github.com/CsAdrian18/sentinel-id",
        },
      ],
      screenshots: [
        {
          src: "/projects/sentinel-id/01-overview.webp",
          alt: "Sentinel ID Streamlit dashboard in Demo Mode showing a synthetic mock tenant risk score, MFA coverage metrics, and bar charts across all seven audit checks.",
          caption:
            "Demo Mode overview scoring the built-in synthetic mock tenant across all seven read-only Entra ID checks.",
        },
        {
          src: "/projects/sentinel-id/02-findings.webp",
          alt: "Sentinel ID Detailed Audit Findings tab filtered by severity and check category, showing an expanded high-severity finding for a mock administrator without MFA.",
          caption:
            "Findings explorer breaking down affected mock accounts, security impact, and recommended Graph actions.",
        },
        {
          src: "/projects/sentinel-id/03-redaction.webp",
          alt: "Sentinel ID PII Redaction Gate panel displaying the anonymized JSON payload with salted HMAC-SHA256 tokens replacing tenant, user, and UPN values.",
          caption:
            "Anonymized payload inspector showing names, UPNs, and tenant identifiers replaced with salted HMAC-SHA256 tokens before summarization.",
        },
        {
          src: "/projects/sentinel-id/04-remediation.webp",
          alt: "Sentinel ID Approval-Gated Remediation console showing a dry-run Microsoft Graph request diff and typed APPROVE confirmation input on a mock user.",
          caption:
            "Dry-run remediation gate previewing the exact Microsoft Graph endpoint and state diff before requiring typed per-user approval.",
        },
      ],
    },
    {
      id: "majorhub",
      title: "MajorHub",
      shortTitle: "MajorHub",
      oneLiner:
        "An iOS app that lets students compare college majors and universities side by side using U.S. Department of Education and Bureau of Labor Statistics data, with no user accounts and no ads.",
      detail:
        "Built with React Native, Expo, and TypeScript. Saved shortlists, three-way comparisons, a seven-question major-fit quiz, and custom score weights stay on the device in AsyncStorage.",
      whyBuilt:
        "Picking a major or comparing in-state and transfer tuition usually means bouncing between federal spreadsheets, campus marketing pages, and paywalled rankings that never show where their numbers come from. I wanted one phone app where a student can put two or three majors or colleges next to each other and see median earnings, net price, typical debt, and whether a career usually requires grad school.",
      howItWorks:
        "Built with React Native, Expo, and TypeScript. A Node import pipeline normalizes federal releases from the U.S. Department of Education College Scorecard, NCES IPEDS, BLS Occupational Outlook Handbook, O*NET, BEA regional price parities, and Clery campus safety disclosures into a read-only Supabase Postgres catalog locked down with row-level security. Early builds had email sign-in, which I ripped out completely in a later commit. There are no accounts and no tracking. Saved shortlists, three-way comparisons, a seven-question major-fit quiz, a 2+2 community-college transfer cost calculator, and custom score weights all stay on the device in AsyncStorage through Zustand, with plain 'Not reported' labels whenever small federal cohorts are privacy-suppressed.",
      wentWrong:
        "I submitted version 1.0 to Apple in November 2026, and App Review came back asking for more information. Looking back at my 1.0 screens with fresh eyes, the visual hierarchy needed work too: high scores sat inside red badges that read like warnings, cards were cramped, and numbers needed their federal source labels right next to them instead of buried at the bottom.",
      whatNext:
        "I'm redesigning the app now on Expo SDK 58 around native iOS tabs, SF Symbols, inline source citations next to every metric, and a bundled offline database before sending it back to App Review.",
      stack: [
        "React Native",
        "Expo",
        "TypeScript",
        "Zustand",
        "Supabase",
        "Jest",
      ],
      status: "In redesign · 1.0 submitted Nov 2026",
      linkLabel: "Public overview (majorhub-showcase)",
      linkHref: "https://github.com/CsAdrian18/majorhub-showcase",
      links: [
        {
          label: "Public project overview",
          href: "https://github.com/CsAdrian18/majorhub-showcase",
        },
      ],
      screenshots: [],
    },
    {
      id: "tolu",
      title: "Tolu",
      shortTitle: "Tolu",
      oneLiner:
        "A local voice assistant with an animated face running on a Raspberry Pi 4 that handles everyday commands and short conversations without sending audio to the cloud.",
      detail:
        "Runs openWakeWord, faster-whisper, a sub-50ms deterministic intent router, Ollama (llama3.2:1b), neural TTS, and a 60 fps HTML5 Canvas kiosk face directly on a 4 GB Raspberry Pi 4.",
      whyBuilt:
        "Commercial smart speakers ship every mic trigger off to somebody else's servers and still take a couple of seconds just to set a timer. I wanted a desk companion on a Raspberry Pi 4 with an expressive face on a small screen that runs locally in my room.",
      howItWorks:
        "Everything runs on the Raspberry Pi 4 itself inside 4 GB of RAM, managed by systemd services for the Python backend and a Chromium kiosk display. An openWakeWord listener watches 16 kHz mic audio in 80 ms chunks, records speech until webrtcvad detects silence, and transcribes it locally on CPU with faster-whisper (tiny.en int8). Before touching a language model, a deterministic regex router catches 11 everyday intents in under 50 milliseconds, including timers, reminders, time and date, memory stats, notes, and local smart-light toggles. Open-ended questions go to Ollama running directly on the Pi (llama3.2:1b, with tinyllama as a low-memory fallback) and stream sentence by sentence into Kokoro-82M or Piper neural TTS while a 60 fps HTML5 Canvas face animates across six states over WebSockets.",
      wentWrong:
        "I trained a custom 'hey Tolu' wake-word ONNX model across Google Colab and Kaggle notebooks, fighting Python 3.12+, NumPy 2.x, and PyTorch 2.6 dependency breakage along the way by isolating training inside a Python 3.10 virtual environment. Even after getting a trained model out, 'hey Tolu' never triggered reliably in a real room without missed wakes or false triggers, so she still answers to a stock wake word (hey_jarvis) and spacebar push-to-talk.",
      whatNext:
        "Record real-room audio samples through the Pi's actual microphone to retrain 'hey Tolu' properly, and test routing heavier prompts to my desk server only when the 1B model on the Pi isn't enough.",
      stack: [
        "Python",
        "Raspberry Pi 4",
        "Ollama",
        "faster-whisper",
        "openWakeWord",
        "Kokoro / Piper TTS",
        "HTML5 Canvas",
      ],
      status: "Working prototype on Raspberry Pi 4",
      linkLabel: "GitHub (CsAdrian18/tolu)",
      linkHref: "https://github.com/CsAdrian18/tolu",
      links: [
        {
          label: "GitHub repository",
          href: "https://github.com/CsAdrian18/tolu",
        },
      ],
      screenshots: [
        {
          src: "/projects/tolu/01-idle.webp",
          alt: "Tolu kiosk face interface in Idle state showing a glowing rose-coral animated orb face on a dark background with the subtitle Ready when you are.",
          caption:
            "Tolu's 60 fps HTML5 Canvas kiosk face at rest in IDLE state.",
        },
        {
          src: "/projects/tolu/02-listening.webp",
          alt: "Tolu kiosk face interface in Listening state showing concentric electric-teal rings around wide attentive eyes and a live Listening transcript bar.",
          caption:
            "LISTENING state triggered while webrtcvad captures speech locally on the Pi.",
        },
        {
          src: "/projects/tolu/03-speaking.webp",
          alt: "Tolu kiosk face interface in Speaking state showing an animated waveform halo around the face and live subtitles for both the user question and Tolu's local response.",
          caption:
            "SPEAKING state syncing streaming sentence-level neural TTS audio with live subtitles over WebSockets.",
        },
      ],
    },
    {
      id: "homelab",
      title: "Homelab",
      shortTitle: "Homelab",
      oneLiner:
        "A small single-board server on my desk for running local language models, a private browser chat UI, and a shared model library on my home network.",
      detail:
        "Fanless x86 ZimaBoard running ZimaOS with an added SSD, Ollama, Open WebUI, and an SMB network share used as a model library.",
      whyBuilt:
        "After squeezing 1B models onto a Raspberry Pi and testing privacy-sensitive prompts for other projects, I wanted an always-on box on my desk where I could keep model weights in one place and test self-hosted tools without paying per token or sending data out. The ZimaBoard was sent to me by Zima, and I built this setup around it.",
      howItWorks:
        "The server is a fanless x86 ZimaBoard running ZimaOS. Because the built-in drive is tiny and fills up as soon as you pull a couple of quantized models, it runs with an added SSD to hold container data and model weights. Ollama handles local model inference with Open WebUI in front of it so I can test prompts from a browser on my local network, alongside an SMB network share that I use as a central model library across my machines.",
      wentWrong:
        "My first tests running qwen3:4b on 8 GB of RAM were very slow. Getting a 4B model to load into memory and getting usable token generation speed on a small passive board are two different things, so it taught me to size parameter counts and quantization levels to actual CPU and memory headroom instead of running the biggest model that boots.",
      whatNext:
        "Benchmark smaller models and quantizations side by side on the 8 GB ceiling so I have clear numbers on what runs comfortably on the board versus what belongs on a bigger machine.",
      stack: [
        "ZimaBoard",
        "ZimaOS",
        "Ollama",
        "Open WebUI",
        "Docker",
        "SMB",
      ],
      status: "Running on my desk",
      links: [],
      screenshots: [],
    },
    {
      id: "willtech",
      title: "Willtech site",
      shortTitle: "Willtech site",
      oneLiner:
        "A static website rebuild for my family's education consultancy, structured around a four-stage student route map to German universities and hosted on Cloudflare.",
      detail:
        "Plain HTML, CSS, and vanilla JavaScript organized around an SVG four-station route map, post-LCP hero animation, and one-file config for family updates.",
      whyBuilt:
        "My family runs an education consultancy helping international students apply to universities in Germany. Their site needed a clearer layout that walks students and parents from an initial profile review through university applications and visa preparation without burying them in dense blocks of text.",
      howItWorks:
        "I skipped client-side UI frameworks and built it with plain HTML, CSS, and vanilla JavaScript deployed as static assets on Cloudflare. The layout is organized around an SVG route illustration with four stations: Profile, Plan, Apply, and Visa and move. On load, the hero route waits for window.load and an animation frame before drawing its path so script execution never holds back Largest Contentful Paint. On desktop, a GSAP ScrollTrigger vertical spine tracks scroll progress down the four stages, degrading to a static stacked list on mobile viewports or when prefers-reduced-motion is enabled. Form URLs and photo slots live in one site-config.js file so updates don't require digging into HTML markup.",
      wentWrong:
        "My first preview commit used heavy black, red, and gold rail-timetable styling, and real family photos weren't shot yet. Leaving empty placeholder boxes made the preview look unfinished, and stock photos looked fake. I rebuilt the pages on a calmer paper palette and wired site-config.js to keep photo containers hidden in the DOM until real WebP photos are dropped in.",
      whatNext:
        "Drop in the real family photographs once they're taken, finish family copy review, and remove the noindex preview flag for public launch.",
      stack: [
        "HTML",
        "CSS",
        "JavaScript",
        "SVG",
        "GSAP ScrollTrigger",
        "Cloudflare",
      ],
      status: "In family review",
      links: [],
      screenshots: [
        {
          src: "/projects/willtech/01-hero.webp",
          alt: "Willtech Educational Consulting homepage hero showing the headline Your path to a German university beside a four-station SVG route map from Home to Germany.",
          caption:
            "Rebuilt Willtech hero pairing editorial typography with the post-LCP four-station SVG route map.",
        },
        {
          src: "/projects/willtech/02-route.webp",
          alt: "Willtech How it works section showing the vertical progress spine on the left of four numbered application and visa support stages.",
          caption:
            "Four-stage 'How it works' route spine that tracks scroll on desktop and falls back cleanly for reduced motion.",
        },
      ],
    },
    {
      id: "built-after-5",
      title: "BA5",
      shortTitle: "BA5",
      oneLiner:
        "An online storefront I designed and built from scratch with a custom static site generator, an interactive garment rack that turns on hover, and Cloudflare edge endpoints.",
      detail:
        "Custom Node.js static build, 28-frame transparent WebP garment turntables scrubbed on HTML5 Canvas in front of an SVG sunlit window backdrop, and Cloudflare Pages Functions with D1.",
      whyBuilt:
        "Built After 5 is my clothing brand. Nothing is on sale yet, and Drop 01 is planned for 2027. Rather than paying monthly for a store template while the first pieces are still in development, I engineered the storefront myself so the homepage feels like walking up to a physical studio clothing rail.",
      howItWorks: [
        "A custom Node.js build script compiles HTML templates and Markdown entries into static pages with zero client framework runtime, hosted on Cloudflare Pages. Release-alert and waitlist forms submit to Cloudflare Pages Functions backed by D1 SQLite storage, honeypot fields, and Turnstile bot checks.",
        "On the homepage, three Drop 01 pieces hang sideways from a steel pipe rail in front of an inline SVG backdrop casting blurred diagonal sunlit window panes and mullion shadows across a warm wall.",
        "Instead of loading a heavy WebGL scene, each garment uses 26 to 28 transparent WebP turntable cutouts (414 KB to 964 KB per piece). At rest, each hanger renders a single static side-angle poster for fast first paint. Hovering scrubs an overlaid canvas from sideways to front-facing at 60 fps while adjacent hangers slide apart, or swaps frames immediately when reduced motion is enabled.",
      ].join("\n\n"),
      wentWrong:
        "Early rack commits used flat front cutouts with CSS tilt physics, which looked like paper swinging on strings instead of fabric turning, so I replaced them with multi-angle WebP turntable sequences under a steel rail. Decoding over 80 high-resolution frames on load also blocked the main thread, so the client script now waits for idle time or pointer contact and decodes images asynchronously in two-frame batches.",
      whatNext:
        "Shoot real photography for the empty editorial slots currently hidden in code, and add sizing and checkout flows before the 2027 drop.",
      stack: [
        "Node.js SSG",
        "HTML5 Canvas",
        "CSS",
        "JavaScript",
        "Cloudflare Pages",
        "Cloudflare D1",
        "Turnstile",
      ],
      status: "Storefront live · Drop 01 planned for 2027",
      linkLabel: "builtafter5studio.com",
      linkHref: "https://builtafter5studio.com",
      links: [
        {
          label: "Visit builtafter5studio.com",
          href: "https://builtafter5studio.com",
        },
      ],
      screenshots: [
        {
          src: "/projects/ba5/01-rack-rest.webp",
          alt: "Built After 5 storefront homepage showing three garments hanging sideways at rest from a steel pipe rail against soft diagonal window-pane sunlight shadows on a cream wall.",
          caption:
            "Homepage garment rail at rest, using static side-angle WebP posters in front of an inline SVG window-shadow backdrop.",
        },
        {
          src: "/projects/ba5/02-rack-hover.webp",
          alt: "Built After 5 storefront homepage with the center Black Heavyweight Hoodie hovered and rotated front-facing on the canvas while the neighboring garments slide apart.",
          caption:
            "Hover state scrubbing a 28-frame transparent WebP sequence on canvas to rotate the center hoodie forward while adjacent hangers part.",
        },
        {
          src: "/projects/ba5/03-drop-grid.webp",
          alt: "Built After 5 Drop 01 collection page displaying three square swipeable garment cards labeled Coming 2027.",
          caption:
            "Static-generated Drop 01 catalog grid with swipeable 1:1 AVIF and WebP image carousels.",
        },
      ],
    },
  ] as ProjectItem[],

  work: {
    heading: "Work Experience",
    role: {
      title: "Technical Support Analyst (Microsoft 365 & Systems Focus)",
      employer: "Local government",
      period: "Sep 2025 - present",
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
      school: "B.S. in Cyber Criminology (Computer Science track)",
      degree: "Minor in Computational Science Entrepreneurship",
      minor: "University Honors",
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
      "Short videos on tech, homelab hardware, identity security, and building projects after work.",
  },

  builtAfter5: {
    heading: "Built After 5",
    status: "Drop 01, planned for 2027",
    blurb:
      "My clothing brand storefront, engineered with a custom static generator, 28-frame WebP garment turntables on HTML5 Canvas, and Cloudflare D1 endpoints. Nothing is on sale yet, and Drop 01 is planned for 2027.",
    siteLabel: "builtafter5studio.com",
    siteUrl: "https://builtafter5studio.com",
    igLabel: "@builtafter5.studio",
    igUrl: "https://instagram.com/builtafter5.studio",
  },

  journey: {
    heading: "Places I've lived",
    subheading:
      "I grew up across the U.S. and five other countries, and have visited 30+. Click a pin.",
    stops: [
      {
        id: "panama",
        place: "Panama",
        statusLabel: "Lived",
        note: "Panama. Lived here growing up.",
        coords: { lat: 8.9824, lng: -79.5199 },
      },
      {
        id: "germany",
        place: "Germany",
        statusLabel: "Lived",
        note: "Germany. Lived here growing up.",
        coords: { lat: 50.1109, lng: 8.6821 },
      },
      {
        id: "nigeria",
        place: "Nigeria",
        statusLabel: "Lived",
        note: "Nigeria. Lived here growing up.",
        coords: { lat: 9.0765, lng: 7.3986 },
      },
      {
        id: "saudi",
        place: "Saudi Arabia",
        statusLabel: "Lived",
        note: "Saudi Arabia. Lived here growing up.",
        coords: { lat: 24.7136, lng: 46.6753 },
      },
      {
        id: "spain",
        place: "Spain",
        statusLabel: "Lived",
        note: "Spain. Lived here growing up.",
        coords: { lat: 40.4168, lng: -3.7038 },
      },
      {
        id: "us",
        place: "United States",
        statusLabel: "Current",
        note: "United States. Grew up across several U.S. cities, studied Cyber Criminology, and work in IT for local government.",
        coords: { lat: 38.9, lng: -95.7 },
      },
    ] as JourneyStop[],
  },

  notebook: {
    heading: "Notes",
    polaroids: [] as { src: string; caption: string }[],
    entries: [
      {
        id: "note-01",
        title: "Read-only first on identity tools",
        note: "Sentinel ID asks only for read-only Microsoft Graph scopes by default. Seeing why a Conditional Access policy or stale admin account is risky beats giving a script write access up front.",
        tag: "Sentinel ID",
      },
      {
        id: "note-02",
        title: "Fast voice commands don't need an LLM",
        note: "On a 4 GB Raspberry Pi 4, routing timers, reminders, memory checks, and light toggles through a deterministic regex matcher finishes in under 50 ms and saves Ollama for actual questions.",
        tag: "Tolu",
      },
      {
        id: "note-03",
        title: "Hide empty photo slots instead of shipping gray boxes",
        note: "Both the Willtech rebuild and BA5 keep unshot photo containers hidden in the DOM until real WebP files exist. Typography and clean structure beat stock photos every time.",
        tag: "Web builds",
      },
    ] as NotebookEntry[],
  },

  trashItems: [
    {
      id: "wake-word",
      title: "hey_tolu_v3.onnx (custom wake word)",
      project: "Tolu",
      whatHappened:
        "I trained a custom 'hey Tolu' openWakeWord model across Colab and Kaggle after isolating training inside a Python 3.10 virtual environment to get past Python 3.12+, NumPy 2.x, and PyTorch 2.6 package breakage. In an actual room it still missed wakes or false-triggered, so Tolu answers to a stock wake word (hey_jarvis) and spacebar push-to-talk until I record a real-room dataset from the Pi mic.",
    },
    {
      id: "qwen3-4b-8gb",
      title: "qwen3-4b-zimaboard-bench.log",
      project: "Homelab",
      whatHappened:
        "In my first tests, running qwen3:4b on the ZimaBoard's 8 GB of RAM booted fine, then was very slow. Just because a model fits in RAM on paper doesn't mean a small passive x86 board has the memory bandwidth to run it comfortably.",
    },
    {
      id: "flat-css-rack",
      title: "rack-flat-cutouts-prototype.js",
      project: "BA5",
      whatHappened:
        "My first clothing-rail prototype swung flat front-facing garment cutouts with CSS tilt physics. It looked like paper cutouts hanging on strings instead of real heavyweight fabric, so I scrapped it for 26-to-28-frame transparent WebP turntable sequences drawn on canvas.",
    },
  ] as TrashFailedItem[],
};
