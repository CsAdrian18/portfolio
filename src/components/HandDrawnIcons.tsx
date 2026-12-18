import React from "react";

interface IconProps {
  className?: string;
}

/** Tiny hand-drawn globe for inline intro ("third-culture kid") */
export function InlineGlobeDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <circle cx="14" cy="14" r="9.5" fill="#17243A" stroke="#E8A951" strokeWidth="1.6" />
      <path
        d="M8.5 11.5C10.5 10.2 12 11.8 13.2 13.5C14.4 15.2 12.2 18 10 17.5"
        stroke="#7DA986"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M16.5 9.5C18.2 10.2 19.8 12.2 18.8 14.8C17.8 17.2 16.5 18.2 15.8 19.5"
        stroke="#7DA986"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M5 14H23" stroke="#F4EDE0" strokeOpacity="0.38" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

/** Tiny hand-drawn keycard badge for inline intro ("identities and access") */
export function InlineKeycardDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <rect x="4.5" y="7.5" width="19" height="14" rx="2.5" fill="#192338" stroke="#E8A951" strokeWidth="1.6" />
      <path
        d="M11 7.5V5.5C11 4.6 11.7 4 12.5 4H15.5C16.3 4 17 4.6 17 5.5V7.5"
        stroke="#B7AE9E"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="9.8" cy="14.5" r="2.2" fill="#E8A951" />
      <path d="M14.5 13H20M14.5 16.2H18.2" stroke="#F4EDE0" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Tiny hand-drawn phone for inline intro ("an iOS app") */
export function InlinePhoneDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <rect x="8" y="3.5" width="12" height="21" rx="3" fill="#161F31" stroke="#DFD7C7" strokeWidth="1.6" />
      <line x1="12.2" y1="6.2" x2="15.8" y2="6.2" stroke="#9AA5B8" strokeWidth="1.3" strokeLinecap="round" />
      <rect x="10.2" y="9" width="7.6" height="5" rx="1" fill="#E8A951" />
      <line x1="10.5" y1="17" x2="17.5" y2="17" stroke="#7DA986" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Tiny hand-drawn Raspberry Pi for inline intro ("a local AI assistant") */
export function InlinePiDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <rect x="4" y="6.5" width="20" height="15" rx="3" fill="#1B2E26" stroke="#7DA986" strokeWidth="1.6" />
      <rect x="7" y="9.5" width="14" height="9" rx="1.8" fill="#0F1420" stroke="#E8A951" strokeWidth="1.2" />
      <circle cx="11.2" cy="13.5" r="1.2" fill="#F3C378" />
      <circle cx="16.8" cy="13.5" r="1.2" fill="#F3C378" />
      <path d="M12.3 15.6C13.2 16.5 14.8 16.5 15.7 15.6" stroke="#F3C378" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/** Tiny hand-drawn ZimaBoard / homelab box for inline intro ("a homelab") */
export function InlineServerDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <rect x="4" y="9" width="20" height="11" rx="2" fill="#1B2230" stroke="#AEB8CA" strokeWidth="1.6" />
      <line x1="8" y1="11.5" x2="8" y2="17.5" stroke="#4D5B75" strokeWidth="1.3" />
      <line x1="11.5" y1="11.5" x2="11.5" y2="17.5" stroke="#4D5B75" strokeWidth="1.3" />
      <line x1="15" y1="11.5" x2="15" y2="17.5" stroke="#4D5B75" strokeWidth="1.3" />
      <circle cx="19.8" cy="14.5" r="1.6" fill="#6DA6DC" />
    </svg>
  );
}

/** Tiny hand-drawn black BA5 hoodie with stone trim for inline intro ("a clothing brand") */
export function InlineHoodieDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <path
        d="M9.5 7.5L5 11.5L7.2 14.8L9.5 13V22.5H18.5V13L20.8 14.8L23 11.5L18.5 7.5C17.2 5.6 15.8 5 14 5C12.2 5 10.8 5.6 9.5 7.5Z"
        fill="#13151B"
        stroke="#D8CFC0"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <text x="14" y="16.5" textAnchor="middle" fill="#D8CFC0" fontSize="5" fontFamily="Georgia, serif">
        BA5
      </text>
    </svg>
  );
}

/** Mini-illustrations rendered inside each Project polaroid / sticker / notebook card */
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
          aria-label="Illustrated preview of MajorHub iOS college and major comparison screen"
          className="w-full h-full"
        >
          <rect width="260" height="140" rx="6" fill="#131B2C" />
          <circle cx="130" cy="70" r="54" fill="#E8A951" opacity="0.09" />
          <rect
            x="86"
            y="14"
            width="88"
            height="112"
            rx="12"
            fill="#0C111C"
            stroke="#E3DCCB"
            strokeWidth="2"
          />
          <line x1="120" y1="22" x2="140" y2="22" stroke="#9EA7B8" strokeWidth="2" strokeLinecap="round" />
          <rect x="95" y="32" width="70" height="29" rx="4" fill="#1D2A42" />
          <rect
            x="100"
            y="39"
            width="32"
            height="14"
            rx="3"
            fill="#272118"
            stroke="#E8A951"
            strokeWidth="1.2"
          />
          <text x="116" y="48.5" textAnchor="middle" fill="#F3C378" fontSize="6.2" fontFamily="sans-serif">
            SAMPLE
          </text>
          <rect x="137" y="40" width="22" height="4" rx="2" fill="#F4EDE0" />
          <rect x="137" y="48" width="16" height="3" rx="1.5" fill="#7DA986" />
          <rect x="95" y="66" width="33" height="26" rx="4" fill="#182338" />
          <rect x="100" y="73" width="18" height="3.5" rx="1.5" fill="#E8A951" />
          <rect x="100" y="81" width="23" height="3" rx="1.5" fill="#9EA7B8" />
          <rect x="132" y="66" width="33" height="26" rx="4" fill="#182338" />
          <rect x="137" y="73" width="18" height="3.5" rx="1.5" fill="#7DA986" />
          <rect x="137" y="81" width="23" height="3" rx="1.5" fill="#9EA7B8" />
          <rect
            x="102"
            y="99"
            width="56"
            height="15"
            rx="7.5"
            fill="#1B2E26"
            stroke="#7DA986"
            strokeWidth="1.2"
          />
          <text x="130" y="109" textAnchor="middle" fill="#F4EDE0" fontSize="6.8" fontFamily="sans-serif">
            NO LOGIN
          </text>
        </svg>
      );

    case "tolu":
      return (
        <svg
          viewBox="0 0 260 130"
          fill="none"
          role="img"
          aria-label="Illustrated Raspberry Pi with glowing smiling pixel face"
          className="w-full h-full"
        >
          <rect width="260" height="130" rx="8" fill="#0F1917" />
          <rect
            x="58"
            y="28"
            width="144"
            height="80"
            rx="10"
            fill="#1A2E25"
            stroke="#7DA986"
            strokeWidth="2"
          />
          {[74, 84, 94, 104, 114, 124, 134, 144].map((px) => (
            <rect key={px} x={px} y="34" width="4" height="6" rx="1" fill="#E8A951" />
          ))}
          <rect
            x="84"
            y="47"
            width="92"
            height="48"
            rx="7"
            fill="#0A0F18"
            stroke="#E8A951"
            strokeWidth="1.8"
          />
          <path d="M106 67C108 62 114 62 116 67" stroke="#F3C378" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M144 67C146 62 152 62 154 67" stroke="#F3C378" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M121 77C126 83 134 83 139 77" stroke="#F3C378" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="168" y="14" width="66" height="20" rx="10" fill="#F5EFE2" />
          <text x="201" y="27" textAnchor="middle" fill="#171A21" fontSize="8.5" fontFamily="monospace">
            hey tolu?
          </text>
        </svg>
      );

    case "sentinel":
      return (
        <svg
          viewBox="0 0 260 110"
          fill="none"
          role="img"
          aria-label="Diagram of read-only Microsoft Graph identity audit nodes"
          className="w-full h-full"
        >
          <rect width="260" height="110" rx="6" fill="#131A29" stroke="#232F47" strokeWidth="1.5" />
          <line x1="72" y1="36" x2="130" y2="55" stroke="#9EA7B8" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="72" y1="76" x2="130" y2="55" stroke="#9EA7B8" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="130" y1="55" x2="188" y2="55" stroke="#E8A951" strokeWidth="2" />
          <circle cx="66" cy="36" r="12" fill="#1C273D" stroke="#E3DCCB" strokeWidth="1.5" />
          <circle cx="66" cy="76" r="12" fill="#1C273D" stroke="#E3DCCB" strokeWidth="1.5" />
          <path
            d="M130 31L150 39V56C150 69 141 78 130 83C119 78 110 69 110 56V39L130 31Z"
            fill="#1B202E"
            stroke="#E8A951"
            strokeWidth="2"
          />
          <path
            d="M123 56L128 61L138 50"
            stroke="#7DA986"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="184" y="37" width="54" height="36" rx="4" fill="#1A2D25" stroke="#7DA986" strokeWidth="1.5" />
          <text x="211" y="53" textAnchor="middle" fill="#F4EDE0" fontSize="6.8" fontFamily="sans-serif">
            READ-ONLY
          </text>
          <text x="211" y="64" textAnchor="middle" fill="#F3C378" fontSize="6" fontFamily="sans-serif">
            DEV TENANT
          </text>
        </svg>
      );

    case "homelab":
      return (
        <svg
          viewBox="0 0 260 140"
          fill="none"
          role="img"
          aria-label="Illustrated ZimaBoard home server connected to a Raspberry Pi"
          className="w-full h-full"
        >
          <rect width="260" height="140" rx="6" fill="#111725" />
          <rect
            x="40"
            y="54"
            width="102"
            height="48"
            rx="6"
            fill="#202836"
            stroke="#C7D0DF"
            strokeWidth="2"
          />
          <rect x="48" y="61" width="86" height="24" rx="2" fill="#121721" />
          {[55, 63, 71, 79, 87, 95, 103, 111, 119, 127].map((fx) => (
            <line key={fx} x1={fx} y1="63" x2={fx} y2="83" stroke="#3B475E" strokeWidth="2" />
          ))}
          <rect x="48" y="90" width="52" height="4" rx="2" fill="#6DA6DC" />
          <text x="120" y="95" textAnchor="middle" fill="#B7AE9E" fontSize="6.5" fontFamily="sans-serif">
            homelab
          </text>
          <path
            d="M142 78C162 78 158 72 174 72"
            stroke="#6DA6DC"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <rect
            x="174"
            y="54"
            width="50"
            height="40"
            rx="6"
            fill="#1B3027"
            stroke="#7DA986"
            strokeWidth="1.8"
          />
          <circle cx="191" cy="74" r="2.5" fill="#F3C378" />
          <circle cx="207" cy="74" r="2.5" fill="#F3C378" />
          <line x1="28" y1="114" x2="232" y2="114" stroke="#2D221C" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case "builtafter5":
      return (
        <svg
          viewBox="0 0 260 130"
          fill="none"
          role="img"
          aria-label="Illustrated black heavyweight hoodie with stone BA5 wordmark and 17:00 EST. 2027 print"
          className="w-full h-full"
        >
          <rect width="260" height="130" rx="8" fill="#12141B" />
          <rect
            x="14"
            y="14"
            width="232"
            height="102"
            rx="5"
            fill="none"
            stroke="#D8CFC0"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            strokeDasharray="5 4"
          />
          <path
            d="M78 34L50 55L63 72L77 61V102H131V61L145 72L158 55L130 34C122 25 113 22 104 22C95 22 86 25 78 34Z"
            fill="#0C0D11"
            stroke="#363A45"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <text
            x="104"
            y="67"
            textAnchor="middle"
            fill="#D8CFC0"
            fontSize="12"
            fontWeight="bold"
            fontFamily="Georgia, serif"
            letterSpacing="1.5"
          >
            BA5
          </text>
          <rect x="168" y="40" width="64" height="50" rx="4" fill="#F0E9DC" />
          <text x="200" y="63" textAnchor="middle" fill="#14161D" fontSize="13" fontFamily="Georgia, serif">
            17:00
          </text>
          <line x1="178" y1="70" x2="222" y2="70" stroke="#14161D" strokeWidth="1" />
          <text x="200" y="81" textAnchor="middle" fill="#4E5360" fontSize="6.8" fontFamily="sans-serif">
            EST. 2027
          </text>
        </svg>
      );

    case "consultancy":
      return (
        <svg
          viewBox="0 0 260 140"
          fill="none"
          role="img"
          aria-label="Illustrated web layout for study-abroad consultancy on Cloudflare"
          className="w-full h-full"
        >
          <rect width="260" height="140" rx="6" fill="#131C2D" />
          <rect
            x="38"
            y="22"
            width="184"
            height="96"
            rx="7"
            fill="#0C121E"
            stroke="#DCE2EE"
            strokeWidth="1.6"
          />
          <line x1="38" y1="38" x2="222" y2="38" stroke="#232F47" strokeWidth="1.5" />
          <circle cx="50" cy="30" r="2.5" fill="#647087" />
          <circle cx="59" cy="30" r="2.5" fill="#E8A951" />
          <circle cx="68" cy="30" r="2.5" fill="#7DA986" />
          <rect x="52" y="50" width="76" height="8" rx="2" fill="#F4EDE0" />
          <rect x="52" y="64" width="60" height="5" rx="2" fill="#9EA7B8" />
          <rect x="52" y="76" width="62" height="15" rx="3" fill="#1E2B44" stroke="#E8A951" strokeWidth="1.1" />
          <text x="83" y="86" textAnchor="middle" fill="#F3C378" fontSize="6.5" fontFamily="sans-serif">
            HTML / CSS / JS
          </text>
          <path
            d="M142 92C154 62 182 54 204 60"
            stroke="#E8A951"
            strokeWidth="1.8"
            strokeDasharray="4 3"
            strokeLinecap="round"
          />
          <circle cx="204" cy="60" r="4.5" fill="#7DA986" />
        </svg>
      );

    case "jobradar":
      return (
        <svg
          viewBox="0 0 260 110"
          fill="none"
          role="img"
          aria-label="Radar sweep matching IT job postings to resume skills"
          className="w-full h-full"
        >
          <rect width="260" height="110" rx="6" fill="#121A28" stroke="#232F47" strokeWidth="1.5" />
          <circle cx="84" cy="55" r="33" stroke="#7DA986" strokeOpacity="0.38" strokeWidth="1.5" />
          <circle cx="84" cy="55" r="19" stroke="#7DA986" strokeOpacity="0.65" strokeWidth="1.5" />
          <path d="M84 55L108 35" stroke="#E8A951" strokeWidth="2" strokeLinecap="round" />
          <circle cx="101" cy="41" r="3.2" fill="#F3C378" />
          <circle cx="73" cy="66" r="2.6" fill="#7DA986" />
          <rect x="140" y="29" width="92" height="22" rx="4" fill="#1C273E" stroke="#E8A951" strokeWidth="1.3" />
          <rect x="148" y="37" width="48" height="5" rx="2" fill="#F4EDE0" />
          <rect x="206" y="35" width="18" height="9" rx="2" fill="#7DA986" />
          <rect x="140" y="59" width="92" height="22" rx="4" fill="#172032" />
          <rect x="148" y="67" width="40" height="5" rx="2" fill="#9EA7B8" />
        </svg>
      );
  }
}
