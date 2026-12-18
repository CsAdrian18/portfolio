import React from "react";

interface IconProps {
  className?: string;
}

/** Tiny hand-drawn globe for inline intro ("third-culture kid") */
export function InlineGlobeDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="14"
        cy="14"
        r="9.5"
        fill="#1B2A44"
        stroke="#F5B857"
        strokeWidth="1.7"
      />
      <path
        d="M8.5 11.5C10.5 10.2 12 11.8 13.2 13.5C14.4 15.2 12.2 18 10 17.5"
        stroke="#7FB088"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M16.5 9.5C18.2 10.2 19.8 12.2 18.8 14.8C17.8 17.2 16.5 18.2 15.8 19.5"
        stroke="#7FB088"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M5 14H23"
        stroke="#F6EFE2"
        strokeOpacity="0.45"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Tiny hand-drawn keycard / shield badge for inline intro ("identities and access secure") */
export function InlineKeycardDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="4.5"
        y="7.5"
        width="19"
        height="14"
        rx="2.5"
        fill="#1E2942"
        stroke="#F5B857"
        strokeWidth="1.7"
      />
      <path
        d="M11 7.5V5.5C11 4.6 11.7 4 12.5 4H15.5C16.3 4 17 4.6 17 5.5V7.5"
        stroke="#C8BEA8"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="9.8" cy="14.5" r="2.2" fill="#F5B857" />
      <path
        d="M14.5 13H20M14.5 16.2H18.2"
        stroke="#F6EFE2"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Tiny hand-drawn iPhone for inline intro ("an iOS app") */
export function InlinePhoneDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="8"
        y="3.5"
        width="12"
        height="21"
        rx="3"
        fill="#1B2438"
        stroke="#F6EFE2"
        strokeWidth="1.7"
      />
      <line
        x1="12.2"
        y1="6.2"
        x2="15.8"
        y2="6.2"
        stroke="#C8BEA8"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <rect x="10.2" y="9" width="7.6" height="5" rx="1" fill="#F5B857" />
      <line
        x1="10.5"
        y1="17"
        x2="17.5"
        y2="17"
        stroke="#7FB088"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Tiny hand-drawn Raspberry Pi with glowing eyes for inline intro ("a local AI assistant") */
export function InlinePiDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="4"
        y="6.5"
        width="20"
        height="15"
        rx="3"
        fill="#22352B"
        stroke="#7FB088"
        strokeWidth="1.7"
      />
      <rect
        x="7"
        y="9.5"
        width="14"
        height="9"
        rx="1.8"
        fill="#111622"
        stroke="#F5B857"
        strokeWidth="1.2"
      />
      <circle cx="11.2" cy="13.5" r="1.2" fill="#FFD485" />
      <circle cx="16.8" cy="13.5" r="1.2" fill="#FFD485" />
      <path
        d="M12.3 15.6C13.2 16.5 14.8 16.5 15.7 15.6"
        stroke="#FFD485"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Tiny hand-drawn mini server tower for inline intro ("a homelab") */
export function InlineServerDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="6.5"
        y="4.5"
        width="15"
        height="19"
        rx="2.2"
        fill="#1C2333"
        stroke="#C8BEA8"
        strokeWidth="1.7"
      />
      <line
        x1="9.5"
        y1="9"
        x2="18.5"
        y2="9"
        stroke="#F6EFE2"
        strokeOpacity="0.6"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <line
        x1="9.5"
        y1="13"
        x2="18.5"
        y2="13"
        stroke="#F6EFE2"
        strokeOpacity="0.6"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="10.5" cy="18.5" r="1.4" fill="#7FB088" />
      <circle cx="14.5" cy="18.5" r="1.4" fill="#F5B857" />
    </svg>
  );
}

/** Tiny hand-drawn hoodie for inline intro ("a clothing brand") */
export function InlineHoodieDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M9.5 7.5L5 11.5L7.2 14.8L9.5 13V22.5H18.5V13L20.8 14.8L23 11.5L18.5 7.5C17.2 5.6 15.8 5 14 5C12.2 5 10.8 5.6 9.5 7.5Z"
        fill="#2A2328"
        stroke="#D96B43"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 8.5V12.5M15.5 8.5V12.5"
        stroke="#F6EFE2"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Custom original mini-illustrations rendered inside each Project polaroid / sticker window */
export function ProjectArtwork({
  kind,
}: {
  kind:
    | "majorhub"
    | "tolu"
    | "sentinel"
    | "homelab"
    | "builtafter5"
    | "consultancy"
    | "jobradar";
}) {
  switch (kind) {
    case "majorhub":
      return (
        <svg
          viewBox="0 0 260 140"
          fill="none"
          role="img"
          aria-label="Illustrated preview of MajorHub iOS college & major comparison cards"
          className="w-full h-full"
        >
          <rect width="260" height="140" rx="6" fill="#172033" />
          {/* Warm desk circle glow */}
          <circle cx="130" cy="70" r="56" fill="#F5B857" opacity="0.12" />
          {/* Hand-drawn iPhone frame */}
          <rect
            x="88"
            y="14"
            width="84"
            height="112"
            rx="12"
            fill="#0E131F"
            stroke="#F6EFE2"
            strokeWidth="2.2"
          />
          <line
            x1="120"
            y1="22"
            x2="140"
            y2="22"
            stroke="#C8BEA8"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Compare cards inside phone */}
          <rect x="97" y="32" width="66" height="28" rx="4" fill="#23314D" />
          <circle cx="111" cy="46" r="8" stroke="#F5B857" strokeWidth="2.4" />
          <text
            x="111"
            y="49"
            textAnchor="middle"
            fill="#FFD485"
            fontSize="8"
            fontFamily="monospace"
          >
            92
          </text>
          <rect x="125" y="40" width="30" height="4" rx="2" fill="#F6EFE2" />
          <rect x="125" y="48" width="22" height="3" rx="1.5" fill="#7FB088" />
          {/* Second compare card */}
          <rect x="97" y="66" width="66" height="26" rx="4" fill="#1D2840" />
          <rect x="104" y="73" width="24" height="4" rx="2" fill="#F5B857" />
          <rect x="104" y="81" width="44" height="3" rx="1.5" fill="#C8BEA8" />
          {/* No-account privacy lock badge */}
          <rect
            x="102"
            y="99"
            width="56"
            height="15"
            rx="7.5"
            fill="#22352B"
            stroke="#7FB088"
            strokeWidth="1.2"
          />
          <text
            x="130"
            y="109"
            textAnchor="middle"
            fill="#F6EFE2"
            fontSize="7"
            fontFamily="monospace"
          >
            NO LOGIN
          </text>
          {/* Floating campus pennant doodles */}
          <path
            d="M36 45L66 53L36 61V45Z"
            fill="#D96B43"
            stroke="#F6EFE2"
            strokeWidth="1.4"
          />
          <line
            x1="36"
            y1="43"
            x2="36"
            y2="76"
            stroke="#F6EFE2"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M196 76L224 83L196 90V76Z"
            fill="#F5B857"
            stroke="#F6EFE2"
            strokeWidth="1.4"
          />
          <line
            x1="196"
            y1="74"
            x2="196"
            y2="104"
            stroke="#F6EFE2"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case "tolu":
      return (
        <svg
          viewBox="0 0 260 130"
          fill="none"
          role="img"
          aria-label="Illustrated Raspberry Pi with glowing smiling face talking to local server"
          className="w-full h-full"
        >
          <rect width="260" height="130" rx="8" fill="#131F1C" />
          {/* PCB board */}
          <rect
            x="58"
            y="24"
            width="144"
            height="84"
            rx="10"
            fill="#1E352B"
            stroke="#7FB088"
            strokeWidth="2.2"
          />
          {/* GPIO gold pins */}
          {[74, 84, 94, 104, 114, 124, 134, 144].map((px) => (
            <rect
              key={px}
              x={px}
              y="30"
              width="4"
              height="7"
              rx="1"
              fill="#F5B857"
            />
          ))}
          {/* Glowing OLED face screen */}
          <rect
            x="84"
            y="45"
            width="92"
            height="50"
            rx="7"
            fill="#0D121C"
            stroke="#F5B857"
            strokeWidth="2"
          />
          {/* Happy glowing eyes & smile */}
          <path
            d="M106 67C108 62 114 62 116 67"
            stroke="#FFD485"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M144 67C146 62 152 62 154 67"
            stroke="#FFD485"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M121 77C126 83 134 83 139 77"
            stroke="#FFD485"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Voice wave arcs */}
          <path
            d="M36 56C30 63 30 71 36 78"
            stroke="#F5B857"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M27 49C18 60 18 74 27 85"
            stroke="#F5B857"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M224 56C230 63 230 71 224 78"
            stroke="#7FB088"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );

    case "sentinel":
      return (
        <svg
          viewBox="0 0 260 110"
          fill="none"
          role="img"
          aria-label="Hand-drawn diagram of Microsoft Graph identity nodes and audit shield"
          className="w-full h-full"
        >
          <rect
             width="260"
            height="110"
            rx="6"
            fill="#171E2E"
            stroke="#2A3550"
            strokeWidth="1.5"
          />
          {/* Graph nodes */}
          <line x1="72" y1="36" x2="130" y2="55" stroke="#C8BEA8" strokeWidth="1.6" strokeDasharray="3 3" />
          <line x1="72" y1="76" x2="130" y2="55" stroke="#C8BEA8" strokeWidth="1.6" strokeDasharray="3 3" />
          <line x1="130" y1="55" x2="192" y2="55" stroke="#F5B857" strokeWidth="2" />
          <circle cx="66" cy="36" r="13" fill="#232E47" stroke="#F6EFE2" strokeWidth="1.6" />
          <circle cx="66" cy="76" r="13" fill="#232E47" stroke="#F6EFE2" strokeWidth="1.6" />
          {/* Center shield */}
          <path
            d="M130 31L150 39V56C150 69 141 78 130 83C119 78 110 69 110 56V39L130 31Z"
            fill="#28201D"
            stroke="#F5B857"
            strokeWidth="2.2"
          />
          <path
            d="M123 56L128 61L138 50"
            stroke="#7FB088"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Report card */}
          <rect x="184" y="37" width="44" height="36" rx="4" fill="#22352B" stroke="#7FB088" strokeWidth="1.6" />
          <line x1="192" y1="48" x2="218" y2="48" stroke="#F6EFE2" strokeWidth="2" strokeLinecap="round" />
          <line x1="192" y1="57" x2="212" y2="57" stroke="#F5B857" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case "homelab":
      return (
        <svg
          viewBox="0 0 260 140"
          fill="none"
          role="img"
          aria-label="Illustrated home server mini-tower beside a Raspberry Pi node"
          className="w-full h-full"
        >
          <rect width="260" height="140" rx="6" fill="#141B29" />
          {/* Home server box */}
          <rect
            x="56"
            y="24"
            width="78"
            height="94"
            rx="7"
            fill="#1F283B"
            stroke="#F6EFE2"
            strokeWidth="2"
          />
          <rect x="68" y="38" width="54" height="11" rx="2" fill="#121723" />
          <rect x="68" y="55" width="54" height="11" rx="2" fill="#121723" />
          <rect x="68" y="72" width="54" height="11" rx="2" fill="#121723" />
          <circle cx="75" cy="99" r="3.5" fill="#7FB088" />
          <circle cx="88" cy="99" r="3.5" fill="#F5B857" />
          {/* LAN patch cable connecting server to Pi */}
          <path
            d="M134 88C152 88 150 72 168 72"
            stroke="#F5B857"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Companion Raspberry Pi node */}
          <rect
            x="168"
            y="54"
            width="48"
            height="38"
            rx="5"
            fill="#21372C"
            stroke="#7FB088"
            strokeWidth="1.8"
          />
          <circle cx="182" cy="73" r="2.5" fill="#FFD485" />
          <circle cx="196" cy="73" r="2.5" fill="#FFD485" />
          {/* Desk shelf line */}
          <line x1="34" y1="118" x2="226" y2="118" stroke="#3E2D24" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case "builtafter5":
      return (
        <svg
          viewBox="0 0 260 130"
          fill="none"
          role="img"
          aria-label="Illustrated heavyweight hoodie and woven studio label for Built After 5"
          className="w-full h-full"
        >
          <rect width="260" height="130" rx="8" fill="#1C181C" />
          {/* Woven garment tag aesthetic */}
          <rect
            x="16"
            y="16"
            width="228"
            height="98"
            rx="5"
            fill="none"
            stroke="#F5B857"
            strokeOpacity="0.45"
            strokeWidth="1.4"
            strokeDasharray="5 4"
          />
          {/* Illustrated Hoodie */}
          <path
            d="M84 36L58 56L70 72L83 62V100H133V62L146 72L158 56L132 36C124 27 116 24 108 24C100 24 92 27 84 36Z"
            fill="#2B2429"
            stroke="#F6EFE2"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <text
            x="108"
            y="71"
            textAnchor="middle"
            fill="#F5B857"
            fontSize="13"
            fontWeight="bold"
            fontFamily="Georgia, serif"
          >
            BA5
          </text>
          {/* Clock badge reading 5:01 PM */}
          <circle cx="194" cy="65" r="23" fill="#141824" stroke="#D96B43" strokeWidth="2" />
          <line x1="194" y1="65" x2="194" y2="50" stroke="#F6EFE2" strokeWidth="2" strokeLinecap="round" />
          <line x1="194" y1="65" x2="204" y2="74" stroke="#F5B857" strokeWidth="2.2" strokeLinecap="round" />
          <text
            x="194"
            y="99"
            textAnchor="middle"
            fill="#C8BEA8"
            fontSize="8"
            fontFamily="monospace"
          >
            17:01+
          </text>
        </svg>
      );

    case "consultancy":
      return (
        <svg
          viewBox="0 0 260 140"
          fill="none"
          role="img"
          aria-label="Illustrated browser window and international flight path on Cloudflare edge"
          className="w-full h-full"
        >
          <rect width="260" height="140" rx="6" fill="#162133" />
          {/* Browser frame */}
          <rect
            x="38"
            y="22"
            width="184"
            height="96"
            rx="7"
            fill="#0F1523"
            stroke="#F6EFE2"
            strokeWidth="1.8"
          />
          <line x1="38" y1="38" x2="222" y2="38" stroke="#2A3550" strokeWidth="1.5" />
          <circle cx="50" cy="30" r="2.5" fill="#D96B43" />
          <circle cx="59" cy="30" r="2.5" fill="#F5B857" />
          <circle cx="68" cy="30" r="2.5" fill="#7FB088" />
          {/* Editorial layout blocks + flight arc */}
          <rect x="52" y="50" width="76" height="9" rx="2" fill="#F6EFE2" />
          <rect x="52" y="65" width="60" height="5" rx="2" fill="#C8BEA8" />
          <rect x="52" y="76" width="52" height="16" rx="3" fill="#D96B43" />
          <path
            d="M142 92C154 62 182 54 204 60"
            stroke="#F5B857"
            strokeWidth="2"
            strokeDasharray="4 3"
            strokeLinecap="round"
          />
          <circle cx="204" cy="60" r="4.5" fill="#7FB088" />
        </svg>
      );

    case "jobradar":
      return (
        <svg
          viewBox="0 0 260 110"
          fill="none"
          role="img"
          aria-label="Hand-drawn radar sweep matching IT job postings to resume skills"
          className="w-full h-full"
        >
          <rect
            width="260"
            height="110"
            rx="6"
            fill="#151D2C"
            stroke="#2A3550"
            strokeWidth="1.5"
          />
          {/* Radar circles */}
          <circle cx="84" cy="55" r="34" stroke="#7FB088" strokeOpacity="0.4" strokeWidth="1.5" />
          <circle cx="84" cy="55" r="20" stroke="#7FB088" strokeOpacity="0.65" strokeWidth="1.5" />
          <path d="M84 55L109 34" stroke="#F5B857" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="101" cy="41" r="3.5" fill="#FFD485" />
          <circle cx="73" cy="66" r="2.8" fill="#7FB088" />
          {/* Ranked cards */}
          <rect x="140" y="28" width="92" height="22" rx="4" fill="#212D45" stroke="#F5B857" strokeWidth="1.4" />
          <rect x="148" y="36" width="48" height="5" rx="2" fill="#F6EFE2" />
          <rect x="206" y="34" width="18" height="9" rx="2" fill="#7FB088" />
          <rect x="140" y="58" width="92" height="22" rx="4" fill="#1B2438" />
          <rect x="148" y="66" width="40" height="5" rx="2" fill="#C8BEA8" />
        </svg>
      );
  }
}
