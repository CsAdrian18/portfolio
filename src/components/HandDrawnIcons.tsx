import React from "react";

interface IconProps {
  className?: string;
}

/** Stylized gouache / flat-shaded illustrated portrait of Adrian:
 *  short dark hair, glasses, light mustache, dark tailored suit & burgundy tie */
export function StylizedAdrianPortrait({ className = "w-full h-full" }: IconProps) {
  return (
    <svg
      viewBox="0 0 160 180"
      fill="none"
      role="img"
      aria-label="Stylized illustrated portrait of Adrian Williams wearing glasses, a dark suit, and a burgundy tie"
      className={className}
    >
      {/* Moody warm-left / cool-right background wash */}
      <rect width="160" height="180" fill="#172236" />
      <circle cx="52" cy="58" r="78" fill="#F5B857" opacity="0.14" />
      <path d="M90 0H160V180H72L90 0Z" fill="#0F1728" opacity="0.55" />

      {/* Tailored dark suit shoulders & lapels */}
      <path
        d="M20 180C23 138 44 122 80 122C116 122 137 138 140 180H20Z"
        fill="#161922"
      />
      {/* Cool shadow half on right shoulder */}
      <path
        d="M80 122C116 122 137 138 140 180H80V122Z"
        fill="#10131B"
      />

      {/* Crisp shirt V-collar */}
      <polygon points="62,121 80,156 98,121" fill="#EDE6D8" />
      <polygon points="80,121 80,156 98,121" fill="#D8CFC0" />

      {/* Burgundy tie knot & blade */}
      <polygon points="74,127 86,127 83,136 77,136" fill="#7C2438" />
      <polygon points="77,136 83,136 87,178 80,180 73,178" fill="#681D2E" />
      {/* Subtle warm lamp highlight on left edge of tie */}
      <polygon points="77,136 80,136 80,180 73,178" fill="#88293E" />

      {/* Suit lapel notches */}
      <path
        d="M62 121L48 146L56 151L49 180M98 121L112 146L104 151L111 180"
        stroke="#272C3A"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Neck & chin shadow */}
      <rect x="68" y="102" width="24" height="24" rx="8" fill="#7D4F35" />
      <path d="M68 108C74 114 86 114 92 108V117H68V108Z" fill="#5D3824" opacity="0.6" />

      {/* Ears */}
      <ellipse cx="49" cy="76" rx="5" ry="9" fill="#87563A" />
      <ellipse cx="111" cy="76" rx="5" ry="9" fill="#6F442C" />

      {/* Head / Face with flat gouache two-tone warm/cool shading */}
      <rect x="51" y="40" width="58" height="71" rx="27" fill="#8F5C3E" />
      {/* Cool blue-Side right cheek shadow */}
      <path
        d="M80 40C96 40 109 53 109 69V84C109 99 96 111 80 111V40Z"
        fill="#774A30"
      />
      {/* Warm tungsten left cheek highlight */}
      <path
        d="M54 64C54 52 63 43 75 42C66 50 63 66 64 84C65 96 70 104 76 109C63 107 54 96 54 83V64Z"
        fill="#A46D4B"
        opacity="0.65"
      />

      {/* Short dark hair — clean cropped hairline & fade */}
      <path
        d="M50 65C49 44 61 32 80 32C99 32 111 44 110 65C108 55 104 49 97 47C87 45 73 45 63 47C56 49 52 55 50 65Z"
        fill="#15161B"
      />

      {/* Eyebrows */}
      <path d="M60 64C64 62 70 62 74 64" stroke="#18181E" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M86 64C90 62 96 62 100 64" stroke="#18181E" strokeWidth="2.4" strokeLinecap="round" />

      {/* Eyes */}
      <circle cx="67" cy="72" r="2.5" fill="#15161B" />
      <circle cx="93" cy="72" r="2.5" fill="#15161B" />
      <circle cx="66.2" cy="71.2" r="0.8" fill="#FFD485" />
      <circle cx="92.2" cy="71.2" r="0.8" fill="#FFD485" />

      {/* Glasses — crisp dark-rimmed rectangular/rounded frames + warm lamp lens reflection */}
      <rect
        x="56"
        y="65"
        width="21"
        height="15"
        rx="4"
        fill="#F5B857"
        fillOpacity="0.07"
        stroke="#1C202B"
        strokeWidth="2.3"
      />
      <rect
        x="83"
        y="65"
        width="21"
        height="15"
        rx="4"
        fill="#93B4E8"
        fillOpacity="0.06"
        stroke="#1C202B"
        strokeWidth="2.3"
      />
      {/* Bridge & temples */}
      <path d="M77 71C79 70 81 70 83 71" stroke="#1C202B" strokeWidth="2.2" />
      <line x1="50" y1="70" x2="56" y2="70" stroke="#1C202B" strokeWidth="2" />
      <line x1="104" y1="70" x2="110" y2="70" stroke="#1C202B" strokeWidth="2" />
      {/* Subtle diagonal warm glint on left lens */}
      <line x1="60" y1="68" x2="65" y2="76" stroke="#FFD485" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round" />

      {/* Nose bridge & tip */}
      <path d="M80 71V84C78 85.5 81.5 86 83 84.5" stroke="#5E3823" strokeWidth="1.8" strokeLinecap="round" />

      {/* Light mustache + calm confident slight smile */}
      <path
        d="M70 91.5C74 89.2 78 89.5 80 90.6C82 89.5 86 89.2 90 91.5"
        stroke="#1E1E24"
        strokeOpacity="0.72"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M73.5 95.5C77.5 98 82.5 98 86.5 95.5"
        stroke="#512F1E"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Tiny hand-drawn globe for inline intro ("third-culture kid") */
export function InlineGlobeDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <circle cx="14" cy="14" r="9.5" fill="#18263E" stroke="#F5B857" strokeWidth="1.6" />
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
      <path d="M5 14H23" stroke="#F6EFE2" strokeOpacity="0.4" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

/** Tiny hand-drawn keycard / shield badge for inline intro ("identities and access secure") */
export function InlineKeycardDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <rect x="4.5" y="7.5" width="19" height="14" rx="2.5" fill="#1A243A" stroke="#F5B857" strokeWidth="1.6" />
      <path
        d="M11 7.5V5.5C11 4.6 11.7 4 12.5 4H15.5C16.3 4 17 4.6 17 5.5V7.5"
        stroke="#C8BEA8"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="9.8" cy="14.5" r="2.2" fill="#F5B857" />
      <path d="M14.5 13H20M14.5 16.2H18.2" stroke="#F6EFE2" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Tiny hand-drawn iPhone for inline intro ("an iOS app") */
export function InlinePhoneDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <rect x="8" y="3.5" width="12" height="21" rx="3" fill="#172033" stroke="#E5DEC9" strokeWidth="1.6" />
      <line x1="12.2" y1="6.2" x2="15.8" y2="6.2" stroke="#9AA5B8" strokeWidth="1.3" strokeLinecap="round" />
      <rect x="10.2" y="9" width="7.6" height="5" rx="1" fill="#F5B857" />
      <line x1="10.5" y1="17" x2="17.5" y2="17" stroke="#7FB088" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Tiny hand-drawn Raspberry Pi with glowing eyes for inline intro ("a local AI assistant") */
export function InlinePiDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <rect x="4" y="6.5" width="20" height="15" rx="3" fill="#1D3128" stroke="#7FB088" strokeWidth="1.6" />
      <rect x="7" y="9.5" width="14" height="9" rx="1.8" fill="#0F1420" stroke="#F5B857" strokeWidth="1.2" />
      <circle cx="11.2" cy="13.5" r="1.2" fill="#FFD485" />
      <circle cx="16.8" cy="13.5" r="1.2" fill="#FFD485" />
      <path d="M12.3 15.6C13.2 16.5 14.8 16.5 15.7 15.6" stroke="#FFD485" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/** Tiny hand-drawn ZimaBoard / homelab box for inline intro ("a homelab") */
export function InlineServerDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <rect x="4" y="9" width="20" height="11" rx="2" fill="#1C2331" stroke="#AEB8CA" strokeWidth="1.6" />
      <line x1="8" y1="11.5" x2="8" y2="17.5" stroke="#4D5B75" strokeWidth="1.3" />
      <line x1="11.5" y1="11.5" x2="11.5" y2="17.5" stroke="#4D5B75" strokeWidth="1.3" />
      <line x1="15" y1="11.5" x2="15" y2="17.5" stroke="#4D5B75" strokeWidth="1.3" />
      <circle cx="19.8" cy="14.5" r="1.6" fill="#5BA4E5" />
    </svg>
  );
}

/** Tiny hand-drawn black BA5 hoodie with stone trim for inline intro ("a clothing brand") */
export function InlineHoodieDoodle({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <path
        d="M9.5 7.5L5 11.5L7.2 14.8L9.5 13V22.5H18.5V13L20.8 14.8L23 11.5L18.5 7.5C17.2 5.6 15.8 5 14 5C12.2 5 10.8 5.6 9.5 7.5Z"
        fill="#14161C"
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
          aria-label="Illustrated preview of MajorHub iOS college and major comparison screen"
          className="w-full h-full"
        >
          <rect width="260" height="140" rx="6" fill="#141D2F" />
          <circle cx="130" cy="70" r="56" fill="#F5B857" opacity="0.1" />
          {/* Hand-drawn iPhone frame */}
          <rect
            x="86"
            y="14"
            width="88"
            height="112"
            rx="12"
            fill="#0D121E"
            stroke="#E6DFCF"
            strokeWidth="2"
          />
          <line x1="120" y1="22" x2="140" y2="22" stroke="#9EA7B8" strokeWidth="2" strokeLinecap="round" />
          {/* Sample MajorHub Score card (labeled SAMPLE — no fake numeric score) */}
          <rect x="95" y="32" width="70" height="29" rx="4" fill="#1F2C46" />
          <rect
            x="100"
            y="39"
            width="32"
            height="14"
            rx="3"
            fill="#2B2318"
            stroke="#F5B857"
            strokeWidth="1.2"
          />
          <text
            x="116"
            y="48.5"
            textAnchor="middle"
            fill="#FFD485"
            fontSize="6.2"
            fontFamily="monospace"
          >
            SAMPLE
          </text>
          <rect x="137" y="40" width="22" height="4" rx="2" fill="#F6EFE2" />
          <rect x="137" y="48" width="16" height="3" rx="1.5" fill="#7FB088" />
          {/* Side-by-side compare preview */}
          <rect x="95" y="66" width="33" height="26" rx="4" fill="#1A253B" />
          <rect x="100" y="73" width="18" height="3.5" rx="1.5" fill="#F5B857" />
          <rect x="100" y="81" width="23" height="3" rx="1.5" fill="#9EA7B8" />
          <rect x="132" y="66" width="33" height="26" rx="4" fill="#1A253B" />
          <rect x="137" y="73" width="18" height="3.5" rx="1.5" fill="#7FB088" />
          <rect x="137" y="81" width="23" height="3" rx="1.5" fill="#9EA7B8" />
          {/* No-account privacy lock badge */}
          <rect
            x="102"
            y="99"
            width="56"
            height="15"
            rx="7.5"
            fill="#1D3128"
            stroke="#7FB088"
            strokeWidth="1.2"
          />
          <text x="130" y="109" textAnchor="middle" fill="#F6EFE2" fontSize="6.8" fontFamily="monospace">
            NO LOGIN
          </text>
          {/* Campus pennant doodles */}
          <path d="M36 46L64 53L36 60V46Z" fill="#C96A46" stroke="#E6DFCF" strokeWidth="1.3" />
          <line x1="36" y1="44" x2="36" y2="75" stroke="#E6DFCF" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M196 76L222 83L196 90V76Z" fill="#F5B857" stroke="#E6DFCF" strokeWidth="1.3" />
          <line x1="196" y1="74" x2="196" y2="103" stroke="#E6DFCF" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case "tolu":
      return (
        <svg
          viewBox="0 0 260 130"
          fill="none"
          role="img"
          aria-label="Illustrated Raspberry Pi with glowing smiling face and wake-word bubble"
          className="w-full h-full"
        >
          <rect width="260" height="130" rx="8" fill="#101B19" />
          <rect
            x="58"
            y="28"
            width="144"
            height="80"
            rx="10"
            fill="#1B3027"
            stroke="#7FB088"
            strokeWidth="2"
          />
          {[74, 84, 94, 104, 114, 124, 134, 144].map((px) => (
            <rect key={px} x={px} y="34" width="4" height="6" rx="1" fill="#F5B857" />
          ))}
          <rect
            x="84"
            y="47"
            width="92"
            height="48"
            rx="7"
            fill="#0B1019"
            stroke="#F5B857"
            strokeWidth="1.8"
          />
          <path d="M106 67C108 62 114 62 116 67" stroke="#FFD485" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M144 67C146 62 152 62 154 67" stroke="#FFD485" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M121 77C126 83 134 83 139 77" stroke="#FFD485" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="168" y="14" width="66" height="20" rx="10" fill="#F7F1E3" />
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
          aria-label="Hand-drawn diagram of read-only Microsoft Graph identity audit nodes"
          className="w-full h-full"
        >
          <rect width="260" height="110" rx="6" fill="#141B2B" stroke="#26324B" strokeWidth="1.5" />
          <line x1="72" y1="36" x2="130" y2="55" stroke="#9EA7B8" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="72" y1="76" x2="130" y2="55" stroke="#9EA7B8" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="130" y1="55" x2="192" y2="55" stroke="#F5B857" strokeWidth="2" />
          <circle cx="66" cy="36" r="12" fill="#1E2940" stroke="#E6DFCF" strokeWidth="1.5" />
          <circle cx="66" cy="76" r="12" fill="#1E2940" stroke="#E6DFCF" strokeWidth="1.5" />
          <path
            d="M130 31L150 39V56C150 69 141 78 130 83C119 78 110 69 110 56V39L130 31Z"
            fill="#1D2230"
            stroke="#F5B857"
            strokeWidth="2"
          />
          <path
            d="M123 56L128 61L138 50"
            stroke="#7FB088"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="184" y="37" width="52" height="36" rx="4" fill="#1C3027" stroke="#7FB088" strokeWidth="1.5" />
          <text x="210" y="53" textAnchor="middle" fill="#F6EFE2" fontSize="6.8" fontFamily="monospace">
            READ-ONLY
          </text>
          <text x="210" y="64" textAnchor="middle" fill="#FFD485" fontSize="6.2" fontFamily="monospace">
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
          aria-label="Illustrated ZimaBoard single-board home server connected to a Raspberry Pi"
          className="w-full h-full"
        >
          <rect width="260" height="140" rx="6" fill="#121826" />
          {/* ZimaBoard low-profile silver/gunmetal + blue accent home server */}
          <rect
            x="40"
            y="54"
            width="102"
            height="48"
            rx="6"
            fill="#222A38"
            stroke="#C7D0DF"
            strokeWidth="2"
          />
          {/* Brushed silver top bezel + black heatsink fins */}
          <rect x="48" y="61" width="86" height="24" rx="2" fill="#131822" />
          {[55, 63, 71, 79, 87, 95, 103, 111, 119, 127].map((fx) => (
            <line key={fx} x1={fx} y1="63" x2={fx} y2="83" stroke="#3B475E" strokeWidth="2" />
          ))}
          {/* ZimaBoard translucent blue LED accent strip */}
          <rect x="48" y="90" width="52" height="4" rx="2" fill="#5BA4E5" />
          <text x="120" y="95" textAnchor="middle" fill="#C8BEA8" fontSize="6.5" fontFamily="monospace">
            homelab
          </text>
          {/* Braided LAN cable curving to Raspberry Pi */}
          <path
            d="M142 78C162 78 158 72 174 72"
            stroke="#5BA4E5"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <rect
            x="174"
            y="54"
            width="50"
            height="40"
            rx="6"
            fill="#1D3228"
            stroke="#7FB088"
            strokeWidth="1.8"
          />
          <circle cx="191" cy="74" r="2.5" fill="#FFD485" />
          <circle cx="207" cy="74" r="2.5" fill="#FFD485" />
          <line x1="28" y1="114" x2="232" y2="114" stroke="#36271F" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case "builtafter5":
      return (
        <svg
          viewBox="0 0 260 130"
          fill="none"
          role="img"
          aria-label="Illustrated black heavyweight hoodie with stone BA5 wordmark and 17:00 EST. 2027 stamp"
          className="w-full h-full"
        >
          <rect width="260" height="130" rx="8" fill="#13151C" />
          <rect
            x="14"
            y="14"
            width="232"
            height="102"
            rx="5"
            fill="none"
            stroke="#D8CFC0"
            strokeOpacity="0.3"
            strokeWidth="1.2"
            strokeDasharray="5 4"
          />
          {/* Matte black heavyweight hoodie with subtle charcoal seam & stone BA5 wordmark */}
          <path
            d="M78 34L50 55L63 72L77 61V102H131V61L145 72L158 55L130 34C122 25 113 22 104 22C95 22 86 25 78 34Z"
            fill="#0D0E12"
            stroke="#3A3D47"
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
          {/* Poster stamp: 17:00 — EST. 2027 */}
          <rect x="168" y="40" width="64" height="50" rx="4" fill="#F2EBE0" />
          <text x="200" y="63" textAnchor="middle" fill="#14161D" fontSize="13" fontFamily="Georgia, serif">
            17:00
          </text>
          <line x1="178" y1="70" x2="222" y2="70" stroke="#14161D" strokeWidth="1" />
          <text x="200" y="81" textAnchor="middle" fill="#4A4E5A" fontSize="6.8" fontFamily="monospace">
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
          aria-label="Illustrated static web layout and Cloudflare edge route for study-abroad consultancy"
          className="w-full h-full"
        >
          <rect width="260" height="140" rx="6" fill="#141E30" />
          <rect
            x="38"
            y="22"
            width="184"
            height="96"
            rx="7"
            fill="#0D1320"
            stroke="#DCE2EE"
            strokeWidth="1.6"
          />
          <line x1="38" y1="38" x2="222" y2="38" stroke="#25324C" strokeWidth="1.5" />
          <circle cx="50" cy="30" r="2.5" fill="#C96A46" />
          <circle cx="59" cy="30" r="2.5" fill="#F5B857" />
          <circle cx="68" cy="30" r="2.5" fill="#7FB088" />
          <rect x="52" y="50" width="76" height="8" rx="2" fill="#F6EFE2" />
          <rect x="52" y="64" width="60" height="5" rx="2" fill="#9EA7B8" />
          <rect x="52" y="76" width="58" height="15" rx="3" fill="#23324E" stroke="#F5B857" strokeWidth="1.2" />
          <text x="81" y="86" textAnchor="middle" fill="#FFD485" fontSize="6.5" fontFamily="monospace">
            HTML · JS
          </text>
          <path
            d="M142 92C154 62 182 54 204 60"
            stroke="#F5B857"
            strokeWidth="1.8"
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
          <rect width="260" height="110" rx="6" fill="#131B2A" stroke="#26324B" strokeWidth="1.5" />
          <circle cx="84" cy="55" r="33" stroke="#7FB088" strokeOpacity="0.38" strokeWidth="1.5" />
          <circle cx="84" cy="55" r="19" stroke="#7FB088" strokeOpacity="0.65" strokeWidth="1.5" />
          <path d="M84 55L108 35" stroke="#F5B857" strokeWidth="2" strokeLinecap="round" />
          <circle cx="101" cy="41" r="3.2" fill="#FFD485" />
          <circle cx="73" cy="66" r="2.6" fill="#7FB088" />
          <rect x="140" y="29" width="92" height="22" rx="4" fill="#1E2A42" stroke="#F5B857" strokeWidth="1.3" />
          <rect x="148" y="37" width="48" height="5" rx="2" fill="#F6EFE2" />
          <rect x="206" y="35" width="18" height="9" rx="2" fill="#7FB088" />
          <rect x="140" y="59" width="92" height="22" rx="4" fill="#182134" />
          <rect x="148" y="67" width="40" height="5" rx="2" fill="#9EA7B8" />
        </svg>
      );
  }
}
