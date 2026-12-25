"use client";

import React, { useEffect } from "react";

const INLINE_ROOM_REDIRECT_SCRIPT = `
(function(){
  try {
    var h = window.location.hash || "";
    var s = window.location.search || "";
    if (h.length > 1) {
      window.location.replace("/desktop" + s + h);
    } else {
      window.location.replace("/" + s);
    }
  } catch (e) {
    window.location.href = "/";
  }
})();
`;

export default function RoomLegacyRedirect() {
  useEffect(() => {
    const h = window.location.hash || "";
    const s = window.location.search || "";
    if (h.length > 1) {
      window.location.replace(`/desktop${s}${h}`);
    } else {
      window.location.replace(`/${s}`);
    }
  }, []);

  return (
    <>
      <meta httpEquiv="refresh" content="0; url=/" />
      <script
        dangerouslySetInnerHTML={{ __html: INLINE_ROOM_REDIRECT_SCRIPT }}
      />
      <main className="min-h-dvh flex items-center justify-center bg-[#080C15] text-[#FAF5EA] p-6 text-sm">
        <p>
          Redirecting to the studio room...{" "}
          <a href="/" className="underline text-[#E2A856]">
            Continue
          </a>
        </p>
      </main>
    </>
  );
}
