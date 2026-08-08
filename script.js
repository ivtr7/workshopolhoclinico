/* ==========================================================================
   Workshop Olho Clínico® — script.js
   ========================================================================== */

/* ------------------------------ Configurações ---------------------------- */
const CHECKOUT_URL = "#inscricao";

/* ---------------------------------- CTA ---------------------------------- */
document.querySelectorAll("a.cta").forEach((a) => {
  a.setAttribute("href", CHECKOUT_URL);
});

/* ------------------------------ Menu mobile ------------------------------ */
const toggle = document.getElementById("menu-toggle");
const mobileMenu = document.getElementById("mobile-menu");
toggle?.addEventListener("click", () => mobileMenu.classList.toggle("open"));
mobileMenu?.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => mobileMenu.classList.remove("open")),
);

/* ------------------------------ Header sticky ---------------------------- */
const header = document.getElementById("header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 80);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* --------------------------- GSAP / ScrollTrigger ------------------------- */
gsap.registerPlugin(ScrollTrigger);

gsap.utils.toArray("[data-anim='head']").forEach((el) => {
  gsap.from(el, {
    opacity: 0,
    y: 25,
    duration: 0.7,
    ease: "power3.out",
    scrollTrigger: { trigger: el, start: "top 85%" },
  });
});

gsap.utils.toArray("[data-anim='group']").forEach((el) => {
  gsap.from(el.querySelectorAll("[data-anim='item']"), {
    opacity: 0,
    y: 15,
    duration: 0.7,
    ease: "power3.out",
    stagger: 0.08,
    scrollTrigger: { trigger: el, start: "top 85%" },
  });
});

gsap.utils.toArray("[data-anim='rule']").forEach((el) => {
  gsap.from(el, {
    scaleX: 0,
    transformOrigin: "left",
    duration: 0.9,
    ease: "power3.out",
    scrollTrigger: { trigger: el, start: "top 90%" },
  });
});

/* Decisão clínica: linha -> 01 -> título -> 02 ... */
const decision = document.getElementById("decisao");
if (decision) {
  const tl = gsap.timeline({ scrollTrigger: { trigger: decision, start: "top 75%" } });
  tl.from(decision.querySelector("[data-decision-line]"), {
    scaleX: 0,
    transformOrigin: "left",
    duration: 1,
    ease: "power3.out",
  });
  decision.querySelectorAll("[data-step]").forEach((step) => {
    tl.from(
      step.querySelector("[data-step-num]"),
      { opacity: 0, y: 15, duration: 0.5, ease: "power3.out" },
      "-=0.35",
    );
    tl.from(
      step.querySelectorAll("[data-step-body] > *"),
      { opacity: 0, y: 15, duration: 0.6, stagger: 0.06, ease: "power3.out" },
      "-=0.3",
    );
  });
}

/* --------------------------------- Three.js ------------------------------- */
import * as THREE from "three";

(function eyeComposition() {
  const el = document.getElementById("eye-canvas");
  if (!el) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, el.clientWidth / el.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 9);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(el.clientWidth, el.clientHeight);
  el.appendChild(renderer.domElement);

  const light = new THREE.Color("#CBD3D9");
  const mid = new THREE.Color("#6A899D");
  const group = new THREE.Group();
  scene.add(group);

  const mat = (color, opacity) =>
    new THREE.LineBasicMaterial({ color, transparent: true, opacity });

  const almond = (scale, opacity, color) => {
    const pts = [];
    for (let i = 0; i <= 160; i++) {
      const t = (i / 160) * Math.PI * 2;
      const x = Math.cos(t) * 3.2 * scale;
      const y = Math.sin(t) * 1.35 * scale * Math.pow(Math.abs(Math.cos(t / 2)), 0.6);
      pts.push(new THREE.Vector3(x, y, 0));
    }
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat(color, opacity));
  };

  const isMobile = window.matchMedia("(max-width: 1024px)").matches;
  const ringCount = isMobile ? 4 : 7;
  const rayCount = isMobile ? 12 : 24;

  group.add(almond(1, 0.9, mid));
  group.add(almond(0.86, 0.5, light));
  if (!isMobile) group.add(almond(0.7, 0.32, light));

  for (let i = 0; i < ringCount; i++) {
    const r = 0.28 + i * 0.14;
    const curve = new THREE.EllipseCurve(0, 0, r, r, 0, Math.PI * 2, false, 0);
    const geo = new THREE.BufferGeometry().setFromPoints(
      curve.getPoints(120).map((p) => new THREE.Vector3(p.x, p.y, 0)),
    );
    const ring = new THREE.Line(geo, mat(i % 3 === 0 ? mid : light, 0.55 - i * 0.04));
    ring.position.z = i * 0.06;
    group.add(ring);
  }

  for (let i = 0; i < rayCount; i++) {
    const a = (i / rayCount) * Math.PI * 2;
    const inner = 1.25;
    const outer = 1.25 + (i % 4 === 0 ? 0.55 : 0.22);
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(Math.cos(a) * inner, Math.sin(a) * inner, 0),
      new THREE.Vector3(Math.cos(a) * outer, Math.sin(a) * outer, 0),
    ]);
    group.add(new THREE.Line(geo, mat(i % 4 === 0 ? mid : light, 0.5)));
  }

  group.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-4.4, 0, -0.4),
        new THREE.Vector3(4.4, 0, -0.4),
      ]),
      mat(light, 0.4),
    ),
  );

  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;
  if (!isMobile)
    window.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });


  const render = () => {
    cx += (tx - cx) * 0.03;
    cy += (ty - cy) * 0.03;
    group.rotation.y = cx * 0.06;
    group.rotation.x = -cy * 0.04;
    group.position.x = cx * 0.12;
    group.position.y = -cy * 0.08;
    renderer.render(scene, camera);
    requestAnimationFrame(render);
  };
  render();

  window.addEventListener("resize", () => {
    camera.aspect = el.clientWidth / el.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(el.clientWidth, el.clientHeight);
  });
})();
