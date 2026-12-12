"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  ArrowUpRight,
  Menu,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
    [note, edit] = useState(""),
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
    total
      ? "Subtotal: ₹" + total + (cart[sub] ? " (excluding sandwich)" : "")
      : "",
    note.trim(),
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
          <h2>Visit UNCLE Restaurant</h2>Basement, Taran Complex,
          <br />
          Opposite Hanuman Mandir, Sironj
        </div>
        <a href="https://maps.google.com/?q=Uncle+Restaurant+Taran+Complex+Sironj">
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
          {count ? (
            <>
              <textarea
                placeholder="Any special requests?"
                aria-label="Order notes"
                maxLength={350}
                value={note}
                onChange={(e) => edit(e.target.value)}
              />
              {total > 0 && (
                <strong>
                  Subtotal ₹{total}
                  {cart[sub] ? " + sandwich" : ""}
                </strong>
              )}
              <p>
                Tap Send in WhatsApp to share your order. We’ll confirm the
                total and timing there.
              </p>
              <a
                className="pill"
                href={
                  "https://wa.me/917378284156?text=" +
                  encodeURIComponent(
                    "Hi UNCLE Restaurant! I’d like to order:\n" + summary,
                  )
                }
                target="_blank"
                rel="noopener"
              >
                Order on WhatsApp <ArrowUpRight />
              </a>
            </>
          ) : (
            <p>Your bag is empty.</p>
          )}
          <Link
            className="more"
            href="/menu"
            onClick={() => ref.current.close()}
          >
            Explore menu
          </Link>
        </section>
      </dialog>
    </Cart.Provider>
  );
}
