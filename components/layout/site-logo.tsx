import Image from "next/image";

type Props = {
  // The logos chosen in /admin/settings (see lib/site-settings.ts).
  logo: string | null;
  logoDark: string | null;
  preload?: boolean;
  // Show one theme only, for the admin previews. Omitted, the page's theme decides.
  theme?: "light" | "dark";
};

// The header and footer logo in a fixed .logo-window box. Without a chosen logo, the built-in
// logo is shown on white: that file has wide margins, so .logo-image crops it to the box. A
// chosen logo fills the box on a transparent background, with padding only on a white box.
export function SiteLogo({ logo, logoDark, preload = false, theme }: Props) {
  if (!logo)
    return (
      <span className="logo-window bg-white">
        <Image
          src="/brand/aim-digital.webp"
          alt="AIM Digital — Empowering Vision"
          width={1559}
          height={520}
          preload={preload}
          sizes="420px"
          className="logo-image"
        />
      </span>
    );
  const image = (src: string, className = "") => (
    <Image
      src={src}
      alt="AIM Digital"
      fill
      preload={preload}
      sizes="240px"
      className={`object-contain ${className}`}
    />
  );
  if (!logoDark) {
    // Keep a white box in the dark theme so dark lettering stays readable.
    const box =
      theme === "dark" ? "bg-white" : theme === "light" ? "" : "dark:bg-white";
    const padding =
      theme === "dark" ? "p-1" : theme === "light" ? "" : "dark:p-1";
    return <span className={`logo-window ${box}`}>{image(logo, padding)}</span>;
  }
  return (
    <span className="logo-window">
      {theme !== "dark" && image(logo, theme ? "" : "dark:hidden")}
      {theme !== "light" && image(logoDark, theme ? "" : "hidden dark:block")}
    </span>
  );
}
