"use client";
import { useRef, useState } from "react";
import { LocateFixed, MapPinned, ArrowUpRight } from "lucide-react";
import { origin, distance, fee } from "./distance.mjs";
import Pin from "./pin";
export default function Checkout({ children, itemsText, total, unknown }) {
  const [delivery, mode] = useState(true),
    [point, setPoint] = useState(null),
    [map, showMap] = useState(false),
    [busy, wait] = useState(false),
    [error, warn] = useState("");
  const request = useRef(0);
  const locationPanel = useRef(null);
  const km = point ? distance(origin, point) : null;
  const charge = delivery ? (point ? fee(km) : null) : 0;
  const amount =
    "₹" + (total + (charge || 0)) + (unknown ? " + sandwich price" : "");
  const blocked = delivery && (charge === null || busy);
  function choose(p) {
    request.current++;
    setPoint(p);
    warn("");
    wait(false);
  }
  function locate() {
    choose(null);
    const id = request.current;
    wait(true);
    function fail() {
      if (request.current !== id) return;
      wait(false);
      warn("Location unavailable. Tap the delivery address on the map.");
      showMap(true);
    }
    if (!navigator.geolocation) return fail();
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (request.current !== id) return;
        choose([coords.latitude, coords.longitude]);
        if (coords.accuracy > 200) {
          choose(null);
          warn("GPS is approximate. Tap your exact address on the map.");
          showMap(true);
        }
      },
      fail,
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  }
  function order(e) {
    e.preventDefault();
    const invalid = e.currentTarget.querySelector("input:invalid");
    if (invalid) {
      invalid.focus({ preventScroll: true });
      invalid.scrollIntoView({ block: "center" });
      invalid.reportValidity();
      return;
    }
    if (blocked) {
      showMap(true);
      warn("Select your delivery pin or use your current location.");
      requestAnimationFrame(() => {
        const panel = locationPanel.current;
        panel?.focus({ preventScroll: true });
        panel?.scrollIntoView({ block: "center" });
      });
      return;
    }
    const form = new FormData(e.currentTarget);
    const value = (k) => String(form.get(k) || "").trim();
    const message = [
      "*UNCLE Restaurant*",
      "Name: " + value("name"),
      "Address: " + (delivery ? value("address") : "Self pickup at restaurant"),
      "Phone: " + value("phone"),
      "",
      "*Items*",
      itemsText,
      "",
      "Subtotal: ₹" + total + (unknown ? " (sandwich price pending)" : ""),
      delivery
        ? "Delivery (" + km.toFixed(3) + " km): ₹" + charge
        : "Self pickup: Free",
      "Total: " + amount,
      delivery
        ? "Delivery pin: https://maps.google.com/?q=" + point.join(",")
        : "",
      value("note") ? "Notes: " + value("note") : "",
    ]
      .join("\n")
      .trim();
    window.open(
      "https://wa.me/917378284156?text=" + encodeURIComponent(message),
      "_blank",
      "noopener,noreferrer",
    );
  }
  return (
    <>
      {children}
      <form id="checkout" noValidate onSubmit={order}>
        <div className="modes">
          {["Delivery", "Self pickup"].map((text, i) => (
            <button
              type="button"
              key={text}
              aria-pressed={delivery === (i === 0)}
              onClick={() => {
                mode(i === 0);
                request.current++;
                wait(false);
              }}
            >
              {text}
            </button>
          ))}
        </div>
        <label>
          Customer name
          <input
            name="name"
            autoComplete="name"
            placeholder="Full name"
            required
            pattern=".*\S.*"
            maxLength={80}
          />
        </label>
        <label hidden={!delivery}>
          Address
          <input
            name="address"
            autoComplete="street-address"
            placeholder="House no., street, landmark, city"
            required={delivery}
            disabled={!delivery}
            pattern=".*\S.*"
            maxLength={220}
          />
        </label>
        <label>
          Phone
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            placeholder="10-digit mobile number"
            required
            pattern="(?:\+?91[ ]?)?[6-9][0-9]{9}"
            title="Enter a 10-digit Indian mobile number, optionally prefixed by +91"
          />
        </label>
        {delivery && (
          <div
            className="delivery"
            ref={locationPanel}
            tabIndex={-1}
            aria-label="Delivery location"
          >
            <strong>Delivery location</strong>
            <p>
              ₹10 up to 1.2 km · ₹15 over 1.2 km through 2 km · ₹20 beyond 2 km.
              Straight-line distance from UNCLE.
            </p>
            <div className="row">
              <button type="button" onClick={locate} disabled={busy}>
                <LocateFixed size={17} />
                {busy ? "Locating…" : "Use my location"}
              </button>
              <button type="button" onClick={() => showMap(!map)}>
                <MapPinned size={17} />
                {map ? "Hide map" : "Pin on map"}
              </button>
            </div>
            {map && (
              <>
                <p>Tap the map or drag the pin to your delivery address.</p>
                <Pin point={point} choose={choose} />
              </>
            )}
            <div role="status" className={error ? "warning" : ""}>
              {error ||
                (point
                  ? "Delivery ₹" +
                    charge +
                    " · " +
                    km.toFixed(3) +
                    " km from UNCLE"
                  : "Choose a location to calculate delivery.")}
            </div>
          </div>
        )}
      </form>
      <textarea
        form="checkout"
        name="note"
        placeholder="Any special requests?"
        aria-label="Order notes"
        maxLength={350}
      />
      <div className="bill">
        <div className="row">
          <span>Items{unknown ? " (excluding sandwich)" : ""}</span>₹{total}
        </div>
        <div className="row">
          <span>{delivery ? "Delivery" : "Self pickup"}</span>
          {delivery ? (charge === null ? "—" : "₹" + charge) : "Free"}
        </div>
        <strong className="row">
          <span>Total</span>
          {blocked ? "Pending" : amount}
        </strong>
      </div>
      {unknown && <p>We’ll confirm the Subway Sandwich price on WhatsApp.</p>}
      <p>
        Review your details{delivery ? " and delivery pin" : ""} in WhatsApp,
        then tap Send to share your order.
      </p>
      <div className="orderBar">
        <button type="submit" form="checkout" className="pill">
          Order on WhatsApp <ArrowUpRight />
        </button>
      </div>
    </>
  );
}
