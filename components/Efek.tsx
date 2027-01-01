"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import AOS from "aos";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const Ketupat = () => <svg className="ketupat" width="46" height="70" viewBox="0 0 46 70" aria-hidden="true">
  <path d="M23 0v14" stroke="#ffd86b" strokeWidth="2" /><path d="M23 14l20 20-20 20L3 34z" fill="#1fa968" stroke="#ffd86b" strokeWidth="3" />
  <path d="M13 24l20 20M33 24L13 44" stroke="#ffd86b" strokeWidth="3" /><path d="M20 53l-6 16M26 53l6 16" stroke="#00e5ff" strokeWidth="3" /></svg>;

export default function Efek() {
  useEffect(() => {
    const riak = (e: PointerEvent) => {
      if (!(e.target as Element).closest("button,.btn,.menu,.tile,.chip")) return;
      const d = document.createElement("div"); d.className = "riak";
      d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px";
      d.onanimationend = () => d.remove(); document.body.appendChild(d);
    };
    document.addEventListener("pointerdown", riak);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => document.removeEventListener("pointerdown", riak);

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ prevent: (n: HTMLElement) => !!n.closest("[role=dialog]") });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    AOS.init({ duration: 600, easing: "ease-out", once: true, offset: 0 });

    let ctx: gsap.Context | undefined, jeda = 0;
    const pasang = () => {
      document.querySelectorAll<HTMLElement>(".panel,.tile,h1,h2,main p").forEach(el => {
        if (el.dataset.aos || el.closest("#suara,.nav,[role=dialog],#cerita")) return;
        const urut = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
        el.dataset.aosDelay = String((urut % 6) * 100);
        el.dataset.aos = "fade-up";
      });
      AOS.refreshHard();
      ctx?.revert();
      ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>(".panel img.w-full").forEach(img =>
          gsap.fromTo(img, { yPercent: -4, scale: 1.1 }, { yPercent: 4, scale: 1.1, ease: "none", scrollTrigger: { trigger: img.parentElement, scrub: true } }));
        gsap.to(".hiasan", { y: -20, ease: "none", scrollTrigger: { start: 0, end: 400, scrub: true } });
      });
      ScrollTrigger.refresh();
    };
    const pantau = new MutationObserver(m => {
      if (!m.some(x => !(x.target as Element).closest?.("#cerita") && Array.from(x.addedNodes).some(n => n instanceof HTMLElement && !n.classList.contains("riak") && !n.classList.contains("pin-spacer")))) return;
      clearTimeout(jeda); jeda = window.setTimeout(pasang, 80);
    });
    pantau.observe(document.body, { childList: true, subtree: true });
    pasang();
    return () => { document.removeEventListener("pointerdown", riak); pantau.disconnect(); clearTimeout(jeda); ctx?.revert(); gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);

  return <div className="hiasan" aria-hidden="true">
    <Ketupat /><span className="bintang">✦</span>
    <svg width="54" height="54" viewBox="0 0 54 54" className="bulan"><path d="M34 4a23 23 0 1016 36A19 19 0 0134 4z" fill="#ffd86b" /></svg>
    <b className="logo">Ramadan Kareem</b><span className="bintang">✧</span><Ketupat />
  </div>;
}
