"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "./lib/supabase";
import { Search, PlusCircle, FileText, User, Mic, Heart, AlertTriangle, Phone, Sparkles, LogOut, Award, X, CheckCircle2, QrCode, MapPin } from "lucide-react";

const MUNICIPIOS = ["Yopal", "Aguazul", "Maní", "Tauramena"];
const TIPOS_A = ["Habitación", "Casa", "Apartamento"];
const TIPOS_V = ["Casa", "Apartamento", "Finca", "Lote"];
const EXTRAS_U = ["Aire acondicionado", "Mascotas permitidas", "Zona de ropas", "Amoblada", "Tanque de agua", "Balcón"];
const EXTRAS_R = ["Agua propia / Aljibe", "Pastos / Potreros", "Corral / Galpón", "Cerca a vía", "Esquinero / Plano"];

const MUESTRAS = [
  { id: "m1", operacion: "Arriendo", tipo_inmueble: "Casa", municipio: "Yopal", barrio: "El Nogal", titulo: "Casa en arriendo en Yopal (El Nogal) - 3 Hab / 2 Baños", descripcion: "Casa en arriendo ubicada en Yopal, sector El Nogal. 3 habitaciones y 2 baños. Patio (Sí), Cocina (Sí), Sala (Sí), Comedor (Sí). Parqueadero: Carro.", precio: 1250000, whatsapp_contacto: "3100000001", habitaciones: 3, banos: 2, parqueadero: "Carro", fotos: ["https://unsplash.com"], perfiles: { insignia_oro: true } },
  { id: "m2", operacion: "Arriendo", tipo_inmueble: "Apartamento", municipio: "Aguazul", barrio: "Centro", titulo: "Apartamento en arriendo en Aguazul (Centro) - 2 Hab / 2 Baños", descripcion: "Apartamento en 2do piso en Centro, Aguazul. 2 habitaciones, 2 baños, Cocina (Sí), Sala (Sí), Comedor (Sí). Parqueadero: Moto.", precio: 750000, whatsapp_contacto: "3100000002", habitaciones: 2, banos: 2, parqueadero: "Moto", fotos: ["https://unsplash.com"], perfiles: { insignia_oro: true } },
  { id: "m3", operacion: "Arriendo", tipo_inmueble: "Habitación", es_hotel_mensual: true, municipio: "Maní", barrio: "La Esperanza", titulo: "Habitación Mensual Hotel en arriendo en Maní - 1 Hab / 1 Baño", descripcion: "Habitación tarifa mensual para trabajadores o contratistas en La Esperanza, Maní. Baño privado y servicios incluidos.", precio: 420000, whatsapp_contacto: "3100000003", habitaciones: 1, banos: 1, parqueadero: "Moto", fotos: ["https://unsplash.com"], perfiles: { insignia_oro: false } },
  { id: "m4", operacion: "Venta", tipo_inmueble: "Finca", municipio: "Tauramena", barrio: "Paso Cusiana", titulo: "Finca en venta en Tauramena (Paso Cusiana) - 15 ha", descripcion: "Finca en venta ubicada en Tauramena, vereda Paso Cusiana con 15 hectáreas, 3 habitaciones, 2 baños y Cocina (Sí).", precio: 380000000, whatsapp_contacto: "3100000004", habitaciones: 3, banos: 2, parqueadero: "Carro", fotos: ["https://unsplash.com"], perfiles: { insignia_oro: true } },
  { id: "m5", operacion: "Venta", tipo_inmueble: "Lote", municipio: "Yopal", barrio: "La Niata", titulo: "Lote en venta en Yopal (La Niata) - 120 m²", descripcion: "Lote en venta en Yopal, sector La Niata de 120 m². Servicios instalados y escritura al día.", precio: 65000000, whatsapp_contacto: "3100000005", habitaciones: 0, banos: 0, parqueadero: "No", fotos: ["https://unsplash.com"], perfiles: { insignia_oro: true } }
];

export default function Home() {
  const [tab, setTab] = useState("explorar");
  const [session, setSession] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [inmuebles, setInmuebles] = useState([]);
  const [favoritos, setFavoritos] = useState([]);
  const [detalle, setDetalle] = useState(null);

  const [fOp, setFOp] = useState("Arriendo");
  const [fMun, setFMun] = useState("Yopal");
  const [fTipo, setFTipo] = useState("Casa");
  const [fHab, setFHab] = useState(0);
  const [fOrden, setFOrden] = useState("menor");
  const [voz, setVoz] = useState("");
  const [alertaTel, setAlertaTel] = useState("");
  const [alertaOk, setAlertaOk] = useState(false);

  const [op, setOp] = useState("Arriendo");
  const [tipo, setTipo] = useState("Casa");
  const [hotel, setHotel] = useState(false);
  const [mun, setMun] = useState("Yopal");
  const [barrio, setBarrio] = useState("");
  const [dir, setDir] = useState("");
  const [precio, setPrecio] = useState("1250000");
  const [tel, setTel] = useState("");
  const [hab, setHab] = useState(3);
  const [banos, setBanos] = useState(2);
  const [piso, setPiso] = useState(1);
  const [ha, setHa] = useState("");
  const [areaLote, setAreaLote] = useState("");
  const [patio, setPatio] = useState(true);
  const [cocina, setCocina] = useState(true);
  const [sala, setSala] = useState(true);
  const [comedor, setComedor] = useState(true);
  const [parq, setParq] = useState("Carro");
  const [serv, setServ] = useState("Incluidos en precio");
  const [contrato, setContrato] = useState("12 meses");
  const [extras, setExtras] = useState([]);
  const [mas, setMas] = useState(false);
  const [manual, setManual] = useState(false);
  const [titM, setTitM] = useState("");
  const [descM, setDescM] = useState("");
  const [fotos, setFotos] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [creado, setCreado] = useState(null);
  const [authModo, setAuthModo] = useState("login");
  const [authNombre, setAuthNombre] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authWhatsapp, setAuthWhatsapp] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [authMsg, setAuthMsg] = useState("");

  const [itemContrato, setItemContrato] = useState(null);
  const [cDir, setCDir] = useState("");
  const [cDueno, setCDueno] = useState("");
  const [cDuenoCC, setCDuenoCC] = useState("");
  const [cCliente, setCCliente] = useState("");
  const [cClienteCC, setCClienteCC] = useState("");
  const [cFecha, setCFecha] = useState("");

  const fmt = (n) => "$" + Number(n || 0).toLocaleString("es-CO");

  useEffect(() => {
    cargar();
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) cargarPerfil(session.user.id);
    });
    const { data: l } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (s?.user) cargarPerfil(s.user.id);
      else setPerfil(null);
    });
    return () => l.subscription.unsubscribe();
  }, []);

  async function cargarPerfil(id) {
    const { data } = await supabase.from("perfiles").select("*").eq("id", id).single();
    if (data) { setPerfil(data); if (data.whatsapp) setTel(data.whatsapp); if (data.nombre) setCDueno(data.nombre); }
  }

  async function cargar() {
    const { data } = await supabase.from("inmuebles").select("*, perfiles(nombre, insignia_oro)").order("creado_en", { ascending: false });
    if (data) setInmuebles(data);
  }

  const titAuto = tipo === "Lote"
    ? `Lote en venta en ${mun}${barrio ? " (" + barrio + ")" : ""}${areaLote ? " - " + areaLote : ""}`
    : tipo === "Finca"
    ? `Finca en venta en ${mun}${barrio ? " (" + barrio + ")" : ""}${ha ? " - " + ha + " ha" : ""}`
    : `${hotel && tipo === "Habitación" ? "Habitación Mensual Hotel" : tipo} en ${op.toLowerCase()} en ${mun}${barrio ? " (" + barrio + ")" : ""} - ${hab} Hab / ${banos} Baños`;
  const descAuto = () => {
    if (tipo === "Lote") {
      return `Lote en venta ubicado en ${mun}${barrio ? ", sector " + barrio : ""}${areaLote ? ", con área de " + areaLote : ""}. Servicios: ${serv.toLowerCase()}. Documentación: ${contrato}.${extras.length ? " Características: " + extras.join(", ") + "." : ""}`;
    }
    if (tipo === "Finca") {
      return `Finca en venta ubicada en ${mun}${barrio ? ", vereda " + barrio : ""}${ha ? " con extensión de " + ha + " hectáreas" : ""}. Cuenta con ${hab} habitaciones, ${banos} baños, Cocina (${cocina ? "Sí" : "No"}) y parqueadero para ${parq.toLowerCase()}. Servicios: ${serv.toLowerCase()}. Documentación: ${contrato}.${extras.length ? " Extras: " + extras.join(", ") + "." : ""}`;
    }
    const base = `${hotel && tipo === "Habitación" ? "Habitación mensual hotel/residencia" : tipo} en ${op.toLowerCase()} en ${mun}${barrio ? ", sector " + barrio : ""}. `;
    const esp = (tipo === "Casa" || tipo === "Apartamento")
      ? `Ofrece ${hab} habitaciones y ${banos} baños${tipo === "Apartamento" ? ` (Piso ${piso})` : ""}. Áreas comunes: ${tipo === "Casa" ? `Patio (${patio ? "Sí" : "No"}), ` : ""}Cocina (${cocina ? "Sí" : "No"}), Sala (${sala ? "Sí" : "No"}), Comedor (${comedor ? "Sí" : "No"}). `
      : `Cuenta con ${hab} habitación(es) y ${banos} baño(s). `;
    const cond = `Parqueadero: ${parq}. Servicios: ${serv.toLowerCase()}. ${op === "Arriendo" ? `Contrato: ${hotel ? "Por mes" : contrato}.` : `Documentos: ${contrato}.`}`;
    return base + esp + cond + (extras.length ? ` Extras: ${extras.join(", ")}.` : "");
  };

  function buscarVoz() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert("Usa los filtros superiores en este navegador.");
    const r = new SR();
    r.lang = "es-CO";
    r.onresult = (e) => {
      const t = e.results[0][0].transcript.toLowerCase();
      setVoz(t);
      if (t.includes("venta")) setFOp("Venta");
      if (t.includes("arriendo")) setFOp("Arriendo");
      MUNICIPIOS.forEach((m) => { if (t.includes(m.toLowerCase())) setFMun(m); });
    };
    r.start();
  }

  async function publicar(e) {
    e.preventDefault();
    if (!session) { alert("Inicia sesión para publicar."); return setTab("cuenta"); }
    if (!precio || Number(precio) < 50000) return alert("Ingresa un valor válido (mínimo $50.000).");
    setEnviando(true);
    const urls = [];
    for (let i = 0; i < Math.min(3, fotos.length); i++) {
      const path = `${session.user.id}/${Date.now()}_${i}.jpg`;
      const { error } = await supabase.storage.from("fotos-inmuebles").upload(path, fotos[i]);
      if (!error) urls.push(supabase.storage.from("fotos-inmuebles").getPublicUrl(path).data.publicUrl);
    }
    const { data, error } = await supabase.from("inmuebles").insert([{
      usuario_id: session.user.id, operacion: op, tipo_inmueble: tipo, es_hotel_mensual: tipo === "Habitación" ? hotel : false,
      municipio: mun, barrio: barrio.trim() || "Zona Central", direccion_privada: dir.trim(),
      titulo: manual && titM.trim() ? titM.trim() : titAuto,
      descripcion: manual && descM.trim() ? descM.trim() : descAuto(),
      precio: Number(precio), whatsapp_contacto: tel.replace(/\D/g, ""),
      habitaciones: tipo === "Lote" ? 0 : hab, banos: tipo === "Lote" ? 0 : banos,
      piso: tipo === "Apartamento" ? piso : null, hectareas: tipo === "Finca" ? Number(ha || 0) : null,
      parqueadero: tipo === "Lote" ? "No" : parq, patio, cocina, sala, comedor, servicios: serv,
      termino_contrato: hotel ? "Por mes" : contrato, extras, fotos: urls
    }]).select().single();
    setEnviando(false);
    if (error) return alert(error.message);
    setCreado(data); setBarrio(""); setDir(""); setFotos([]); cargar();
  }
  async function handleAuth(e) {
    e.preventDefault();
    if (authModo === "registro") {
      const { error } = await supabase.auth.signUp({ email: authEmail, password: authPass, options: { data: { full_name: authNombre, whatsapp: authWhatsapp } } });
      setAuthMsg(error ? error.message : "¡Cuenta creada! Ya puedes entrar.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: authEmail, password: authPass });
      if (error) setAuthMsg("Correo o clave incorrectos.");
      else setTab("explorar");
    }
  }

  const baseLista = inmuebles.filter((i) => i.estado === "activo").length > 0 ? inmuebles.filter((i) => i.estado === "activo") : MUESTRAS;
  const filtrados = baseLista
    .filter((i) => i.operacion === fOp && i.municipio === fMun && i.tipo_inmueble === fTipo)
    .filter((i) => fTipo === "Lote" || (i.habitaciones || 0) >= fHab)
    .filter((i) => !voz || i.titulo.toLowerCase().includes(voz) || i.barrio.toLowerCase().includes(voz))
    .sort((a, b) => fOrden === "menor" ? a.precio - b.precio : fOrden === "mayor" ? b.precio - a.precio : 0);

  const misInmuebles = session ? inmuebles.filter((i) => i.usuario_id === session.user.id) : [];

  return (
    <div className="min-h-screen pb-20 md:pb-10 bg-[#F8FAFC]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <button onClick={() => setTab("explorar")} className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#059669] text-white flex items-center justify-center font-extrabold shadow-sm">AV</div>
            <div className="text-left">
              <span className="font-extrabold text-lg tracking-tight">Arriendo<span className="text-[#059669]">y</span>Vendo</span>
              <span className="block text-[10px] font-semibold text-slate-400 -mt-1">Casanare sin intermediarios</span>
            </div>
          </button>
          <nav className="hidden md:flex items-center gap-2">
            <button onClick={() => setTab("explorar")} className={"px-3.5 py-2 rounded-xl text-sm font-bold " + (tab === "explorar" ? "bg-emerald-50 text-[#059669]" : "text-slate-600")}>Explorar</button>
            <button onClick={() => setTab("publicar")} className="px-4 py-2 rounded-xl text-sm font-bold bg-[#059669] hover:bg-[#047857] text-white shadow-sm">+ Publicar Gratis</button>
            <button onClick={() => setTab("contratos")} className={"px-3.5 py-2 rounded-xl text-sm font-bold " + (tab === "contratos" ? "bg-emerald-50 text-[#059669]" : "text-slate-600")}>Contratos</button>
            <button onClick={() => setTab("cuenta")} className="px-3.5 py-2 rounded-xl text-sm font-bold border border-slate-200">{perfil ? perfil.nombre.split(" ")[0] : "Ingresar"}</button>
          </nav>
        </div>
      </header>

      {tab === "explorar" && (
        <main className="max-w-6xl mx-auto px-4 pt-6">
          <div className="max-w-3xl mx-auto mb-6">
            <div className="flex justify-center mb-3">
              <div className="inline-flex bg-slate-200/80 p-1 rounded-full">
                {["Arriendo", "Venta"].map((x) => (
                  <button key={x} onClick={() => { setFOp(x); setFTipo("Casa"); }} className={"px-6 py-1.5 rounded-full text-xs font-extrabold transition " + (fOp === x ? "bg-[#059669] text-white shadow-sm" : "text-slate-600")}>{x}</button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl md:rounded-full border border-slate-200 shadow-md p-2 grid grid-cols-2 md:grid-cols-12 gap-2 items-center">
              <div className="md:col-span-3 px-3 py-1 border-r border-slate-100">
                <span className="block text-[10px] font-extrabold uppercase text-slate-400">Municipio</span>
                <select value={fMun} onChange={(e) => setFMun(e.target.value)} className="w-full text-xs font-bold text-[#0F172A] bg-transparent outline-none">
                  {MUNICIPIOS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="md:col-span-3 px-3 py-1 md:border-r border-slate-100">
                <span className="block text-[10px] font-extrabold uppercase text-slate-400">Tipo</span>
                <select value={fTipo} onChange={(e) => setFTipo(e.target.value)} className="w-full text-xs font-bold text-[#0F172A] bg-transparent outline-none">
                  {(fOp === "Arriendo" ? TIPOS_A : TIPOS_V).map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              {fTipo !== "Lote" && (
                <div className="md:col-span-2 px-3 py-1 border-r border-slate-100">
                  <span className="block text-[10px] font-extrabold uppercase text-slate-400">Habitaciones</span>
                  <select value={fHab} onChange={(e) => setFHab(Number(e.target.value))} className="w-full text-xs font-bold text-[#0F172A] bg-transparent outline-none">
                    <option value={0}>Cualquiera</option><option value={1}>1+ Hab</option><option value={2}>2+ Hab</option><option value={3}>3+ Hab</option>
                  </select>
                </div>
              )}
              <div className={(fTipo === "Lote" ? "col-span-2 md:col-span-4" : "md:col-span-2") + " px-3 py-1"}>
                <span className="block text-[10px] font-extrabold uppercase text-slate-400">Ordenar</span>
                <select value={fOrden} onChange={(e) => setFOrden(e.target.value)} className="w-full text-xs font-bold text-[#0F172A] bg-transparent outline-none">
                  <option value="menor">Menor precio</option><option value="mayor">Mayor precio</option><option value="recientes">Más recientes</option>
                </select>
              </div>
              <div className="col-span-2 flex items-center justify-center md:justify-end gap-2 pr-1">
                <button onClick={buscarVoz} className="w-9 h-9 rounded-full bg-emerald-50 text-[#059669] flex items-center justify-center"><Mic className="w-4 h-4" /></button>
                <div className="w-9 h-9 rounded-full bg-[#059669] text-white flex items-center justify-center"><Search className="w-4 h-4" /></div>
              </div>
            </div>
          </div>
          {filtrados.length === 0 ? (
            <div className="bg-white rounded-2xl border p-6 text-center max-w-md mx-auto">
              <Sparkles className="w-8 h-8 text-[#059669] mx-auto mb-2" />
              <h3 className="font-extrabold text-sm">Aún no hay opciones en {fMun} para {fTipo}</h3>
              {alertaOk ? <p className="text-xs text-[#059669] font-bold mt-2">¡Radar activado!</p> : (
                <form onSubmit={async (e) => { e.preventDefault(); await supabase.from("alertas_busqueda").insert([{ contacto: alertaTel, operacion: fOp, municipio: fMun }]); setAlertaOk(true); }} className="flex gap-2 mt-3">
                  <input required placeholder="Tu WhatsApp para avisarte" value={alertaTel} onChange={(e) => setAlertaTel(e.target.value)} className="flex-1 text-xs border rounded-xl px-3 py-2" />
                  <button className="bg-[#059669] text-white text-xs font-bold px-4 rounded-xl">Avisarme</button>
                </form>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtrados.map((item) => (
                <div key={item.id} onClick={() => setDetalle(item)} className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-lg transition cursor-pointer group">
                  <div className="relative h-52 bg-slate-200 overflow-hidden">
                    <img src={item.fotos?.[0] || "https://unsplash.com"} alt={item.titulo} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                    <span className="absolute top-3 left-3 bg-[#0F172A]/85 backdrop-blur text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#059669]" /> {item.municipio} · {item.barrio}
                    </span>
                    <button onClick={(e) => { e.stopPropagation(); setFavoritos(favoritos.includes(item.id) ? favoritos.filter((f) => f !== item.id) : [...favoritos, item.id]); }} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow">
                      <Heart className={"w-4 h-4 " + (favoritos.includes(item.id) ? "fill-red-500 text-red-500" : "text-slate-600")} />
                    </button>
                    <span className="absolute bottom-2.5 left-3 bg-black/60 text-white text-[10px] font-semibold px-2 py-0.5 rounded">ArriendoYVendo · {item.whatsapp_contacto}</span>
                  </div>
                  <div className="p-4">
                    <div className="flex justify-between items-center">
                      <p className="text-xl font-extrabold text-[#059669]">{fmt(item.precio)}<span className="text-xs font-normal text-slate-400">{item.operacion === "Arriendo" ? "/mes" : ""}</span></p>
                      {item.perfiles?.insignia_oro && <span className="text-[10px] font-bold bg-amber-50 text-[#D97706] border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1"><Award className="w-3 h-3" /> Oro</span>}
                    </div>
                    <h3 className="font-bold text-sm text-[#0F172A] mt-1 line-clamp-1">{item.titulo}</h3>
                    {item.tipo_inmueble !== "Lote" && (
                      <div className="flex gap-2 mt-2.5 text-[11px] font-semibold text-slate-500">
                        <span className="bg-slate-100 px-2 py-0.5 rounded-md">{item.habitaciones} Hab</span>
                        <span className="bg-slate-100 px-2 py-0.5 rounded-md">{item.banos} Baños</span>
                        <span className="bg-slate-100 px-2 py-0.5 rounded-md">Parq: {item.parqueadero}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {detalle && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-xl">
            <div className="relative h-56">
              <img src={detalle.fotos?.[0] || "https://unsplash.com"} alt="" className="w-full h-full object-cover" />
              <button onClick={() => setDetalle(null)} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white flex items-center justify-center shadow"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-[#059669]">{detalle.municipio} · {detalle.barrio}</span>
                <span className="text-xl font-black text-[#059669]">{fmt(detalle.precio)}</span>
              </div>
              <h2 className="font-extrabold text-base">{detalle.titulo}</h2>
              <p className="text-xs text-slate-600 leading-relaxed">{detalle.descripcion}</p>
              <div className="bg-red-50 border border-red-200 rounded-xl p-2.5 flex gap-2 text-[11px] text-red-900">
                <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0" />
                <span>Nunca transfieras dinero por Nequi para "apartar" sin visitar el inmueble primero.</span>
              </div>
              <a href={"https://wa.me" + detalle.whatsapp_contacto + "?text=" + encodeURIComponent("Hola, vi tu anuncio en ArriendoYVendo.com: " + detalle.titulo)} target="_blank" rel="noreferrer" className="w-full bg-[#059669] hover:bg-[#047857] text-white font-extrabold py-3 rounded-xl text-sm flex items-center justify-center gap-2">
                <Phone className="w-4 h-4" /> Contactar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
      {tab === "publicar" && (
        <main className="max-w-xl mx-auto px-4 pt-6">
          {creado ? (
            <div className="bg-white rounded-2xl border p-6 text-center space-y-3 shadow-sm">
              <CheckCircle2 className="w-12 h-12 text-[#059669] mx-auto" />
              <h2 className="text-xl font-extrabold">¡Inmueble Publicado!</h2>
              <div className="border-2 border-dashed border-[#059669] rounded-2xl p-4 bg-emerald-50/30">
                <p className="text-xs font-extrabold text-[#059669]">CARTEL CON QR PARA VENTANA</p>
                <h3 className="text-2xl font-black mt-1">SE {creado.operacion.toUpperCase()}</h3>
                <img src={"https://qrserver.com" + encodeURIComponent(window.location.origin)} alt="QR" className="mx-auto my-2 bg-white p-1 rounded" />
                <button onClick={() => window.print()} className="bg-[#0F172A] text-white text-xs font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1"><QrCode className="w-4 h-4" /> Imprimir Cartel</button>
              </div>
              <button onClick={() => setCreado(null)} className="w-full bg-[#059669] text-white font-bold py-3 rounded-xl text-sm">Publicar otro inmueble</button>
            </div>
          ) : (
            <form onSubmit={publicar} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="bg-slate-100 p-1 rounded-xl grid grid-cols-2 gap-1">
                {["Arriendo", "Venta"].map((x) => (
                  <button type="button" key={x} onClick={() => { setOp(x); setTipo("Casa"); setHotel(false); setContrato(x === "Arriendo" ? "12 meses" : "Escritura al día"); }} className={"py-2.5 rounded-lg text-xs font-extrabold transition " + (op === x ? "bg-white text-[#0F172A] shadow-sm" : "text-slate-500")}>{x}</button>
                ))}
              </div>

              <div className={"grid gap-1.5 " + (op === "Arriendo" ? "grid-cols-3" : "grid-cols-4")}>
                {(op === "Arriendo" ? TIPOS_A : TIPOS_V).map((t) => (
                  <button type="button" key={t} onClick={() => { setTipo(t); if (t !== "Habitación") setHotel(false); }} className={"py-2 rounded-xl text-xs font-bold border transition " + (tipo === t ? "bg-[#059669] text-white border-[#059669]" : "bg-white text-slate-600 border-slate-200")}>{t}</button>
                ))}
              </div>

              {op === "Arriendo" && tipo === "Habitación" && (
                <label className="flex items-center gap-2 text-xs font-bold text-[#059669] bg-emerald-50 p-2.5 rounded-xl cursor-pointer">
                  <input type="checkbox" checked={hotel} onChange={(e) => setHotel(e.target.checked)} /> Modalidad Hotel / Residencia (Tarifa mensual)
                </label>
              )}

              {tipo !== "Lote" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="block text-xs font-bold text-slate-700 mb-1">Habitaciones</span>
                    <div className="bg-slate-100 rounded-xl p-1 flex items-center justify-between">
                      <button type="button" onClick={() => setHab(Math.max(1, hab - 1))} className="w-8 h-8 rounded-lg bg-white font-bold shadow-sm">-</button>
                      <span className="font-extrabold text-sm">{hab}</span>
                      <button type="button" onClick={() => setHab(hab + 1)} className="w-8 h-8 rounded-lg bg-white font-bold shadow-sm">+</button>
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-700 mb-1">Baños</span>
                    <div className="bg-slate-100 rounded-xl p-1 flex items-center justify-between">
                      <button type="button" onClick={() => setBanos(Math.max(1, banos - 1))} className="w-8 h-8 rounded-lg bg-white font-bold shadow-sm">-</button>
                      <span className="font-extrabold text-sm">{banos}</span>
                      <button type="button" onClick={() => setBanos(banos + 1)} className="w-8 h-8 rounded-lg bg-white font-bold shadow-sm">+</button>
                    </div>
                  </div>
                </div>
              )}

              {tipo === "Apartamento" && (
                <div>
                  <span className="block text-xs font-bold text-slate-700 mb-1">Número de Piso</span>
                  <div className="bg-slate-100 rounded-xl p-1 flex items-center justify-between">
                    <button type="button" onClick={() => setPiso(Math.max(1, piso - 1))} className="w-8 h-8 rounded-lg bg-white font-bold shadow-sm">-</button>
                    <span className="font-extrabold text-sm">{piso}</span>
                    <button type="button" onClick={() => setPiso(piso + 1)} className="w-8 h-8 rounded-lg bg-white font-bold shadow-sm">+</button>
                  </div>
                </div>
              )}

              {tipo === "Finca" && (
                <div className="grid grid-cols-2 gap-3 items-end">
                  <div>
                    <span className="block text-xs font-bold text-slate-700 mb-1">Extensión en Hectáreas</span>
                    <input type="number" step="0.1" placeholder="Ej. 15" value={ha} onChange={(e) => setHa(e.target.value)} className="w-full text-xs font-semibold border border-slate-200 rounded-xl p-2.5" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-700 mb-1">¿Cocina?</span>
                    <div className="bg-slate-100 p-1 rounded-xl grid grid-cols-2 gap-1">
                      {[true, false].map((val) => (
                        <button type="button" key={String(val)} onClick={() => setCocina(val)} className={"py-1.5 rounded-lg text-xs font-bold " + (cocina === val ? "bg-white text-[#0F172A] shadow-sm" : "text-slate-500")}>{val ? "Sí" : "No"}</button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tipo === "Lote" && (
                <div>
                  <span className="block text-xs font-bold text-slate-700 mb-1">Área del Lote (m² o Hectáreas)</span>
                  <input placeholder="Ej. 120 m² o 2 Hectáreas" value={areaLote} onChange={(e) => setAreaLote(e.target.value)} className="w-full text-xs font-semibold border border-slate-200 rounded-xl p-2.5" />
                </div>
              )}

              {(tipo === "Casa" || tipo === "Apartamento") && (
                <div className={"grid gap-2 " + (tipo === "Casa" ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3")}>
                  {[
                    ...(tipo === "Casa" ? [{ l: "¿Patio?", v: patio, s: setPatio }] : []),
                    { l: "¿Cocina?", v: cocina, s: setCocina },
                    { l: "¿Sala?", v: sala, s: setSala },
                    { l: "¿Comedor?", v: comedor, s: setComedor }
                  ].map((x) => (
                    <div key={x.l}>
                      <span className="block text-[11px] font-bold text-slate-600 mb-1">{x.l}</span>
                      <div className="bg-slate-100 p-1 rounded-xl grid grid-cols-2 gap-1">
                        {[true, false].map((val) => (
                          <button type="button" key={String(val)} onClick={() => x.s(val)} className={"py-1 rounded-lg text-xs font-bold " + (x.v === val ? "bg-white text-[#0F172A] shadow-sm" : "text-slate-500")}>{val ? "Sí" : "No"}</button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="block text-xs font-bold text-slate-700 mb-1">Municipio</span>
                  <select value={mun} onChange={(e) => setMun(e.target.value)} className="w-full text-xs font-semibold border border-slate-200 rounded-xl p-2.5 bg-white">
                    {MUNICIPIOS.map((m) => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-700 mb-1">Servicios</span>
                  <select value={serv} onChange={(e) => setServ(e.target.value)} className="w-full text-xs font-semibold border border-slate-200 rounded-xl p-2.5 bg-white">
                    {op === "Arriendo" ? (
                      <>
                        <option>Incluidos en precio</option>
                        <option>No incluidos</option>
                        <option>Agua y Luz incluidos</option>
                      </>
                    ) : (
                      <>
                        <option>Todos los servicios instalados</option>
                        <option>Agua y Luz</option>
                        <option>Sin servicios</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input required placeholder={tipo === "Finca" ? "Vereda / Sector*" : "Barrio / Vereda*"} value={barrio} onChange={(e) => setBarrio(e.target.value)} className="text-xs border border-slate-200 rounded-xl p-2.5" />
                <input type="tel" required placeholder="WhatsApp de contacto*" value={tel} onChange={(e) => setTel(e.target.value)} className="text-xs border border-slate-200 rounded-xl p-2.5" />
              </div>

              {tipo !== "Lote" && (
                <div>
                  <span className="block text-xs font-bold text-slate-700 mb-1">Parqueadero</span>
                  <div className="bg-slate-100 p-1 rounded-xl grid grid-cols-3 gap-1">
                    {["Carro", "Moto", "No"].map((p) => (
                      <button type="button" key={p} onClick={() => setParq(p)} className={"py-2 rounded-lg text-xs font-bold transition " + (parq === p ? "bg-white text-[#0F172A] shadow-sm" : "text-slate-500")}>{p}</button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <span className="block text-xs font-bold text-slate-700 mb-1">{op === "Arriendo" ? "Término de contrato" : "Documentación"}</span>
                <div className={"bg-slate-100 p-1 rounded-xl grid gap-1 " + (op === "Arriendo" ? "grid-cols-3" : "grid-cols-2")}>
                  {(op === "Arriendo" ? ["6 meses", "12 meses", "Sin contrato"] : ["Escritura al día", "Carta venta"]).map((c) => (
                    <button type="button" key={c} onClick={() => setContrato(c)} className={"py-2 rounded-lg text-xs font-bold transition " + (contrato === c ? "bg-white text-[#0F172A] shadow-sm" : "text-slate-500")}>{c}</button>
                  ))}
                </div>
              </div>

              <div className="bg-sky-50/70 border border-sky-200 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#0F172A]">Valor / Precio (COP) <span className="text-red-500">* Obligatorio</span></span>
                  <span className="text-[10px] font-extrabold uppercase bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded-md">
                    {op === "Arriendo" ? "CANON MENSUAL" : "PRECIO DE VENTA"}
                  </span>
                </div>
                <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-3 py-2.5">
                  <span className="text-sm font-extrabold text-slate-400 mr-2">$</span>
                  <input type="number" required value={precio} onChange={(e) => setPrecio(e.target.value)} className="w-full text-base font-extrabold text-[#0F172A] outline-none" />
                </div>
                <p className="text-[11px] text-slate-500">Formato automático en pesos colombianos (COP): <strong>{fmt(precio)}</strong></p>
              </div>

              <div>
                <button type="button" onClick={() => setMas(!mas)} className="text-xs font-bold text-sky-600 hover:underline">
                  {mas ? "− Ocultar detalles adicionales" : "+ Más detalles"}
                </button>
                {mas && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {(tipo === "Finca" || tipo === "Lote" ? EXTRAS_R : EXTRAS_U).map((ex) => (
                      <button type="button" key={ex} onClick={() => setExtras(extras.includes(ex) ? extras.filter((i) => i !== ex) : [...extras, ex])} className={"text-[11px] font-bold px-2.5 py-1 rounded-lg border " + (extras.includes(ex) ? "bg-[#059669] text-white border-[#059669]" : "bg-white text-slate-600 border-slate-200")}>{ex}</button>
                    ))}
                  </div>
                )}
              </div>

              <label className="border-2 border-dashed border-slate-200 rounded-xl p-3 text-center block cursor-pointer hover:border-[#059669]">
                <span className="text-xs font-bold text-slate-700">📸 Subir hasta 3 fotos ({fotos.length} seleccionadas)</span>
                <input type="file" accept="image/*" multiple onChange={(e) => setFotos(Array.from(e.target.files).slice(0, 3))} className="hidden" />
              </label>

              <div className="space-y-2 pt-1">
                <span className="block text-xs font-bold text-slate-600">Modo de generación de contenido:</span>
                <div className="bg-slate-100 p-1 rounded-xl grid grid-cols-2 gap-1">
                  <button type="button" onClick={() => setManual(false)} className={"py-2 rounded-lg text-xs font-extrabold transition " + (!manual ? "bg-white text-[#0F172A] shadow-sm" : "text-slate-500")}>⚡ Publicación Automática</button>
                  <button type="button" onClick={() => { setManual(true); setTitM(titAuto); setDescM(descAuto()); }} className={"py-2 rounded-lg text-xs font-extrabold transition " + (manual ? "bg-white text-[#0F172A] shadow-sm" : "text-slate-500")}>✍️ Publicación Manual</button>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">VISTA PREVIA REAL DEL PORTAL</span>
                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5 shadow-sm">
                  <span className="inline-block text-[10px] font-extrabold uppercase bg-sky-100 text-sky-700 px-2.5 py-0.5 rounded-full">{op}</span>
                  {manual ? (
                    <div className="space-y-2">
                      <input value={titM} onChange={(e) => setTitM(e.target.value)} className="w-full text-sm font-extrabold border rounded-lg p-2" />
                      <textarea value={descM} onChange={(e) => setDescM(e.target.value)} rows={3} className="w-full text-xs border rounded-lg p-2" />
                    </div>
                  ) : (
                    <>
                      <h3 className="text-sm font-extrabold text-[#0F172A] border border-slate-100 rounded-lg p-2 bg-slate-50/50">{titAuto}</h3>
                      <div>
                        <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">CONTENIDO DEL ANUNCIO</span>
                        <p className="text-xs text-slate-600 leading-relaxed border border-slate-100 rounded-lg p-2.5 bg-slate-50/50">{descAuto()}</p>
                      </div>
                    </>
                  )}
                  <div className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2 text-xs">
                    <span className="font-bold text-slate-400">PRECIO EN VISTA PREVIA:</span>
                    <span className="font-extrabold text-sky-600">{Number(precio || 0).toLocaleString("es-CO")} COP {op === "Arriendo" ? "/mes" : ""}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div>
                  <span className="block text-[10px] font-extrabold uppercase text-slate-400">VALOR FINAL</span>
                  <span className="text-lg font-black text-[#0F172A]">{Number(precio || 0).toLocaleString("es-CO")} COP {op === "Arriendo" ? "/mes" : ""}</span>
                </div>
                <button type="submit" disabled={enviando} className="bg-sky-600 hover:bg-sky-700 text-white font-extrabold px-6 py-3 rounded-full text-xs shadow-md transition">
                  {enviando ? "Publicando..." : "Publicar Ahora"}
                </button>
              </div>
            </form>
          )}
        </main>
      )}
      {tab === "contratos" && (
        <main className="max-w-2xl mx-auto px-4 pt-6">
          <div className="bg-white rounded-2xl border p-5 shadow-sm space-y-4">
            <h1 className="text-lg font-extrabold">Generador Legal (Gratis al cerrar negocio)</h1>
            <select value={itemContrato?.id || ""} onChange={(e) => { const f = misInmuebles.find((i) => i.id === e.target.value); setItemContrato(f || null); if (f?.direccion_privada) setCDir(f.direccion_privada); }} className="w-full text-xs font-bold border rounded-xl p-3">
              <option value="">-- Selecciona uno de tus inmuebles --</option>
              {misInmuebles.map((i) => <option key={i.id} value={i.id}>{i.operacion}: {i.titulo} ({fmt(i.precio)})</option>)}
            </select>
            {itemContrato && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <input placeholder="Dirección exacta*" value={cDir} onChange={(e) => setCDir(e.target.value)} className="text-xs border rounded-xl p-2.5" />
                  <input placeholder="Nombre Dueño*" value={cDueno} onChange={(e) => setCDueno(e.target.value)} className="text-xs border rounded-xl p-2.5" />
                  <input placeholder="Cédula Dueño*" value={cDuenoCC} onChange={(e) => setCDuenoCC(e.target.value)} className="text-xs border rounded-xl p-2.5" />
                  <input placeholder="Nombre Inquilino / Comprador*" value={cCliente} onChange={(e) => setCCliente(e.target.value)} className="text-xs border rounded-xl p-2.5" />
                  <input placeholder="Cédula Cliente*" value={cClienteCC} onChange={(e) => setCClienteCC(e.target.value)} className="text-xs border rounded-xl p-2.5" />
                  <input type="date" value={cFecha} onChange={(e) => setCFecha(e.target.value)} className="text-xs border rounded-xl p-2.5" />
                </div>
                <div className="border border-slate-300 rounded-xl p-5 text-[12px] leading-relaxed space-y-2">
                  <h2 className="text-center font-black uppercase">{itemContrato.operacion === "Arriendo" ? "CONTRATO DE ARRENDAMIENTO (LEY 820 DE 2003)" : "PROMESA DE COMPRAVENTA (ART. 1611 C.C.)"}</h2>
                  <p>Entre <strong>{cDueno || "[DUEÑO]"}</strong> (C.C. {cDuenoCC}) y <strong>{cCliente || "[CLIENTE]"}</strong> (C.C. {cClienteCC}) se pacta sobre el inmueble en <strong>{cDir || "[DIRECCIÓN]"}</strong>, {itemContrato.barrio}, {itemContrato.municipio} (Casanare) por valor de <strong>{fmt(itemContrato.precio)}</strong> desde el <strong>{cFecha || "[FECHA]"}</strong>.</p>
                </div>
                <button onClick={() => window.print()} className="w-full bg-[#059669] text-white font-extrabold py-3 rounded-xl text-xs">🖨️ Imprimir / Guardar PDF</button>
              </>
            )}
          </div>
        </main>
      )}

      {tab === "cuenta" && (
        <main className="max-w-md mx-auto px-4 pt-6">
          {!session ? (
            <form onSubmit={handleAuth} className="bg-white rounded-2xl border p-6 space-y-3 shadow-sm">
              <h1 className="text-lg font-extrabold text-center">{authModo === "login" ? "Iniciar Sesión" : "Crear Cuenta Gratis"}</h1>
              {authModo === "registro" && (
                <>
                  <input required placeholder="Nombre completo" value={authNombre} onChange={(e) => setAuthNombre(e.target.value)} className="w-full text-xs border rounded-xl p-3" />
                  <input required placeholder="WhatsApp" value={authWhatsapp} onChange={(e) => setAuthWhatsapp(e.target.value)} className="w-full text-xs border rounded-xl p-3" />
                </>
              )}
              <input type="email" required placeholder="Correo electrónico" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} className="w-full text-xs border rounded-xl p-3" />
              <input type="password" required placeholder="Contraseña" value={authPass} onChange={(e) => setAuthPass(e.target.value)} className="w-full text-xs border rounded-xl p-3" />
              {authMsg && <p className="text-xs font-bold text-[#059669]">{authMsg}</p>}
              <button className="w-full bg-[#059669] text-white font-extrabold py-3 rounded-xl text-sm">{authModo === "login" ? "Entrar" : "Registrarme Gratis"}</button>
              <button type="button" onClick={() => setAuthModo(authModo === "login" ? "registro" : "login")} className="w-full text-xs font-bold text-[#059669] text-center">
                {authModo === "login" ? "¿No tienes cuenta? Regístrate aquí" : "¿Ya tienes cuenta? Inicia sesión"}
              </button>
            </form>
          ) : (
            <div className="bg-white rounded-2xl border p-5 space-y-3">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="font-extrabold text-sm">{perfil?.nombre || session.user.email}</h2>
                  <p className="text-xs text-slate-500">{session.user.email}</p>
                </div>
                <button onClick={() => supabase.auth.signOut()} className="text-xs font-bold text-red-600 flex items-center gap-1"><LogOut className="w-4 h-4" /> Salir</button>
              </div>
              {misInmuebles.map((item) => (
                <div key={item.id} className="border rounded-xl p-3 flex justify-between items-center">
                  <p className="font-bold text-xs">{item.titulo}</p>
                  <button onClick={() => { setItemContrato(item); setTab("contratos"); }} className="bg-[#059669] text-white text-[11px] font-bold px-3 py-1.5 rounded-lg">Contrato</button>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t grid grid-cols-4 h-16">
        <button onClick={() => setTab("explorar")} className={"flex flex-col items-center justify-center text-[10px] font-bold " + (tab === "explorar" ? "text-[#059669]" : "text-slate-500")}><Search className="w-5 h-5" />Explorar</button>
        <button onClick={() => setTab("publicar")} className={"flex flex-col items-center justify-center text-[10px] font-bold " + (tab === "publicar" ? "text-[#059669]" : "text-slate-500")}><PlusCircle className="w-5 h-5" />Publicar</button>
        <button onClick={() => setTab("contratos")} className={"flex flex-col items-center justify-center text-[10px] font-bold " + (tab === "contratos" ? "text-[#059669]" : "text-slate-500")}><FileText className="w-5 h-5" />Contratos</button>
        <button onClick={() => setTab("cuenta")} className={"flex flex-col items-center justify-center text-[10px] font-bold " + (tab === "cuenta" ? "text-[#059669]" : "text-slate-500")}><User className="w-5 h-5" />Cuenta</button>
      </nav>
    </div>
  );
}

