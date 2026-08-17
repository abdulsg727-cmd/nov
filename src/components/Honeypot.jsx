import { useState } from "react";

// A visually-hidden honeypot field. Real users never see it; bots auto-fill it.
// Use the `value` prop to read it and `isHoneypotClean` from botProtection to validate.
export default function Honeypot({ value, onChange, name = "company_website" }) {
  const [, set] = useState("");
  return (
    <input
      type="text"
      name={name}
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
      value={value || ""}
      onChange={(e) => { set(e.target.value); onChange && onChange(e.target.value); }}
      className="absolute opacity-0 pointer-events-none h-0 w-0 -z-10"
      style={{ left: "-9999px", position: "absolute" }}
    />
  );
}