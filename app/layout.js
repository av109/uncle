import "leaflet/dist/leaflet.css";
﻿import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/anton/latin-400.css";
import "./style.css";
import Shop from "./shop";
export const metadata = {
  title: "UNCLE Restaurant • Sironj",
  description:
    "Explore our vegetarian menu and order from UNCLE Restaurant in Sironj on WhatsApp.",
  icons: { icon: "/uncle-icon.png" },
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <Shop>{children}</Shop>
      </body>
    </html>
  );
}
