"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ShoppingBag, X, Plus, Minus, Menu, MapPin } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Checkout from "./checkout";
import data from "./data.json";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const sub = "Subway Sandwich",
  groups = [
    "Starters",
    "Chinese",
    "Cravings",
    "Italian",
    "Sabzis",
    "Staples",
    "South Indian",
    "Sweets",
  ];
const prices = Object.fromEntries(data.flat()),
  Cart = createContext(null);
export function Add({ name, hero }) {
  const { cart, change, show } = useContext(Cart);
  return hero ? (
    <button
      className="pill"
      onClick={() => {
        change(name, 1);
        show();
      }}
    >
      <ShoppingBag size={19} />
      Add to bag
    </button>
  ) : cart[name] ? (
    <div className="counter">
      <button
        aria-label={"Remove one " + name}
        onClick={() => change(name, -1)}
      >
        <Minus size={16} />
      </button>
      {cart[name]}
      <button aria-label={"Add one " + name} onClick={() => change(name, 1)}>
        <Plus size={16} />
      </button>
    </div>
  ) : (
    <button className="add" onClick={() => change(name, 1)}>
      Add <Plus size={16} />
    </button>
  );
}
export default function Shop({ children }) {
  const [cart, set] = useState({}),
    [open, toggle] = useState(false),
    ref = useRef(),
    path = usePathname();
  useEffect(() => {
    try {
      set(
        JSON.parse(
          (localStorage.bag || "{}").replace(
            /Uncle.s Special/g,
            "UNCLE Special",
          ),
        ),
      );
    } catch {}
  }, []);
  function change(n, d) {
    const c = { ...cart, [n]: (cart[n] || 0) + d };
    if (!c[n]) delete c[n];
    set(c);
    try {
      localStorage.bag = JSON.stringify(c);
    } catch {}
  }
  const items = Object.entries(cart),
    count = items.reduce((a, [, q]) => a + q, 0),
    total = items.reduce((a, [n, q]) => a + (prices[n] || 0) * q, 0);
  function show() {
    toggle(false);
    ref.current.showModal();
    ref.current.scrollTop = 0;
  }
  const summary = [
    ...items.map(
      ([n, q]) =>
        q +
        " × " +
        n +
        " — " +
        (prices[n] ? "₹" + prices[n] * q : "please confirm price"),
    ),
  ]
    .filter(Boolean)
    .join("\n");
  return (
    <Cart.Provider value={{ cart, change, show }}>
      <header>
        <Link
          href="/"
          aria-label="UNCLE Restaurant"
          className="brand"
          onClick={() => toggle(false)}
        >
          <img src={base + "/uncle-icon.png"} alt="" />
          UNCLE<small>RESTAURANT</small>
        </Link>
        <nav className={open ? "open" : ""} onClick={() => toggle(false)}>
          <Link className={path === "/" ? "active" : ""} href="/">
            Home
          </Link>
          <Link className={path === "/menu" ? "active" : ""} href="/menu">
            Our Menu
          </Link>
          <Link href="/#story">Our Story</Link>
          <a href="#visit">Visit Us</a>
        </nav>
        <button className="pill bag" onClick={show}>
          <ShoppingBag size={18} />
          Bag <b>{count}</b>
        </button>
        <button
          className="toggle"
          aria-label="Navigation"
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      {children}
      <footer id="visit">
        <div>
          <h2>Visit UNCLE Restaurant</h2>Taran Complex, Chatri Naka Rd,
          <br />
          Kathali Bazar, Sironj 464228
        </div>
        <a href="https://maps.google.com/?q=24.105221063768287,77.69870116711445">
          <MapPin />
          Get directions
        </a>
        <a href="tel:+917378284156">+91 73782 84156</a>
      </footer>
      <dialog
        ref={ref}
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
      >
        <section>
          <div className="row">
            <h2>Your bag ({count})</h2>
            <button aria-label="Close" onClick={() => ref.current.close()}>
              <X />
            </button>
          </div>
          {count ? (
            <Checkout
              total={total}
              unknown={Boolean(cart[sub])}
              itemsText={summary}
            >
              {items.map(([n, q]) => (
                <div className="row item" key={n}>
                  <strong>
                    {n}
                    <small>
                      {prices[n] ? "₹" + q * prices[n] : "Ask on WhatsApp"}
                    </small>
                  </strong>
                  <Add name={n} />
                </div>
              ))}
              <Link
                className="more"
                href="/menu"
                onClick={() => ref.current.close()}
              >
                Explore menu
              </Link>
            </Checkout>
          ) : (
            <>
              <p>Your bag is empty.</p>{" "}
              <Link
                className="more"
                href="/menu"
                onClick={() => ref.current.close()}
              >
                Explore menu
              </Link>
            </>
          )}
        </section>
      </dialog>
    </Cart.Provider>
  );
}
