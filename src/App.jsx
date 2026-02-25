import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import * as THREE from "three";

// ─── BRIGHT MINIMALIST PALETTE ──────────────────────────────────────
const C = {
  bg: "#F4F0EB",
  card: "#FFFFFF",
  cardHover: "#FAFAFA",
  panel: "#F9F7F4",
  accent: "#E85D2A",
  accentSoft: "#E85D2A18",
  accentMid: "#E85D2A33",
  blue: "#2D6CE0",
  blueSoft: "#2D6CE018",
  green: "#1EA860",
  greenSoft: "#1EA86018",
  red: "#D93636",
  redSoft: "#D6363618",
  yellow: "#E5A712",
  yellowSoft: "#E5A71218",
  text: "#1A1A1A",
  textMid: "#555555",
  textDim: "#999999",
  border: "#E8E4DF",
  borderLight: "#F0ECE7",
  scene: "#EEEAE5",
};

const LAMP_PARTS = [
  { id: "bulb", name: "Стеклянная колба", nameEn: "Glass Bulb", desc: "Прозрачная стеклянная оболочка, защищающая нить накала от окисления. Заполнена инертным газом." },
  { id: "filament1", name: "Нить накала (основная)", nameEn: "Primary Filament", desc: "Вольфрамовая спираль, нагреваемая электрическим током до 2700K." },
  { id: "filament2", name: "Нить накала (резервная)", nameEn: "Secondary Filament", desc: "Вторая вольфрамовая нить в двухнитевой лампе для резервирования." },
  { id: "base", name: "Цоколь", nameEn: "Base/Socket", desc: "Металлический контактный элемент для подключения лампы к патрону." },
  { id: "contacts", name: "Контакты", nameEn: "Contacts", desc: "Электрические выводы для подключения нитей накала к питанию." },
  { id: "gas", name: "Инертный газ", nameEn: "Inert Gas", desc: "Аргон или криптон — замедляет испарение вольфрама." },
  { id: "support", name: "Держатель нити", nameEn: "Filament Support", desc: "Молибденовые крючки, фиксирующие нить накала внутри колбы." },
];

const THEORY_SECTIONS = [
  { title: "Однонитевая лампа", icon: "💡", content: `Однонитевая лампа — базовый источник света в светофорных сигнальных головках. Содержит одну вольфрамовую спираль, помещённую в стеклянную колбу с инертным газом.\n\nОсновные характеристики:\n• Мощность: 60–100 Вт\n• Напряжение: 220В или 12В\n• Срок службы: ~1000 часов\n• Цветовая температура: 2700K\n• Цоколь: BA15s (одноконтактный)` },
  { title: "Двухнитевая лампа", icon: "🔆", content: `Двухнитевая лампа обеспечивает повышенную надёжность светофорного сигнала. При перегорании основной нити переключается на резервную.\n\nОсобенности:\n• Две независимые вольфрамовые спирали\n• Цоколь: BA15d (двухконтактный)\n• Автоматическое переключение\n• Увеличенный ресурс работы\n• Для ответственных перекрёстков` },
  { title: "Сравнение", icon: "⚡", content: `Параметр | Однонитевая | Двухнитевая\nНити накала: 1 | 2\nЦоколь: BA15s | BA15d\nНадёжность: Стандартная | Повышенная\nСтоимость: Низкая | Средняя\nРезервирование: Нет | Да\nСрок службы: ~1000ч | ~2000ч` },
  { title: "В светофорах", icon: "🚦", content: `Лампы используются в дорожных, железнодорожных и пешеходных светофорах. Перед лампой — цветной светофильтр.\n\nСхема подключения:\n• Питание 220В через трансформатор\n• Контроллер переключает фазы\n• Датчик контроля исправности нити\n• Двухнитевые — с автопереключением\n\nТенденции: LED-модули постепенно вытесняют лампы накаливания.` },
];

const QUIZ_QUESTIONS = [
  { q: "Какой газ заполняет колбу светофорной лампы?", options: ["Кислород", "Аргон или криптон", "Азот", "Гелий"], correct: 1, level: 1 },
  { q: "Какой тип цоколя у однонитевой лампы?", options: ["E27", "BA15s", "BA15d", "GU10"], correct: 1, level: 1 },
  { q: "Из какого материала изготовлена нить накала?", options: ["Медь", "Алюминий", "Вольфрам", "Никель"], correct: 2, level: 1 },
  { q: "Какова рабочая температура нити накала?", options: ["500K", "1200K", "2700K", "5000K"], correct: 2, level: 2 },
  { q: "Сколько контактов у цоколя двухнитевой лампы?", options: ["1", "2", "3", "4"], correct: 1, level: 2 },
  { q: "Зачем нужна вторая нить в двухнитевой лампе?", options: ["Для яркости", "Для резервирования", "Для экономии", "Для цвета"], correct: 1, level: 2 },
  { q: "Какой срок службы однонитевой лампы?", options: ["100ч", "500ч", "1000ч", "5000ч"], correct: 2, level: 3 },
  { q: "Где применяются двухнитевые лампы?", options: ["В домах", "На ответственных перекрёстках", "В фонарях", "В автомобилях"], correct: 1, level: 3 },
  { q: "Какую функцию выполняет инертный газ?", options: ["Охлаждает нить", "Замедляет испарение вольфрама", "Создаёт свечение", "Фильтрует свет"], correct: 1, level: 3 },
  { q: "Какое напряжение используется в транспортных светофорах?", options: ["5В", "12В", "48В", "380В"], correct: 1, level: 3 },
];

// ─── FONT LOADER ────────────────────────────────────────────────────
const FontLoader = () => {
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Space+Mono:wght@400;700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);
  return null;
};

const sans = `'DM Sans', -apple-system, sans-serif`;
const mono = `'Space Mono', monospace`;

// ─── TEMP COLOR ─────────────────────────────────────────────────────
const tempColor = (temp) => {
  const t = Math.min(Math.max((temp - 800) / 2200, 0), 1);
  const r = Math.round(255 * Math.min(1, t * 2));
  const g = Math.round(200 * Math.max(0, Math.min(1, (t - 0.3) * 1.5)));
  const b = Math.round(180 * Math.max(0, (t - 0.7) * 3));
  return `rgb(${r},${g},${b})`;
};

// ─── 3D SCENE ───────────────────────────────────────────────────────
function LampScene3D({ lampType, temperature, exploded }) {
  const mountRef = useRef(null);
  const meshesRef = useRef({});
  const mouseRef = useRef({ isDown: false, px: 0, py: 0 });
  const rotRef = useRef({ x: 0.3, y: 0 });
  const frameRef = useRef(0);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const w = mount.clientWidth, h = mount.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xEEEAE5);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 0.5, 4.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.6;
    renderer.shadowMap.enabled = true;
    mount.appendChild(renderer.domElement);

    // Soft studio lighting
    scene.add(new THREE.AmbientLight(0xfff5ee, 0.8));
    const key = new THREE.DirectionalLight(0xffffff, 1.0);
    key.position.set(4, 6, 5);
    key.castShadow = true;
    scene.add(key);
    const fill = new THREE.PointLight(0xe0d0c0, 0.4, 12);
    fill.position.set(-3, 2, 3);
    scene.add(fill);
    const rim = new THREE.PointLight(0xc0d8ff, 0.3, 10);
    rim.position.set(0, -2, -4);
    scene.add(rim);

    // Ground plane
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 12),
      new THREE.MeshStandardMaterial({ color: 0xddd8d2, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.8;
    ground.receiveShadow = true;
    scene.add(ground);

    const group = new THREE.Group();
    group.name = "lamp";

    // Bulb
    const bulbGeo = new THREE.SphereGeometry(0.7, 64, 64);
    bulbGeo.scale(1, 1.3, 1);
    const bulbMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, transparent: true, opacity: 0.18, roughness: 0.02,
      metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05,
      transmission: 0.92, thickness: 0.4, ior: 1.52, side: THREE.DoubleSide,
    });
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.y = 0.6;
    bulb.castShadow = true;
    group.add(bulb);
    meshesRef.current.bulb = bulb;

    // Filament helper
    const mkFilament = (color) => {
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2, metalness: 0.5, roughness: 0.3 });
      const pts = [];
      const coils = 12;
      for (let i = 0; i <= coils * 10; i++) {
        const t = i / (coils * 10);
        const a = t * coils * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * 0.06, (t - 0.5) * 0.6, Math.sin(a) * 0.06));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 200, 0.012, 8, false), mat));
      const wmtl = new THREE.MeshStandardMaterial({ color: 0x777777, metalness: 0.7, roughness: 0.3 });
      const w1 = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.6, 6), wmtl);
      w1.position.y = -0.5;
      g.add(w1);
      const w2 = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.6, 6), wmtl);
      w2.position.set(0.04, -0.5, 0);
      g.add(w2);
      return g;
    };

    const f1 = mkFilament(0xffaa44);
    f1.position.y = 0.6;
    group.add(f1);
    meshesRef.current.filament1 = f1;

    const glowMat = new THREE.MeshBasicMaterial({ color: 0xffaa44, transparent: true, opacity: 0.25 });
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), glowMat);
    glow.position.y = 0.6;
    group.add(glow);
    meshesRef.current.glow = glow;

    const f2 = mkFilament(0xff8833);
    f2.position.set(0.15, 0.55, 0);
    f2.scale.setScalar(0.7);
    f2.visible = false;
    group.add(f2);
    meshesRef.current.filament2 = f2;

    // Supports
    const sMat = new THREE.MeshStandardMaterial({ color: 0x999999, metalness: 0.8, roughness: 0.25 });
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.8, 8), sMat);
      s.position.set(Math.sin(i * 2.1) * 0.12, 0.2, Math.cos(i * 2.1) * 0.12);
      group.add(s);
    }

    // Neck
    const nk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.42, 0.4, 32),
      new THREE.MeshPhysicalMaterial({ color: 0xeeeeee, transparent: true, opacity: 0.2, roughness: 0.1, transmission: 0.8 })
    );
    nk.position.y = -0.4;
    group.add(nk);

    // Base
    const baseMat = new THREE.MeshStandardMaterial({ color: 0xb0b0b0, metalness: 0.92, roughness: 0.15 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.36, 0.5, 32), baseMat);
    base.position.y = -0.85;
    base.castShadow = true;
    group.add(base);
    meshesRef.current.base = base;

    for (let i = 0; i < 6; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.014, 8, 32), baseMat);
      r.position.y = -0.65 - i * 0.06;
      r.rotation.x = Math.PI / 2;
      group.add(r);
    }

    // Contact
    const ct = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.06, 16),
      new THREE.MeshStandardMaterial({ color: 0xccaa44, metalness: 0.95, roughness: 0.1 })
    );
    ct.position.y = -1.13;
    group.add(ct);
    meshesRef.current.contacts = ct;

    // Gas particles
    const pN = 60;
    const pGeo = new THREE.BufferGeometry();
    const pos = new Float32Array(pN * 3);
    for (let i = 0; i < pN; i++) {
      const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI, rr = Math.random() * 0.5;
      pos[i * 3] = rr * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = 0.6 + rr * Math.cos(ph) * 1.2;
      pos[i * 3 + 2] = rr * Math.sin(ph) * Math.sin(th);
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x88aadd, size: 0.018, transparent: true, opacity: 0.25 }));
    group.add(pts);
    meshesRef.current.gas = pts;

    scene.add(group);
    meshesRef.current.group = group;

    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      rotRef.current.y += 0.0015;

      const m = meshesRef.current;
      if (m.group) {
        m.group.rotation.y = rotRef.current.y;
        m.group.rotation.x = rotRef.current.x;
      }

      const t = Math.min(Math.max((temperature - 800) / 2200, 0), 1);
      const fc = new THREE.Color(Math.min(1, t * 2), Math.max(0, Math.min(1, (t - 0.3) * 1.5)) * 0.8, Math.max(0, (t - 0.7) * 3) * 0.3);
      if (m.filament1) m.filament1.children.forEach(c => { if (c.material?.emissive) { c.material.emissive.copy(fc); c.material.emissiveIntensity = 1 + t * 4; c.material.color.copy(fc); } });
      if (m.glow) { m.glow.material.color.copy(fc); m.glow.material.opacity = 0.08 + t * 0.45; m.glow.scale.setScalar(0.4 + t * 1.1 * (1 + Math.sin(Date.now() * 0.01) * 0.015)); }
      if (m.filament2) m.filament2.visible = lampType === "dual";

      const ex = exploded ? 1 : 0;
      if (m.bulb) m.bulb.position.y = 0.6 + ex * 1.5;
      if (m.base) m.base.position.y = -0.85 - ex * 1.0;
      if (m.contacts) m.contacts.position.y = -1.13 - ex * 1.5;

      if (m.gas) { const p = m.gas.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.sin(Date.now() * 0.001 + i) * 0.0004); p.needsUpdate = true; }

      renderer.render(scene, camera);
    };
    animate();

    const onDown = (e) => { mouseRef.current = { isDown: true, px: e.clientX, py: e.clientY }; };
    const onUp = () => { mouseRef.current.isDown = false; };
    const onMove = (e) => {
      if (!mouseRef.current.isDown) return;
      rotRef.current.y += (e.clientX - mouseRef.current.px) * 0.005;
      rotRef.current.x = Math.max(-1.2, Math.min(1.2, rotRef.current.x + (e.clientY - mouseRef.current.py) * 0.005));
      mouseRef.current.px = e.clientX;
      mouseRef.current.py = e.clientY;
    };

    mount.addEventListener("mousedown", onDown);
    mount.addEventListener("mouseup", onUp);
    mount.addEventListener("mousemove", onMove);
    mount.addEventListener("mouseleave", onUp);

    const onResize = () => { const nw = mount.clientWidth, nh = mount.clientHeight; camera.aspect = nw / nh; camera.updateProjectionMatrix(); renderer.setSize(nw, nh); };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frameRef.current);
      mount.removeEventListener("mousedown", onDown);
      mount.removeEventListener("mouseup", onUp);
      mount.removeEventListener("mousemove", onMove);
      mount.removeEventListener("mouseleave", onUp);
      window.removeEventListener("resize", onResize);
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "500px", borderRadius: "16px", overflow: "hidden", border: `1px solid ${C.border}`, background: C.scene }} />;
}

// ─── REUSABLE COMPONENTS ────────────────────────────────────────────
const Card = ({ children, style }) => (
  <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "16px", padding: "24px", marginBottom: "16px", ...style }}>{children}</div>
);

const SectionTitle = ({ icon, children }) => (
  <div style={{ fontFamily: sans, fontWeight: 600, fontSize: "15px", color: C.text, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
    {icon && <span style={{ fontSize: "18px" }}>{icon}</span>}
    {children}
  </div>
);

const Pill = ({ color = C.accent, children }) => (
  <span style={{ display: "inline-flex", padding: "4px 12px", borderRadius: "100px", fontSize: "11px", fontWeight: 500, fontFamily: sans, color, background: color + "14", border: `1px solid ${color}30` }}>{children}</span>
);

const Btn = ({ active, accent = C.accent, onClick, children, style }) => (
  <button onClick={onClick} style={{ padding: "8px 18px", borderRadius: "10px", border: `1.5px solid ${active ? accent : C.border}`, background: active ? accent + "12" : "transparent", color: active ? accent : C.textMid, cursor: "pointer", fontFamily: sans, fontSize: "13px", fontWeight: 500, transition: "all 0.2s", ...style }}>{children}</button>
);

const Stat = ({ value, label, color = C.accent }) => (
  <div style={{ textAlign: "center", padding: "16px 12px", background: C.panel, borderRadius: "12px", border: `1px solid ${C.border}` }}>
    <div style={{ fontFamily: mono, fontSize: "26px", fontWeight: 700, color }}>{value}</div>
    <div style={{ fontSize: "11px", color: C.textDim, fontWeight: 500, marginTop: "4px", letterSpacing: "0.3px" }}>{label}</div>
  </div>
);

const Progress = ({ pct, color = C.accent }) => (
  <div style={{ width: "100%", height: "5px", background: C.borderLight, borderRadius: "3px", overflow: "hidden" }}>
    <div style={{ width: `${Math.min(100, pct)}%`, height: "100%", background: color, borderRadius: "3px", transition: "width 0.5s ease" }} />
  </div>
);

// ─── THEORY MODULE ──────────────────────────────────────────────────
function TheoryModule() {
  const [sec, setSec] = useState(0);
  return (
    <div>
      <Card>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {THEORY_SECTIONS.map((s, i) => (
            <Btn key={i} active={i === sec} onClick={() => setSec(i)}>{s.icon} {s.title}</Btn>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle icon={THEORY_SECTIONS[sec].icon}>{THEORY_SECTIONS[sec].title}</SectionTitle>
        <div style={{ whiteSpace: "pre-wrap", color: C.textMid, lineHeight: 1.9, fontSize: "13.5px", fontFamily: sans }}>
          {THEORY_SECTIONS[sec].content}
        </div>
      </Card>

      <Card>
        <SectionTitle icon="🔩">Компоненты лампы</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "10px" }}>
          {LAMP_PARTS.map((p) => (
            <div key={p.id} style={{ padding: "14px 16px", background: C.panel, borderRadius: "12px", border: `1px solid ${C.borderLight}` }}>
              <div style={{ fontWeight: 600, fontSize: "13px", color: C.text, marginBottom: "2px" }}>{p.name}</div>
              <div style={{ fontSize: "11px", color: C.textDim, marginBottom: "6px" }}>{p.nameEn}</div>
              <div style={{ fontSize: "12.5px", color: C.textMid, lineHeight: 1.6 }}>{p.desc}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle icon="🎯">Уровни обучения — Таксономия Блума</SectionTitle>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {[
            { l: "Запоминание", c: C.green, d: "Теория и факты" },
            { l: "Понимание", c: C.blue, d: "3D визуализация" },
            { l: "Применение", c: C.yellow, d: "Интерактивная сборка" },
            { l: "Анализ", c: C.accent, d: "Сравнение типов" },
            { l: "Оценка", c: C.red, d: "Тестирование" },
          ].map((b, i) => (
            <div key={i} style={{ padding: "10px 16px", borderRadius: "12px", background: b.c + "0c", border: `1px solid ${b.c}28` }}>
              <div style={{ fontWeight: 600, fontSize: "12px", color: b.c }}>{b.l}</div>
              <div style={{ fontSize: "11px", color: C.textDim, marginTop: "2px" }}>{b.d}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── 3D LAB MODULE ──────────────────────────────────────────────────
function Lab3DModule() {
  const [lampType, setLampType] = useState("single");
  const [temperature, setTemperature] = useState(2700);
  const [exploded, setExploded] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);

  const calc = useMemo(() => {
    const V = 220, P = 60 + (temperature - 800) / 2200 * 40, I = P / V;
    return { V, P: P.toFixed(1), I: I.toFixed(3), R: (V / I).toFixed(1) };
  }, [temperature]);

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <div style={{ position: "relative" }}>
          <LampScene3D lampType={lampType} temperature={temperature} exploded={exploded} />
          <div style={{ position: "absolute", bottom: "14px", left: "14px", display: "flex", gap: "6px", zIndex: 10 }}>
            <Btn active={lampType === "single"} onClick={() => setLampType("single")}>Однонитевая</Btn>
            <Btn active={lampType === "dual"} onClick={() => setLampType("dual")}>Двухнитевая</Btn>
            <Btn active={exploded} accent={C.accent} onClick={() => setExploded(!exploded)}>{exploded ? "Собрать" : "Разобрать"}</Btn>
          </div>
          <div style={{ position: "absolute", top: "14px", right: "14px", zIndex: 10 }}>
            <Pill color={C.textDim}>Вращайте мышью</Pill>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <Card style={{ marginBottom: 0 }}>
            <SectionTitle icon="🌡️">Температура нити</SectionTitle>
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "14px" }}>
              <span style={{ fontFamily: mono, fontSize: "34px", fontWeight: 700, color: tempColor(temperature) }}>{temperature}K</span>
              <div style={{ width: "18px", height: "18px", borderRadius: "50%", background: tempColor(temperature), boxShadow: `0 0 12px ${tempColor(temperature)}88` }} />
            </div>
            <input type="range" min="800" max="3000" step="50" value={temperature} onChange={(e) => setTemperature(+e.target.value)}
              style={{ width: "100%", accentColor: C.accent, height: "4px" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: C.textDim, marginTop: "6px" }}>
              <span>800K</span><span>1500K</span><span>3000K</span>
            </div>
          </Card>

          <Card style={{ marginBottom: 0 }}>
            <SectionTitle icon="⚡">Электрические параметры</SectionTitle>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <Stat value={calc.V} label="Напряжение (В)" color={C.blue} />
              <Stat value={calc.P} label="Мощность (Вт)" color={C.accent} />
              <Stat value={calc.I} label="Ток (А)" color={C.yellow} />
              <Stat value={calc.R} label="Сопротивление (Ом)" color={C.green} />
            </div>
          </Card>

          <Card style={{ marginBottom: 0 }}>
            <SectionTitle icon={lampType === "single" ? "💡" : "🔆"}>
              {lampType === "single" ? "Однонитевая лампа" : "Двухнитевая лампа"}
            </SectionTitle>
            <p style={{ fontSize: "13px", color: C.textMid, lineHeight: 1.7, margin: "0 0 12px" }}>
              {lampType === "single"
                ? "Базовая конструкция с одной вольфрамовой нитью. Цоколь BA15s. Для второстепенных перекрёстков."
                : "Две независимые нити. Цоколь BA15d. Резервирование на ответственных перекрёстках."}
            </p>
            <div style={{ display: "flex", gap: "6px" }}>
              <Pill color={C.blue}>Цоколь: {lampType === "single" ? "BA15s" : "BA15d"}</Pill>
              <Pill color={C.accent}>Нити: {lampType === "single" ? "1" : "2"}</Pill>
              <Pill color={C.green}>Мощность: {lampType === "single" ? "60Вт" : "60+60Вт"}</Pill>
            </div>
          </Card>
        </div>
      </div>

      <Card style={{ marginTop: "16px" }}>
        <SectionTitle icon="🔩">Компоненты</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: "8px" }}>
          {LAMP_PARTS.filter(p => lampType === "dual" || p.id !== "filament2").map((p) => (
            <div key={p.id} onClick={() => setSelectedPart(p)}
              style={{ padding: "12px 14px", background: selectedPart?.id === p.id ? C.accentSoft : C.panel, border: `1px solid ${selectedPart?.id === p.id ? C.accent + "44" : C.borderLight}`, borderRadius: "10px", cursor: "pointer", transition: "all 0.2s" }}>
              <div style={{ fontWeight: 600, fontSize: "12px", color: selectedPart?.id === p.id ? C.accent : C.text }}>{p.name}</div>
              <div style={{ fontSize: "10px", color: C.textDim }}>{p.nameEn}</div>
            </div>
          ))}
        </div>
        {selectedPart && (
          <div style={{ marginTop: "14px", padding: "16px", background: C.panel, borderRadius: "12px", borderLeft: `3px solid ${C.accent}` }}>
            <div style={{ fontWeight: 600, fontSize: "14px", color: C.accent, marginBottom: "6px" }}>{selectedPart.name}</div>
            <div style={{ fontSize: "13px", color: C.textMid, lineHeight: 1.7 }}>{selectedPart.desc}</div>
          </div>
        )}
      </Card>
    </div>
  );
}

// ─── PRACTICE MODULE ────────────────────────────────────────────────
function PracticeModule({ onScoreUpdate }) {
  const [score, setScore] = useState(0);
  const [errors, setErrors] = useState(0);
  const [identified, setIdentified] = useState([]);
  const [selected, setSelected] = useState(null);
  const [matchRes, setMatchRes] = useState({});
  const [timer, setTimer] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const done = identified.length === LAMP_PARTS.length;
  useEffect(() => { if (done) { clearInterval(timerRef.current); onScoreUpdate?.({ practice: score, errors, time: timer }); } }, [done]);

  const handleMatch = (partId, slotId) => {
    if (partId === slotId) {
      setScore(s => s + 15); setMatchRes(p => ({ ...p, [slotId]: "ok" })); setIdentified(p => [...p, partId]);
    } else {
      setErrors(e => e + 1); setMatchRes(p => ({ ...p, [slotId]: "err" }));
      setTimeout(() => setMatchRes(p => ({ ...p, [slotId]: null })), 800);
    }
  };

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const parts = useMemo(() => [...LAMP_PARTS].sort(() => Math.random() - 0.5), []);

  return (
    <div>
      <Card style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div>
            <div style={{ fontSize: "11px", color: C.textDim, fontWeight: 500 }}>Прогресс</div>
            <span style={{ fontFamily: mono, fontSize: "20px", fontWeight: 700, color: C.accent }}>{identified.length}/{LAMP_PARTS.length}</span>
          </div>
          <div style={{ width: "180px" }}><Progress pct={identified.length / LAMP_PARTS.length * 100} /></div>
        </div>
        <div style={{ display: "flex", gap: "20px" }}>
          <div style={{ textAlign: "center" }}><div style={{ fontFamily: mono, fontSize: "22px", fontWeight: 700, color: C.text }}>{fmt(timer)}</div><div style={{ fontSize: "10px", color: C.textDim }}>Время</div></div>
          <div style={{ textAlign: "center" }}><div style={{ fontFamily: mono, fontSize: "22px", fontWeight: 700, color: C.green }}>{score}</div><div style={{ fontSize: "10px", color: C.textDim }}>Баллы</div></div>
          <div style={{ textAlign: "center" }}><div style={{ fontFamily: mono, fontSize: "22px", fontWeight: 700, color: C.red }}>{errors}</div><div style={{ fontSize: "10px", color: C.textDim }}>Ошибки</div></div>
        </div>
      </Card>

      {done ? (
        <Card style={{ textAlign: "center", padding: "48px" }}>
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>🎉</div>
          <div style={{ fontFamily: sans, fontWeight: 700, fontSize: "22px", color: C.green }}>Практика завершена!</div>
          <p style={{ color: C.textMid, margin: "8px 0 20px" }}>{score} баллов за {fmt(timer)}</p>
          {score >= 90 && <Pill color={C.yellow}>🏆 Отличный результат</Pill>}
        </Card>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <Card style={{ marginBottom: 0 }}>
            <SectionTitle icon="📦">Компоненты</SectionTitle>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {parts.filter(p => !identified.includes(p.id)).map(p => (
                <div key={p.id} draggable onDragStart={e => e.dataTransfer.setData("partId", p.id)}
                  onClick={() => setSelected(prev => prev === p.id ? null : p.id)}
                  style={{ padding: "11px 14px", background: selected === p.id ? C.accentSoft : C.panel, border: `1.5px solid ${selected === p.id ? C.accent + "55" : C.borderLight}`, borderRadius: "10px", cursor: "grab", transition: "all 0.15s" }}>
                  <div style={{ fontWeight: 500, fontSize: "12.5px", color: C.text }}>{p.name}</div>
                  <div style={{ fontSize: "10px", color: C.textDim }}>{p.nameEn}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card style={{ marginBottom: 0 }}>
            <SectionTitle icon="🎯">Позиции в лампе</SectionTitle>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {LAMP_PARTS.map(slot => (
                <div key={slot.id}
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => { e.preventDefault(); handleMatch(e.dataTransfer.getData("partId"), slot.id); }}
                  onClick={() => { if (selected) { handleMatch(selected, slot.id); setSelected(null); } }}
                  style={{
                    padding: "11px 14px", borderRadius: "10px", transition: "all 0.2s",
                    background: identified.includes(slot.id) ? C.greenSoft : matchRes[slot.id] === "err" ? C.redSoft : C.panel,
                    border: `1.5px dashed ${identified.includes(slot.id) ? C.green : matchRes[slot.id] === "err" ? C.red : C.borderLight}`,
                  }}>
                  {identified.includes(slot.id) ? (
                    <span style={{ fontWeight: 500, fontSize: "12.5px", color: C.green }}>✓ {slot.name}</span>
                  ) : (
                    <span style={{ fontSize: "12px", color: C.textDim }}>{slot.nameEn}</span>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ─── QUIZ MODULE ────────────────────────────────────────────────────
function QuizModule({ onScoreUpdate }) {
  const [cur, setCur] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [sel, setSel] = useState(null);
  const [showRes, setShowRes] = useState(false);
  const [done, setDone] = useState(false);
  const [timer, setTimer] = useState(0);

  useEffect(() => { if (done) return; const id = setInterval(() => setTimer(t => t + 1), 1000); return () => clearInterval(id); }, [done]);

  const handleAnswer = (idx) => {
    if (showRes) return;
    setSel(idx);
    setShowRes(true);
    const ok = idx === QUIZ_QUESTIONS[cur].correct;
    const newAnswers = [...answers, { q: cur, sel: idx, ok }];
    setAnswers(newAnswers);
    setTimeout(() => {
      if (cur < QUIZ_QUESTIONS.length - 1) { setCur(c => c + 1); setSel(null); setShowRes(false); }
      else { setDone(true); onScoreUpdate?.({ quiz: newAnswers.filter(a => a.ok).length * 10 }); }
    }, 1200);
  };

  const correct = answers.filter(a => a.ok).length;
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  if (done) {
    const pct = (correct / QUIZ_QUESTIONS.length) * 100;
    return (
      <div>
        <Card style={{ textAlign: "center", padding: "48px" }}>
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>{pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📚"}</div>
          <div style={{ fontFamily: mono, fontSize: "32px", fontWeight: 700, color: pct >= 80 ? C.green : pct >= 60 ? C.yellow : C.red }}>
            {correct}/{QUIZ_QUESTIONS.length}
          </div>
          <p style={{ color: C.textDim, margin: "8px 0 20px" }}>Время: {fmt(timer)}</p>
          <div style={{ display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" }}>
            {pct === 100 && <Pill color={C.yellow}>🏅 Перфекционист</Pill>}
            {pct >= 80 && <Pill color={C.green}>🎯 Эксперт</Pill>}
            {timer < 120 && <Pill color={C.blue}>⚡ Быстрый ум</Pill>}
          </div>
        </Card>

        <Card>
          <SectionTitle icon="📋">Обзор ответов</SectionTitle>
          {answers.map((a, i) => (
            <div key={i} style={{ padding: "12px 14px", marginBottom: "6px", background: a.ok ? C.greenSoft : C.redSoft, borderRadius: "10px", border: `1px solid ${a.ok ? C.green + "30" : C.red + "30"}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ color: a.ok ? C.green : C.red, fontWeight: 700 }}>{a.ok ? "✓" : "✗"}</span>
                <span style={{ fontSize: "13px", color: C.text }}>{QUIZ_QUESTIONS[i].q}</span>
              </div>
              {!a.ok && <div style={{ fontSize: "12px", color: C.green, marginLeft: "22px", marginTop: "4px" }}>Ответ: {QUIZ_QUESTIONS[i].options[QUIZ_QUESTIONS[i].correct]}</div>}
            </div>
          ))}
        </Card>

        <div style={{ textAlign: "center", marginTop: "12px" }}>
          <Btn active accent={C.accent} onClick={() => { setCur(0); setAnswers([]); setSel(null); setShowRes(false); setDone(false); setTimer(0); }}>Пройти заново</Btn>
        </div>
      </div>
    );
  }

  const q = QUIZ_QUESTIONS[cur];
  const lvlColor = q.level === 1 ? C.green : q.level === 2 ? C.yellow : C.red;

  return (
    <div>
      <Card style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 24px" }}>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <Pill color={C.accent}>Вопрос {cur + 1}/{QUIZ_QUESTIONS.length}</Pill>
          <Pill color={lvlColor}>Уровень {q.level}</Pill>
        </div>
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <span style={{ fontFamily: mono, fontWeight: 700, color: C.text }}>{fmt(timer)}</span>
          <span style={{ fontFamily: mono, fontWeight: 700, color: C.green }}>{correct} ✓</span>
        </div>
      </Card>

      <div style={{ marginBottom: "16px" }}><Progress pct={(cur / QUIZ_QUESTIONS.length) * 100} /></div>

      <Card style={{ padding: "32px" }}>
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: "17px", color: C.text, marginBottom: "24px", lineHeight: 1.6 }}>{q.q}</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          {q.options.map((opt, i) => {
            let bg = C.panel, border = C.borderLight, color = C.text;
            if (showRes) {
              if (i === q.correct) { bg = C.greenSoft; border = C.green; color = C.green; }
              else if (i === sel) { bg = C.redSoft; border = C.red; color = C.red; }
            }
            return (
              <button key={i} onClick={() => handleAnswer(i)}
                style={{ padding: "16px 18px", background: bg, border: `1.5px solid ${border}`, borderRadius: "12px", color, cursor: showRes ? "default" : "pointer", fontFamily: sans, fontSize: "13.5px", fontWeight: 500, textAlign: "left", transition: "all 0.2s", display: "flex", gap: "10px", alignItems: "center" }}>
                <span style={{ fontWeight: 700, fontSize: "14px", opacity: 0.35, minWidth: "18px" }}>{String.fromCharCode(65 + i)}</span>
                {opt}
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

// ─── ANALYTICS MODULE ───────────────────────────────────────────────
function AnalyticsModule({ scores }) {
  const { quiz = 0, practice = 0, errors = 0, time = 0 } = scores;
  const timeScore = Math.max(0, 20 - Math.floor(time / 30));
  const final = (quiz * 0.4 + practice * 0.4 + timeScore).toFixed(1);
  const fv = parseFloat(final);

  const students = [
    { name: "Козлова Е.", final: 96 },
    { name: "Петрова М.", final: 82 },
    { name: "Иванов А.", final: 78 },
    { name: "Сидоров К.", final: 75 },
    { name: "Вы", final: fv },
  ].sort((a, b) => b.final - a.final);

  const barData = [
    { label: "Тест", value: quiz, color: C.blue },
    { label: "Практика", value: practice, color: C.accent },
    { label: "Время", value: timeScore, color: C.green },
    { label: "Ошибки", value: errors * 5, color: C.red },
  ];
  const maxBar = Math.max(...barData.map(d => d.value), 1);

  return (
    <div>
      <Card style={{ textAlign: "center", padding: "40px" }}>
        <div style={{ fontSize: "12px", color: C.textDim, fontWeight: 500, letterSpacing: "1px", marginBottom: "8px" }}>ИТОГОВЫЙ БАЛЛ</div>
        <div style={{ fontFamily: mono, fontSize: "64px", fontWeight: 700, color: fv >= 70 ? C.green : fv >= 50 ? C.yellow : C.red }}>{final}</div>
        <p style={{ fontSize: "12px", color: C.textDim, marginTop: "8px" }}>(Тест × 0.4) + (Практика × 0.4) + (Время × 0.2)</p>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginBottom: "16px" }}>
        <Stat value={quiz} label="Тест" color={C.blue} />
        <Stat value={practice} label="Практика" color={C.accent} />
        <Stat value={timeScore} label="Время (бонус)" color={C.green} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <Card style={{ marginBottom: 0 }}>
          <SectionTitle icon="📊">Распределение баллов</SectionTitle>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "16px", height: "150px", padding: "0 4px" }}>
            {barData.map((d, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                <span style={{ fontSize: "13px", fontFamily: mono, fontWeight: 700, color: d.color }}>{d.value}</span>
                <div style={{ width: "100%", height: `${(d.value / maxBar) * 110}px`, background: d.color + "22", borderRadius: "8px 8px 4px 4px", border: `1px solid ${d.color}30`, transition: "height 0.5s", minHeight: "4px" }} />
                <span style={{ fontSize: "10px", color: C.textDim }}>{d.label}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card style={{ marginBottom: 0 }}>
          <SectionTitle icon="🏆">Рейтинг</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {students.map((s, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: s.name === "Вы" ? C.accentSoft : C.panel, borderRadius: "10px", border: `1px solid ${s.name === "Вы" ? C.accent + "33" : C.borderLight}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ fontSize: "14px", width: "22px" }}>{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}</span>
                  <span style={{ fontSize: "13px", fontWeight: s.name === "Вы" ? 600 : 400, color: s.name === "Вы" ? C.accent : C.text }}>{s.name}</span>
                </div>
                <span style={{ fontFamily: mono, fontWeight: 700, fontSize: "14px", color: C.text }}>{s.final}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card style={{ marginTop: "16px" }}>
        <SectionTitle icon="🔥">Тепловая карта ошибок</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "8px" }}>
          {["Колба", "Нити", "Цоколь", "Газ", "Контакты", "Типы", "Мощность", "Напряжение", "Применение", "Безопасность"].map((topic, i) => {
            const h = [0.2, 0.7, 0.3, 0.5, 0.1, 0.8, 0.4, 0.6, 0.25, 0.15][i];
            const r = Math.round(220 * h), g = Math.round(180 * (1 - h));
            return (
              <div key={i} style={{ padding: "12px 8px", borderRadius: "10px", textAlign: "center", background: `rgba(${r}, ${g}, 60, 0.08)`, border: `1px solid rgba(${r}, ${g}, 60, 0.18)` }}>
                <div style={{ fontSize: "11px", color: C.textMid, marginBottom: "4px" }}>{topic}</div>
                <div style={{ fontFamily: mono, fontSize: "16px", fontWeight: 700, color: `rgb(${r}, ${g}, 60)` }}>{Math.round(h * 100)}%</div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card>
        <SectionTitle icon="🎮">Достижения</SectionTitle>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {[
            { icon: "🎯", name: "Первый тест", on: quiz > 0 },
            { icon: "🔧", name: "Практик", on: practice > 0 },
            { icon: "💯", name: "Перфекционист", on: quiz === 100 },
            { icon: "⚡", name: "Быстрый ум", on: time < 120 && time > 0 },
            { icon: "🏆", name: "Эксперт", on: fv >= 80 },
            { icon: "🔬", name: "Исследователь", on: true },
          ].map((a, i) => (
            <div key={i} style={{ padding: "12px 18px", borderRadius: "12px", background: a.on ? C.accentSoft : C.panel, border: `1px solid ${a.on ? C.accent + "30" : C.borderLight}`, opacity: a.on ? 1 : 0.35, textAlign: "center", minWidth: "90px" }}>
              <div style={{ fontSize: "22px", marginBottom: "4px" }}>{a.icon}</div>
              <div style={{ fontSize: "11px", fontWeight: 600, color: a.on ? C.accent : C.textDim }}>{a.name}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── MAIN APP ───────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("theory");
  const [scores, setScores] = useState({ quiz: 0, practice: 0, errors: 0, time: 0 });

  const tabs = [
    { id: "theory", label: "Теория", icon: "📖" },
    { id: "lab3d", label: "3D Лаборатория", icon: "🔬" },
    { id: "practice", label: "Практика", icon: "🧪" },
    { id: "quiz", label: "Тест", icon: "📝" },
    { id: "analytics", label: "Аналитика", icon: "📊" },
  ];

  return (
    <div style={{ background: C.bg, color: C.text, fontFamily: sans, minHeight: "100vh", fontSize: "13px", lineHeight: 1.6 }}>
      <FontLoader />

      {/* Nav */}
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 28px", background: C.card, borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ fontWeight: 700, fontSize: "15px", color: C.text, letterSpacing: "-0.3px", display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "20px" }}>🚦</span>
          Светофорная лампа
          <span style={{ fontSize: "11px", fontWeight: 400, color: C.textDim, marginLeft: "4px" }}>3D Lab</span>
        </div>
        <div style={{ display: "flex", gap: "4px" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{
                padding: "7px 16px", border: `1.5px solid ${tab === t.id ? C.accent : "transparent"}`,
                borderRadius: "10px", background: tab === t.id ? C.accentSoft : "transparent",
                color: tab === t.id ? C.accent : C.textMid, cursor: "pointer", fontFamily: sans,
                fontSize: "12.5px", fontWeight: 500, transition: "all 0.2s",
              }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </nav>

      <main style={{ maxWidth: "1360px", margin: "0 auto", padding: "24px" }}>
        {tab === "theory" && <TheoryModule />}
        {tab === "lab3d" && <Lab3DModule />}
        {tab === "practice" && <PracticeModule onScoreUpdate={d => setScores(p => ({ ...p, ...d }))} />}
        {tab === "quiz" && <QuizModule onScoreUpdate={d => setScores(p => ({ ...p, ...d }))} />}
        {tab === "analytics" && <AnalyticsModule scores={scores} />}
      </main>

      <footer style={{ textAlign: "center", padding: "24px", borderTop: `1px solid ${C.border}`, color: C.textDim, fontSize: "11px" }}>
        STEM Laboratory — Конструкция светофорной лампы © 2026
      </footer>
    </div>
  );
}
