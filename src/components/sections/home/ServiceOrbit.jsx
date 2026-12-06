import {
  ArrowUpRight,
  Bot,
  Building2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Globe2,
  Paintbrush2,
  Play,
  Search,
  Smartphone,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { servicePagePath } from "../../../data/service-pages.js";

const orbitServices = [
  { icon: Code2, title: "Custom Software", text: "Systems shaped around your workflow.", slug: "custom-software-development" },
  { icon: Globe2, title: "Websites & Portals", text: "Fast, responsive, SEO-ready builds.", slug: "website-development" },
  { icon: Smartphone, title: "Mobile Apps", text: "Android & iOS for customers and staff.", slug: "mobile-app-development" },
  { icon: Bot, title: "AI Chatbots", text: "Assistants that answer and qualify.", slug: "ai-chatbot-development" },
  { icon: Building2, title: "Real Estate Tech", text: "Listings, CRM and property portals.", slug: "real-estate-software" },
  { icon: Paintbrush2, title: "Graphic Design", text: "Brand visuals that look the part.", slug: "graphic-design" },
  { icon: Search, title: "SEO", text: "Get found by the right people.", slug: "seo-services" },
  { icon: Play, title: "Video Editing", text: "Polished promo and social video.", slug: "video-editing" },
];

const STEP = 360 / orbitServices.length;
const AUTO_SPEED = 0.07; // degrees per frame (~4.2°/s at 60fps)

// A 3D carousel of service cards orbiting a glowing core. It spins slowly on its own,
// reacts to scrolling, can be dragged with mouse or finger, and is fully keyboard
// accessible: every card is a real link, and focusing one rotates it to the front.
export function ServiceOrbit() {
  const stageRef = useRef(null);
  const ringRef = useRef(null);
  const state = useRef({
    angle: 0,
    target: null,
    velocity: 0,
    dragging: false,
    lastX: 0,
    paused: false,
    lastScroll: 0,
    visible: false,
  });
  const [front, setFront] = useState(0);

  useEffect(() => {
    const ring = ringRef.current;
    const stage = stageRef.current;
    if (!ring || !stage) return undefined;

    const current = state.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tiles = Array.from(ring.querySelectorAll(".orbit-tile"));
    current.lastScroll = window.scrollY;
    let frame = 0;

    const render = () => {
      ring.style.setProperty("--orbit-angle", `${current.angle}deg`);
      let closest = 0;
      let best = -2;
      tiles.forEach((tile, index) => {
        const depth = Math.cos(((index * STEP + current.angle) * Math.PI) / 180);
        tile.style.setProperty("--depth", depth.toFixed(3));
        tile.classList.toggle("is-back", depth < -0.15);
        if (depth > best) {
          best = depth;
          closest = index;
        }
      });
      setFront((previous) => (previous === closest ? previous : closest));
    };

    const loop = () => {
      frame = 0;
      if (current.target !== null) {
        const delta = current.target - current.angle;
        current.angle += delta * 0.12;
        if (Math.abs(delta) < 0.05) {
          current.angle = current.target;
          current.target = null;
        }
      } else if (!current.dragging) {
        current.angle += current.velocity;
        current.velocity *= 0.94;
        if (!current.paused && !reduceMotion) current.angle -= AUTO_SPEED;
      }
      render();
      if (current.visible) frame = requestAnimationFrame(loop);
    };

    const start = () => {
      if (!frame) frame = requestAnimationFrame(loop);
    };

    const visibility = new IntersectionObserver(([entry]) => {
      current.visible = entry.isIntersecting;
      if (current.visible) start();
    });
    visibility.observe(stage);

    const onScroll = () => {
      const delta = window.scrollY - current.lastScroll;
      current.lastScroll = window.scrollY;
      if (!reduceMotion && current.visible && current.target === null) {
        current.velocity -= Math.max(-6, Math.min(6, delta * 0.02));
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    render();
    return () => {
      visibility.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  function rotateTo(index) {
    const current = state.current;
    // Shortest path to put this card at angle 0 (facing the viewer).
    const goal = -index * STEP;
    const turns = Math.round((current.angle - goal) / 360);
    current.target = goal + turns * 360;
    current.velocity = 0;
  }

  function nudge(direction) {
    rotateTo((front + direction + orbitServices.length) % orbitServices.length);
  }

  function onPointerDown(event) {
    if (event.button !== 0) return;
    const current = state.current;
    current.dragging = true;
    current.moved = 0;
    current.target = null;
    current.lastX = event.clientX;
    current.velocity = 0;
  }

  function onPointerMove(event) {
    const current = state.current;
    if (!current.dragging) return;
    const delta = event.clientX - current.lastX;
    current.lastX = event.clientX;
    current.moved += Math.abs(delta);
    // Capture only once it is clearly a drag, so a plain click still reaches the link.
    if (current.moved > 6 && !stageRef.current?.hasPointerCapture?.(event.pointerId)) {
      stageRef.current?.setPointerCapture?.(event.pointerId);
    }
    current.angle += delta * 0.32;
    current.velocity = delta * 0.32;
  }

  function onPointerUp(event) {
    const current = state.current;
    current.dragging = false;
    if (stageRef.current?.hasPointerCapture?.(event.pointerId)) {
      stageRef.current.releasePointerCapture(event.pointerId);
    }
  }

  function onClickCapture(event) {
    // A drag should never also open the card the pointer happened to end on.
    if (state.current.moved > 6) {
      event.preventDefault();
      event.stopPropagation();
    }
    state.current.moved = 0;
  }

  return (
    <div className="orbit-wrap">
      <div
        className="orbit-stage"
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClickCapture={onClickCapture}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") state.current.paused = true;
        }}
        onPointerLeave={() => {
          state.current.paused = false;
        }}
      >
        <div className="orbit-floor" aria-hidden="true" />
        <div className="orbit-core" aria-hidden="true">
          <span className="orbit-core-ring orbit-core-ring-a" />
          <span className="orbit-core-ring orbit-core-ring-b" />
          <span className="orbit-core-ring orbit-core-ring-c" />
          <span className="orbit-core-sphere">Q</span>
        </div>
        <ul className="orbit-ring" ref={ringRef} aria-label="Qordic services">
          {orbitServices.map(({ icon: Icon, ...service }, index) => (
            <li
              className={`orbit-tile${index === front ? " is-front" : ""}`}
              key={service.slug}
              style={{ "--i": index, "--step": `${STEP}deg` }}
            >
              <Link
                className="orbit-card"
                to={servicePagePath(service.slug)}
                draggable={false}
                data-cursor="code"
                onFocus={() => {
                  state.current.paused = true;
                  rotateTo(index);
                }}
                onBlur={() => {
                  state.current.paused = false;
                }}
              >
                <span className="orbit-card-icon"><Icon size={22} aria-hidden="true" /></span>
                <strong>{service.title}</strong>
                <small>{service.text}</small>
                <span className="orbit-card-link">
                  Explore <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="orbit-controls">
        <button type="button" onClick={() => nudge(-1)} aria-label="Previous service">
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <span className="orbit-counter" aria-live="polite">
          <b>{String(front + 1).padStart(2, "0")}</b> / {String(orbitServices.length).padStart(2, "0")}
          <em>{orbitServices[front].title}</em>
        </span>
        <button type="button" onClick={() => nudge(1)} aria-label="Next service">
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
      <p className="orbit-hint" aria-hidden="true">Drag to spin · scroll to push · click a card to explore</p>
    </div>
  );
}
