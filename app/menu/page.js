"use client";
import { useState, useEffect } from "react";
import { Add, sub, groups } from "../shop";
import data from "../data.json";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export default function Menu() {
  const [filter, set] = useState("All"),
    [search, type] = useState("");
  useEffect(() => {
    let g =
      groups[Number(new URLSearchParams(location.search).get("section") ?? -1)];
    if (g) set(g);
  }, []);
  let sections = [[[sub, null]], ...data]
    .map((list, i) => ({
      name: ["New launch", ...groups][i],
      list: list.filter(([n]) =>
        n.toLowerCase().includes(search.trim().toLowerCase()),
      ),
      i,
    }))
    .filter((s) => s.list.length && (filter === "All" || filter === s.name));
  return (
    <main className="menu">
      <h1>Our menu</h1>
      <input
        type="search"
        placeholder="Search dishes"
        aria-label="Search dishes"
        value={search}
        onChange={(e) => {
          type(e.target.value);
          set("All");
        }}
      />
      <div className="filters">
        {["All", "New launch", ...groups].map((g) => (
          <button
            key={g}
            className={filter === g ? "selected" : ""}
            onClick={() => {
              set(g);
              type("");
            }}
          >
            {g}
          </button>
        ))}
      </div>
      {!sections.length && <p>No dishes found. Try another search.</p>}
      {sections.map(({ name, list, i }) => (
        <section key={name}>
          {i > 0 && (
            <img
              loading="lazy"
              src={i === 1 ? base + "/0.jpg?v=paneer" : base + "/" + (i - 1) + ".jpg"}
              alt={i === 1 ? "Paneer tikka with peppers and onions" : ""}
            />
          )}
          <h2>{name}</h2>
          <div className="dishes">
            {list.map(([n, p]) => (
              <div className="row item" key={n}>
                <strong>
                  {n}
                  <small>{p ? "₹" + p : "Ask on WhatsApp"}</small>
                </strong>
                <Add name={n} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
