import "leaflet/dist/leaflet.css";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/anton/latin-400.css";
import "./style.css";
import Shop from "./shop";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata = {
  title: "UNCLE Restaurant • Sironj",
  description:
    "Explore our vegetarian menu and order from UNCLE Restaurant in Sironj on WhatsApp.",
  icons: { icon: base + "/uncle-icon.png" },
};

const earlyScrollScript = `(function(){var r=0;function t(){r=0;var e=document.querySelector(".track");if(!e||!e.firstElementChild)return;var b=e.querySelector(".model");if(!b)return;var d=e.offsetHeight-e.firstElementChild.offsetHeight;if(d<=0)return;var p=Math.max(0,Math.min(2,(-e.getBoundingClientRect().top*2)/d));if(matchMedia("(prefers-reduced-motion: reduce)").matches)p=Math.round(p);b.style.setProperty("--split",Math.min(p,1));b.style.setProperty("--end",Math.max(p-1,0));}function s(){if(!r)r=requestAnimationFrame(t);}addEventListener("scroll",s,{passive:true});addEventListener("resize",s,{passive:true});t();window.__stopEarlyScroll=function(){removeEventListener("scroll",s);removeEventListener("resize",s);if(r)cancelAnimationFrame(r);};})();`;

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <Shop>{children}</Shop>
        <script dangerouslySetInnerHTML={{ __html: earlyScrollScript }} />
      </body>
    </html>
  );
}
