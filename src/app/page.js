"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/* ─── FONTS via @import injected in head ─────────────────────────────────── */
const FontLoader = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Clash+Display:wght@400;600;700&family=DM+Mono:ital,wght@0,400;0,500;1,400&display=swap');
    * { cursor: none !important; }
    html { scroll-behavior: smooth; }
    body { background: #03040a; }
    ::-webkit-scrollbar { width: 3px; }
    ::-webkit-scrollbar-thumb { background: #00ffa3; }

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(28px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes blink { 0%,100%{opacity:1}50%{opacity:0} }
    @keyframes float { 0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)} }
    @keyframes scrollDown { 0%{transform:scaleY(0);transform-origin:top}50%{transform:scaleY(1);transform-origin:top}51%{transform:scaleY(1);transform-origin:bottom}100%{transform:scaleY(0);transform-origin:bottom} }
    @keyframes spin-slow { from{transform:rotate(0deg)}to{transform:rotate(360deg)} }
    @keyframes glow-pulse { 0%,100%{box-shadow:0 0 12px #00ffa340}50%{box-shadow:0 0 32px #00ffa380} }

    .font-clash { font-family: 'Clash Display', sans-serif; }
    .font-mono  { font-family: 'DM Mono', monospace; }

    .fade-up-1 { animation: fadeUp .7s ease .1s both; }
    .fade-up-2 { animation: fadeUp .7s ease .25s both; }
    .fade-up-3 { animation: fadeUp .7s ease .4s both; }
    .fade-up-4 { animation: fadeUp .7s ease .55s both; }
    .fade-up-5 { animation: fadeUp .7s ease .7s both; }

    .skill-bar-fill { animation: growBar 1.4s ease .6s both; }
    @keyframes growBar { from{width:0} }

    .hover-line::after {
      content: '';
      position: absolute;
      bottom: -2px; left: 0;
      width: 0; height: 1px;
      background: #00ffa3;
      transition: width .3s ease;
    }
    .hover-line:hover::after { width: 100%; }

    .card-lift {
      transition: transform .3s ease, border-color .3s ease;
    }
    .card-lift:hover { transform: translateY(-6px); }

    .btn-primary {
      position: relative; overflow: hidden;
      transition: color .3s;
    }
    .btn-primary::before {
      content:'';
      position:absolute; inset:0;
      background:#00ffa3;
      transform: translateX(-101%);
      transition: transform .3s ease;
    }
    .btn-primary:hover::before { transform:translateX(0); }
    .btn-primary:hover { color:#03040a; }
    .btn-primary span { position:relative;z-index:1; }

    .project-glow:hover {
      box-shadow: 0 0 0 1px #00ffa340, 0 20px 60px #00ffa315;
    }

    .tag-chip {
      font-family: 'DM Mono', monospace;
      font-size: 11px;
      padding: 3px 10px;
      border: 1px solid #1a2030;
      color: #4a5568;
      letter-spacing: .06em;
      transition: border-color .2s, color .2s;
    }
    .tag-chip:hover { border-color:#00ffa360;color:#00ffa3; }

    #three-bg { position:absolute;inset:0;width:100%;height:100%; }
  `}</style>
);

/* ─── CUSTOM CURSOR ─────────────────────────────────────────────────────────── */
const Cursor = () => {
  const dot = useRef(null);
  const ring = useRef(null);
  useEffect(() => {
    let mx = 0, my = 0, rx = 0, ry = 0;
    const onMove = (e) => { mx = e.clientX; my = e.clientY; };
    window.addEventListener("mousemove", onMove);
    const tick = () => {
      rx += (mx - rx) * 0.1; ry += (my - ry) * 0.1;
      if (dot.current) dot.current.style.transform = `translate(${mx - 4}px, ${my - 4}px)`;
      if (ring.current) ring.current.style.transform = `translate(${rx - 18}px, ${ry - 18}px)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);
  return (
    <>
      <div ref={dot} className="fixed w-2 h-2 bg-green-400 rounded-full pointer-events-none z-[9999] mix-blend-difference" />
      <div ref={ring} className="fixed w-9 h-9 border border-green-400 rounded-full pointer-events-none z-[9998] mix-blend-difference" style={{ transition: "none" }} />
    </>
  );
};

/* ─── THREE.JS SCENE ─────────────────────────────────────────────────────────── */
const ThreeBg = () => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const W = el.offsetWidth, H = el.offsetHeight;
    const renderer = new THREE.WebGLRenderer({ canvas: el, alpha: true, antialias: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 100);
    camera.position.z = 20;

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.1));
    const p1 = new THREE.PointLight(0x00ffa3, 4, 35); p1.position.set(6, 8, 4); scene.add(p1);
    const p2 = new THREE.PointLight(0x0055ff, 2.5, 30); p2.position.set(-8, -5, 3); scene.add(p2);

    const wireMat = (color) => new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.22 });

    // Objects
    const objects = [];
    const add = (geo, mat, pos, rx, ry) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(...pos);
      scene.add(m);
      objects.push({ mesh: m, rx, ry });
      return m;
    };

    add(new THREE.TorusGeometry(4.5, 0.055, 16, 120), wireMat(0x00ffa3), [7, 0.5, -6], 0.003, 0.005);
    add(new THREE.IcosahedronGeometry(2.5, 0), wireMat(0x00ffa3), [-7, 2, -7], 0.006, 0.004);
    add(new THREE.OctahedronGeometry(1.4, 0), new THREE.MeshPhongMaterial({ color: 0x0055ff, opacity: 0.2, transparent: true }), [10, -3, -3], 0.008, 0.007);
    add(new THREE.TorusKnotGeometry(1.6, 0.38, 128, 16), new THREE.MeshPhongMaterial({ color: 0x00ffa3, emissive: 0x004030, shininess: 100, opacity: 0.13, transparent: true }), [-3, -5, -4], 0.004, 0.009);
    add(new THREE.DodecahedronGeometry(1.2, 0), wireMat(0x0088ff), [3, 5, -5], 0.007, 0.005);

    // Tiny floaters
    for (let i = 0; i < 14; i++) {
      add(
        new THREE.TetrahedronGeometry(0.18 + Math.random() * 0.25, 0),
        wireMat(i % 2 ? 0x00ffa3 : 0x0055ff),
        [(Math.random() - .5) * 28, (Math.random() - .5) * 16, (Math.random() - .5) * 8 - 2],
        (Math.random() - .5) * 0.018, (Math.random() - .5) * 0.018
      );
    }

    // Particles
    const pGeo = new THREE.BufferGeometry();
    const pos = new Float32Array(800 * 3);
    for (let i = 0; i < pos.length; i++) pos[i] = (Math.random() - .5) * 48;
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x00ffa3, size: 0.035, transparent: true, opacity: 0.45 })));

    let mx = 0, my = 0;
    window.addEventListener("mousemove", e => { mx = (e.clientX / innerWidth - .5) * 2; my = (e.clientY / innerHeight - .5) * 2; });

    let t = 0;
    const animate = () => {
      requestAnimationFrame(animate);
      t += 0.008;
      objects.forEach((o, i) => {
        o.mesh.rotation.x += o.rx;
        o.mesh.rotation.y += o.ry;
        o.mesh.position.y += Math.sin(t + i * 0.7) * 0.003;
      });
      camera.position.x += (mx * 2 - camera.position.x) * 0.03;
      camera.position.y += (-my * 1.5 - camera.position.y) * 0.03;
      camera.lookAt(scene.position);
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const nw = el.offsetWidth, nh = el.offsetHeight;
      camera.aspect = nw / nh; camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);
    return () => { renderer.dispose(); window.removeEventListener("resize", onResize); };
  }, []);
  return <canvas ref={ref} id="three-bg" />;
};

/* ─── DATA from resume ───────────────────────────────────────────────────────── */
const skills = [
  { name: "Next.js / React.js", pct: 95, cat: "Frontend" },
  { name: "Tailwind CSS", pct: 92, cat: "Frontend" },
  { name: "JavaScript / HTML / CSS", pct: 93, cat: "Frontend" },
  { name: "Node.js / Express.js", pct: 87, cat: "Backend" },
  { name: "REST API / GraphQL", pct: 85, cat: "Backend" },
  { name: "MongoDB / MySQL / PostgreSQL", pct: 83, cat: "Database" },
  { name: "Docker / Git / GitHub", pct: 78, cat: "DevOps" },
  { name: "Vercel / Netlify / Heroku", pct: 80, cat: "Deployment" },
  { name: "C++ / Java / Python / PHP", pct: 75, cat: "Programming" },
  { name: "Data Structures & Algorithms", pct: 88, cat: "CS" },
];

const projects = [
  {
    num: "01",
    title: "Blockchain Data Store App",
    desc: "Decentralized data storage application built with Next.js. Leverages blockchain principles for immutable record keeping.",
    tags: ["Next.js", "Blockchain", "Vercel"],
    live: "https://block-chain-data-storeapp-next-js.vercel.app",
    code: "https://github.com/al-furkan/BlockChainDataStoreapp-next.js",
  },
  {
    num: "02",
    title: "Student Management Dashboard",
    desc: "Full-featured admin dashboard for managing students, grades, and attendance with role-based access control.",
    tags: ["Next.js", "Admin", "Dashboard"],
    live: "https://student-management-dashbord-nextjs.vercel.app/admin",
    code: "https://github.com/al-furkan/StudentManagement-Dashbord-nextjs",
  },
  {
    num: "03",
    title: "Fonclick Food Delivery App",
    desc: "Modern food delivery application with real-time order tracking, restaurant listings, and seamless checkout flow.",
    tags: ["Next.js", "Node.js", "MongoDB"],
    live: "https://fonclick-food-delivary-app.vercel.app",
    code: "https://github.com/al-furkan/Fonclick_Food_Delivary_app",
  },
  {
    num: "04",
    title: "Puppy Potty Training App",
    desc: "Niche SaaS application helping pet owners track and train their puppies with schedules and progress analytics.",
    tags: ["Next.js", "React", "Vercel"],
    live: "https://puppy-potty.vercel.app",
    code: "#",
  },
  {
    num: "05",
    title: "Next.js State Management Clone",
    desc: "Deep-dive exploration of global state patterns in Next.js — context, Zustand, and Redux Toolkit compared.",
    tags: ["Next.js", "State", "Architecture"],
    live: "#",
    code: "https://github.com/al-furkan/Next-js--State-Clone",
  },
  {
    num: "06",
    title: "Portfolio Website",
    desc: "Personal portfolio built with Next.js showcasing projects, skills, and professional experience with modern UI.",
    tags: ["Next.js", "Tailwind", "Vercel"],
    live: "https://furkan-portfolio-two.vercel.app",
    code: "https://github.com/al-furkan/Protfolio-Next-app",
  },
];

const experience = [
  {
    role: "PHP / WordPress / Laravel Intern",
    company: "ATZ Technology",
    period: "Oct 2024 – Apr 2025 · 6 months",
    bullets: [
      "Developed and maintained PHP & Laravel-based web applications",
      "Customized WordPress themes and plugins for client projects",
      "Bug fixing, testing, and optimizing web performance",
      "Delivered responsive, user-friendly solutions with dev team",
    ],
  },
  {
    role: "Client Management",
    company: "Oyolloo (Upwork)",
    period: "May 2025 – Jul 2025 · 3 months",
    bullets: [
      "Managed international client communications on Upwork",
      "Gathered requirements and prepared detailed project briefs",
      "Ensured client satisfaction and coordinated with tech team",
      "Delivered projects on time across remote international workflows",
    ],
  },
];

const catColors = {
  Frontend: "text-emerald-400", Backend: "text-blue-400", Database: "text-purple-400",
  DevOps: "text-yellow-400", Deployment: "text-pink-400", Programming: "text-orange-400", CS: "text-cyan-400",
};

/* ─── NAV ────────────────────────────────────────────────────────────────────── */
const Nav = () => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  const links = ["Hero", "Skills", "Experience", "Projects", "Contact"];
  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 px-8 md:px-16 py-5 flex items-center justify-between transition-all duration-300 ${scrolled ? "backdrop-blur-xl border-b border-white/5 bg-[#03040a]/80" : ""}`}>
      <div className="font-clash text-lg font-bold text-emerald-400 tracking-tight">&lt;Furkan /&gt;</div>
      <div className="hidden md:flex gap-8">
        {links.map(l => (
          <a key={l} href={`#${l.toLowerCase()}`}
            className="font-mono text-xs tracking-widest uppercase text-slate-500 hover:text-emerald-400 transition-colors duration-200 relative hover-line">
            {l}
          </a>
        ))}
      </div>
      <a href="mailto:mdalfurkan71@gmail.com"
        className="btn-primary font-mono text-xs tracking-widest uppercase text-emerald-400 border border-emerald-400/40 px-5 py-2">
        <span>Hire Me</span>
      </a>
    </nav>
  );
};

/* ─── HERO ───────────────────────────────────────────────────────────────────── */
const Hero = () => {
  const [typed, setTyped] = useState("");
  const roles = ["Next.js Full Stack Developer", "MERN Stack Engineer", "Problem Solver · 1700+ Solutions", "Open to Work ✦"];
  const [ri, setRi] = useState(0);
  useEffect(() => {
    let i = 0, current = roles[ri], timeout;
    const type = () => {
      setTyped(current.slice(0, i));
      if (i <= current.length) { i++; timeout = setTimeout(type, 60); }
      else { timeout = setTimeout(() => { setRi(p => (p + 1) % roles.length); }, 2200); }
    };
    type();
    return () => clearTimeout(timeout);
  }, [ri]);

  return (
    <section id="hero" className="relative min-h-screen flex items-center px-8 md:px-24 overflow-hidden">
      <ThreeBg />
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-radial from-transparent via-[#03040a]/60 to-[#03040a] z-[1]"
        style={{ background: "radial-gradient(ellipse at 35% 50%, transparent 30%, #03040a 75%)" }} />

      <div className="relative z-[2] max-w-3xl">
        <p className="font-mono text-xs text-emerald-400 tracking-[.25em] uppercase mb-6 fade-up-1 flex items-center gap-3">
          <span className="inline-block w-8 h-px bg-emerald-400" />
          Available for opportunities · Jessore, Bangladesh
        </p>
        <h1 className="font-clash text-[clamp(52px,9vw,108px)] font-bold leading-[.9] tracking-[-3px] mb-6 fade-up-2">
          MD AL<br /><span className="text-emerald-400">FURKAN</span>
        </h1>
        <div className="font-mono text-lg text-slate-400 mb-4 fade-up-3 h-8">
          {typed}<span className="inline-block w-[2px] h-5 bg-emerald-400 ml-0.5 align-middle" style={{ animation: "blink 1s steps(1) infinite" }} />
        </div>
        <p className="text-slate-500 text-base leading-relaxed max-w-lg mb-10 fade-up-4">
          Full-Stack MERN developer building scalable web apps, SaaS platforms, and e-commerce solutions. Experienced with Next.js, Node.js, and cloud deployment.
        </p>
        <div className="flex flex-wrap gap-4 fade-up-5">
          <a href="#projects" className="btn-primary font-clash font-semibold text-sm tracking-wide text-emerald-400 border border-emerald-400/50 px-8 py-3">
            <span>View Projects ↗</span>
          </a>
          <a href="https://furkan-portfoliotwo.vercel.app/" target="_blank" rel="noreferrer"
            className="font-clash font-semibold text-sm tracking-wide text-slate-500 border border-white/10 px-8 py-3 hover:border-white/30 hover:text-slate-300 transition-all">
            Live Portfolio
          </a>
          <a href="https://github.com/al-furkan" target="_blank" rel="noreferrer"
            className="font-mono text-xs text-slate-600 border border-white/5 px-6 py-3 hover:text-emerald-400 hover:border-emerald-400/30 transition-all">
            GitHub ↗
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-8 md:left-24 flex flex-col items-center gap-2 font-mono text-[10px] text-slate-700 tracking-[.2em] uppercase">
        SCROLL
        <div className="w-px h-14 bg-gradient-to-b from-emerald-400 to-transparent" style={{ animation: "scrollDown 2s ease-in-out infinite" }} />
      </div>

      {/* Stats strip */}
      <div className="absolute bottom-10 right-8 md:right-16 flex gap-8">
        {[["1700+", "Problems Solved"], ["6+", "Projects Live"], ["2+", "Years Coding"]].map(([n, l]) => (
          <div key={l} className="text-right">
            <div className="font-clash text-2xl font-bold text-emerald-400">{n}</div>
            <div className="font-mono text-[10px] text-slate-600 tracking-widest uppercase">{l}</div>
          </div>
        ))}
      </div>
    </section>
  );
};

/* ─── SKILLS ─────────────────────────────────────────────────────────────────── */
const Skills = () => (
  <section id="skills" className="px-8 md:px-24 py-32">
    <p className="font-mono text-xs text-emerald-400 tracking-[.25em] uppercase mb-4 flex items-center gap-3">
      <span className="inline-block w-8 h-px bg-emerald-400" />Capabilities
    </p>
    <h2 className="font-clash text-[clamp(36px,5vw,64px)] font-bold tracking-tight leading-[.95] mb-16">
      Skills &amp;<br /><span className="text-slate-500">Expertise</span>
    </h2>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/5 border border-white/5">
      {skills.map((s) => (
        <div key={s.name} className="card-lift bg-[#070810] p-7 border border-transparent hover:border-emerald-400/20 transition-all group">
          <div className="flex items-center justify-between mb-3">
            <span className="font-clash font-semibold text-sm text-slate-200">{s.name}</span>
            <span className={`font-mono text-[10px] tracking-widest uppercase ${catColors[s.cat] || "text-slate-500"}`}>{s.cat}</span>
          </div>
          <div className="h-px bg-[#12142a] mb-2">
            <div className="skill-bar-fill h-px bg-gradient-to-r from-emerald-400 to-blue-500" style={{ width: `${s.pct}%` }} />
          </div>
          <div className="font-mono text-[10px] text-slate-600">{s.pct}% proficiency</div>
        </div>
      ))}
    </div>
    {/* Achievements callout */}
    <div className="mt-8 border border-emerald-400/20 bg-emerald-400/5 p-8 flex flex-col md:flex-row items-start md:items-center gap-4" style={{ animation: "glow-pulse 3s ease-in-out infinite" }}>
      <div className="font-clash text-5xl font-bold text-emerald-400">1700+</div>
      <div>
        <div className="font-clash font-semibold text-lg text-slate-200">Problems Solved</div>
        <div className="font-mono text-xs text-slate-500 mt-1">Codeforces · LeetCode · Atcoder · CodeChef · SPOJ · HackerRank · HackerEarth · URI</div>
      </div>
    </div>
  </section>
);

/* ─── EXPERIENCE ─────────────────────────────────────────────────────────────── */
const Experience = () => (
  <section id="experience" className="px-8 md:px-24 py-20">
    <p className="font-mono text-xs text-emerald-400 tracking-[.25em] uppercase mb-4 flex items-center gap-3">
      <span className="inline-block w-8 h-px bg-emerald-400" />Career
    </p>
    <h2 className="font-clash text-[clamp(36px,5vw,64px)] font-bold tracking-tight leading-[.95] mb-16">
      Work<br /><span className="text-slate-500">Experience</span>
    </h2>
    <div className="relative">
      <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-emerald-400/60 via-blue-500/30 to-transparent" />
      <div className="flex flex-col gap-12 pl-10">
        {experience.map((e, i) => (
          <div key={i} className="relative">
            <div className="absolute -left-[2.6rem] top-1 w-3 h-3 rounded-full border-2 border-emerald-400 bg-[#03040a]" />
            <div className="font-mono text-[10px] text-slate-600 tracking-widest uppercase mb-2">{e.period}</div>
            <h3 className="font-clash text-xl font-bold text-slate-100 mb-1">{e.role}</h3>
            <div className="font-mono text-sm text-emerald-400 mb-5">{e.company}</div>
            <ul className="space-y-2">
              {e.bullets.map((b, bi) => (
                <li key={bi} className="flex items-start gap-3 text-sm text-slate-500">
                  <span className="mt-1.5 w-1 h-1 rounded-full bg-emerald-400/60 flex-shrink-0" />
                  {b}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {/* Education */}
        <div className="relative">
          <div className="absolute -left-[2.6rem] top-1 w-3 h-3 rounded-full border-2 border-blue-500 bg-[#03040a]" />
          <div className="font-mono text-[10px] text-slate-600 tracking-widest uppercase mb-2">2021 – 2025</div>
          <h3 className="font-clash text-xl font-bold text-slate-100 mb-1">Bachelor of CSE</h3>
          <div className="font-mono text-sm text-blue-400 mb-2">University of Information Technology &amp; Sciences (UITS)</div>
          <div className="font-mono text-xs text-slate-600">CGPA: 3.47 / 4.00</div>
        </div>
      </div>
    </div>
  </section>
);

/* ─── PROJECTS ───────────────────────────────────────────────────────────────── */
const Projects = () => (
  <section id="projects" className="px-8 md:px-24 py-20">
    <p className="font-mono text-xs text-emerald-400 tracking-[.25em] uppercase mb-4 flex items-center gap-3">
      <span className="inline-block w-8 h-px bg-emerald-400" />Work
    </p>
    <h2 className="font-clash text-[clamp(36px,5vw,64px)] font-bold tracking-tight leading-[.95] mb-16">
      Selected<br /><span className="text-slate-500">Projects</span>
    </h2>
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {projects.map((p) => (
        <div key={p.num} className="project-glow card-lift bg-[#070810] border border-white/5 p-8 flex flex-col gap-4 transition-all">
          <div className="font-mono text-[10px] text-emerald-400 tracking-[.2em]">{p.num}</div>
          <h3 className="font-clash font-bold text-lg leading-tight text-slate-100">{p.title}</h3>
          <p className="font-mono text-xs text-slate-500 leading-relaxed flex-1">{p.desc}</p>
          <div className="flex flex-wrap gap-2">
            {p.tags.map(t => <span key={t} className="tag-chip">{t}</span>)}
          </div>
          <div className="flex gap-5 pt-2 border-t border-white/5">
            <a href={p.live} target="_blank" rel="noreferrer"
              className="font-mono text-[11px] text-emerald-400 hover:underline tracking-wider uppercase">↗ Live</a>
            <a href={p.code} target="_blank" rel="noreferrer"
              className="font-mono text-[11px] text-slate-500 hover:text-slate-300 tracking-wider uppercase">⌥ Code</a>
          </div>
        </div>
      ))}
    </div>
  </section>
);

/* ─── CONTACT ────────────────────────────────────────────────────────────────── */
const Contact = () => (
  <section id="contact" className="px-8 md:px-24 py-20">
    <p className="font-mono text-xs text-emerald-400 tracking-[.25em] uppercase mb-4 flex items-center gap-3">
      <span className="inline-block w-8 h-px bg-emerald-400" />Contact
    </p>
    <h2 className="font-clash text-[clamp(36px,5vw,64px)] font-bold tracking-tight leading-[.95] mb-4">
      Let's Build<br /><span className="text-emerald-400">Something.</span>
    </h2>
    <p className="font-mono text-sm text-slate-500 max-w-md mb-16 leading-relaxed">
      Open to full-time roles, freelance work, and collaborations. If you have a hard problem, let's talk.
    </p>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
      {/* Info */}
      <div className="flex flex-col gap-6">
        {[
          ["Email", "mdalfurkan71@gmail.com", "mailto:mdalfurkan71@gmail.com"],
          ["Phone", "+8801568-324336", "tel:+8801568324336"],
          ["GitHub", "github.com/al-furkan", "https://github.com/al-furkan"],
          ["Portfolio", "furkan-portfoliotwo.vercel.app", "https://furkan-portfoliotwo.vercel.app/"],
          ["Location", "Jessore, Khulna, Bangladesh", null],
        ].map(([label, val, href]) => (
          <div key={label} className="flex items-center gap-4">
            <div className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
            <div>
              <div className="font-mono text-[10px] text-slate-600 tracking-widest uppercase mb-0.5">{label}</div>
              {href
                ? <a href={href} target="_blank" rel="noreferrer" className="font-mono text-sm text-slate-300 hover:text-emerald-400 transition-colors">{val}</a>
                : <span className="font-mono text-sm text-slate-500">{val}</span>}
            </div>
          </div>
        ))}
      </div>
      {/* Form */}
      <form onSubmit={e => e.preventDefault()} className="flex flex-col gap-4">
        {[["Name", "text", "Your name"], ["Email", "email", "your@email.com"]].map(([label, type, ph]) => (
          <div key={label} className="flex flex-col gap-2">
            <label className="font-mono text-[10px] text-slate-600 tracking-[.2em] uppercase">{label}</label>
            <input type={type} placeholder={ph}
              className="bg-[#070810] border border-white/5 text-slate-200 font-mono text-sm px-4 py-3 outline-none focus:border-emerald-400/40 transition-colors placeholder:text-slate-700" />
          </div>
        ))}
        <div className="flex flex-col gap-2">
          <label className="font-mono text-[10px] text-slate-600 tracking-[.2em] uppercase">Message</label>
          <textarea placeholder="Tell me about your project..." rows={5}
            className="bg-[#070810] border border-white/5 text-slate-200 font-mono text-sm px-4 py-3 outline-none focus:border-emerald-400/40 transition-colors placeholder:text-slate-700 resize-none" />
        </div>
        <button type="submit"
          className="btn-primary font-clash font-semibold text-sm tracking-wide text-emerald-400 border border-emerald-400/40 px-8 py-3 self-start mt-2">
          <span>Send Message ↗</span>
        </button>
      </form>
    </div>
  </section>
);

/* ─── FOOTER ─────────────────────────────────────────────────────────────────── */
const Footer = () => (
  <footer className="border-t border-white/5 px-8 md:px-24 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
    <div className="font-mono text-xs text-slate-600">© 2025 Md Al Furkan · Built with Next.js + Three.js + Tailwind</div>
    <div className="flex gap-6">
      {[["GitHub", "https://github.com/al-furkan"], ["Portfolio", "https://furkan-portfoliotwo.vercel.app/"]].map(([l, h]) => (
        <a key={l} href={h} target="_blank" rel="noreferrer"
          className="font-mono text-xs text-slate-600 hover:text-emerald-400 transition-colors tracking-widest uppercase">{l}</a>
      ))}
    </div>
  </footer>
);

/* ─── APP ─────────────────────────────────────────────────────────────────────── */
export default function FurkanPortfolio() {
  return (
    <div className="bg-[#03040a] text-slate-100 min-h-screen overflow-x-hidden max-w-[1440px] mx-auto">
      <FontLoader />
      <Cursor />
      <Nav />
      <Hero />
      <Skills />
      <Experience />
      <Projects />
      <Contact />
      <Footer />
    </div>
  );
}