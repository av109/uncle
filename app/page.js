"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Leaf,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { Add, sub, groups } from "./shop";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const scenes = [
  [
    "New launch",
    "Subway",
    "Sandwich",
    "A toasted sesame sub packed with crisp veggies, fresh lettuce and our signature sauces.",
  ],
  [
    "Inside the sub",
    "Layer by",
    "layer",
    "A golden crust, a cool crunch of cucumber and onion, juicy tomatoes and a creamy finish.",
  ],
  [
    "Our story",
    "Made in",
    "Sironj",
    "At UNCLE, a new sub shares the table with smoky paneer tikka, buttery dal and crisp dosas. Come find us in Taran Complex.",
  ],
];
export default function Home() {
  const ref = useRef(),
    [step, set] = useState(0);
  function go(i) {
    window.scrollTo({
      top:
        ((ref.current.offsetHeight - ref.current.firstChild.offsetHeight) * i) /
        2,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  useEffect(() => {
    const el = ref.current,
      box = el.querySelector(".model");
    let draw,
      dispose,
      dead = false,
      frame,
      lastStep = -1;
    window.__stopEarlyScroll?.();
    function update() {
      let p = Math.max(
        0,
        Math.min(
          2,
          (-el.getBoundingClientRect().top * 2) /
            (el.offsetHeight - el.firstChild.offsetHeight),
        ),
      );
      if (matchMedia("(prefers-reduced-motion: reduce)").matches)
        p = Math.round(p);
      const nextStep = Math.round(p);
      if (nextStep !== lastStep) {
        lastStep = nextStep;
        set(nextStep);
      }
      box.style.setProperty("--split", Math.min(p, 1));
      box.style.setProperty("--end", Math.max(p - 1, 0));
      draw?.(p);
    }
    const scroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    import("./model")
      .then(async (m) => {
        if (dead) return;
        let scene = await m.mount(box);
        if (dead) return scene.dispose();
        ({ draw, dispose } = scene);
        update();
      })
      .catch(() => {});
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll, { passive: true });
    return () => {
      dead = true;
      dispose?.();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, []);
  const [tag, a, b, description] = scenes[step];
  return (
    <main>
      <div className="track" ref={ref}>
        <section className={"hero stage" + step}>
          <div className="copy" key={step}>
            <div className="label">
              <i /> {tag}
            </div>
            <h1>
              {a}
              <br />
              {b}
            </h1>
            <p>{description}</p>
            <div className="actions">
              {step !== 2 && <Add name={sub} hero />}
              <Link href="/menu" className={step === 2 ? "pill" : "more"}>
                View menu <ArrowUpRight size={19} />
              </Link>
            </div>
          </div>
          <div
            className="model"
            role="img"
            aria-label={
              step === 2
                ? "UNCLE Restaurant logo"
                : "Vegetable sub with sesame bread, lettuce, tomato and onions"
            }
          >
            <div className="fallback">
              {[0, 1, 2, 3].map((i) => (
                <img
                  key={i}
                  src={base + "/l" + i + ".webp"}
                  fetchPriority="high"
                  decoding="async"
                  style={{
                    "--base": [-0.15, -0.028, 0.069, 0.153][i],
                    "--gap": [-0.29, -0.105, 0.1, 0.275][i],
                    zIndex: 4 - i,
                  }}
                  alt=""
                />
              ))}
            </div>
            <img
              className="coin"
              src={base + "/uncle-photo.webp"}
              decoding="async"
              alt=""
            />
            {[0, 1, 2, 3].map((i) => (
              <img
                key={i}
                className={"g g" + i}
                src={base + "/g" + i + ".webp"}
                decoding="async"
                alt=""
              />
            ))}
            <div className="stamp">
              <Leaf />
              100%<span>VEG</span>
            </div>
          </div>
          <div className="bottom">
            <button
              onClick={() =>
                step < 2
                  ? go(step + 1)
                  : document
                      .querySelector(".browse")
                      .scrollIntoView({ behavior: "smooth" })
              }
            >
              <ArrowDown size={17} />
              {step === 2 ? "Explore menu" : "Scroll to explore"}
            </button>
            <div className="steps">
              0{step + 1}
              <em style={{ "--step": step }} />
              03
              <button
                aria-label="Previous scene"
                onClick={() => go(step === 0 ? 2 : step - 1)}
              >
                <ArrowLeft />
              </button>
              <button
                aria-label="Next scene"
                onClick={() => go((step + 1) % 3)}
              >
                <ArrowRight />
              </button>
            </div>
          </div>
        </section>
        <div id="story" />
      </div>
      <section className="browse">
        <div className="row">
          <h2>Our menu</h2>
          <Link className="more" href="/menu">
            View all <ArrowUpRight />
          </Link>
        </div>
        <div className="grid">
          {groups.map((g, i) => (
            <Link key={g} href={"/menu?section=" + i}>
              <img
                loading="lazy"
                alt=""
                src={i === 0 ? base + "/0.jpg?v=paneer" : base + "/" + i + ".jpg"}
              />
              {g} <ArrowUpRight />
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
