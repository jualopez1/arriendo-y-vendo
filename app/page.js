"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "./lib/supabase";
import { Search, PlusCircle, FileText, User, Mic, Heart, AlertTriangle, Phone, Sparkles, LogOut, Award, X, CheckCircle2, QrCode, Share2, MapPin, SlidersHorizontal } from "lucide-react";

const MUNICIPIOS = ["Todos", "Yopal", "Aguazul", "Maní", "Tauramena"];
const TIPOS_A = ["Habitación", "Casa", "Apartamento", "Finca"];
const TIPOS_V = ["Casa", "Apartamento", "Finca", "Lote"];
const EXTRAS = ["Aire acondicionado", "Mascotas", "Zona ropas", "Amoblada", "Tanque agua", "Balcón"];

const MUESTRAS = [
  { id: "m1", operacion: "Arriendo", tipo_inmueble: "Casa", municipio: "Yopal", barrio: "El Nogal", titulo: "Arriendo Casa amplia en El Nogal, Yopal", descripcion: "Casa fresca con 3 habitaciones, 2 baños, sala, comedor, cocina integral, patio y parqueadero para carro.", precio: 1150000, whatsapp_contacto: "3100000001", habitaciones: 3, banos: 2, parqueadero: "Carro", fotos: ["https://unsplash.com"], perfiles: { insignia_oro: true } },
  { id: "m2", operacion: "Arriendo", tipo_inmueble: "Apartamento", municipio: "Aguazul", barrio: "Centro", titulo: "Arriendo Apartamento moderno en Centro, Aguazul", descripcion: "Apartamento en 2do piso con 2 habitaciones, 2 baños, balcón y parqueadero para moto.", precio: 750000, whatsapp_contacto: "3100000002", habitaciones: 2, banos: 2, parqueadero: "Moto", fotos: ["https://unsplash.com"], perfiles: { insignia_oro: true } },
  { id: "m3", operacion: "Arriendo", tipo_inmueble: "Habitación", es_hotel_mensual: true, municipio: "Maní", barrio: "La Esperanza", titulo: "Arriendo Habitación Mensual Hotel en La Esperanza, Maní", descripcion: "Habitación tarifa mensual para trabajadores o contratistas. Baño privado y servicios incluidos.", precio: 420000, whatsapp_contacto: "3100000003", habitaciones: 1, banos: 1, parqueadero: "Moto", fotos: ["https://unsplash.com"], perfiles: { insignia_oro: false } },
  { id: "m4", operacion: "Venta", tipo_inmueble: "Finca", municipio: "Tauramena", barrio: "Vereda Paso Cusiana", titulo: "Venta Finca productiva en Paso Cusiana, Tauramena", descripcion: "Finca de 12 hectáreas con casa de 3 habitaciones, agua propia, pastos y escritura al día.", precio: 380000000, whatsapp_contacto: "3100000004", habitaciones: 3, banos: 2, parqueadero: "Carro", fotos: ["https://unsplash.com"], perfiles: { insignia_oro: true } }
];

export default function Home() {
  const [tab, setTab] = useState("explorar");
  const [session, setSession] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [inmuebles, setInmuebles] = useState([]);
  const [favoritos, setFavoritos] = useState([]);
  const [detalle, setDetalle] = useState(null);
  const [fOp, setFOp] = useState("Arriendo");
  const [fMun, setFMun] = useState("Todos");
  const [fTipo, setFTipo] = useState("Todos");
  const [fHab, setFHab] = useState(0);
  const [fMax, setFMax] = useState("");
  const [voz, setVoz] = useState("");
  const [alertaTel, setAlertaTel] = useState("");
  const [alertaOk, setAlertaOk] = useState(false);

  const [op, setOp] = useState("Arriendo");
  const [tipo, setTipo] = useState("Casa");
  const [hotel, setHotel] = useState(false);
  const [mun, setMun] = useState("Yopal");
  const [barrio, setBarrio] = useState("");
  const [dir, setDir] = useState("");
  const [precio, setPrecio] = useState("");
  const [tel, setTel] = useState("");
  const [hab, setHab] = useState(2);
  const [banos, setBanos] = useState(1);
  const [piso, setPiso] = useState(1);
  const [ha, setHa] = useState("");
  const [parq, setParq] = useState("Moto");
  const [serv, setServ] = useState("No incluidos");
  const [contrato, setContrato] = useState("6 meses");
  const [extras, setExtras] = useState([]);
  const [fotos, setFotos] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [creado, setCreado] = useState(null);

  const [authModo, setAuthModo] = useState("registro");
  const [authNombre, setAuthNombre] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authWhatsapp, setAuthWhatsapp] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [aceptaDatos, setAceptaDatos] = useState(true);
  const [authMsg, setAuthMsg] = useState("");

  const [itemContrato, setItemContrato] = useState(null);
  const [cDir, setCDir] = useState("");
  const [cDueno, setCDueno] = useState("");
  const [cDuenoCC, setCDuenoCC] = useState("");
  const [cCliente, setCCliente] = useState("");
  const [cClienteCC, setCClienteCC] = useState("");
  const [cMatricula, setCMatricula] = useState("");
  const [cArras, setCArras] = useState("");
  const [cNotaria, setCNotaria] = useState("Notaría Primera de Yopal");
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

  const titAuto = op + " " + (hotel && tipo === "Habitación" ? "Habitación Mensual Hotel" : tipo) + " en " + (barrio || "zona central") + ", " + mun;
  const descAuto = () => {
    const p = [tipo === "Finca" ? "Finca de " + (ha || "amplias") + " ha, " + hab + " hab." : tipo + (tipo === "Apartamento" ? " piso " + piso : "") + " con " + hab + " hab y " + banos + " baño(s)."];
    if (parq !== "No") p.push("Parqueadero " + parq.toLowerCase() + ".");
    p.push("Servicios: " + serv + ". " + (op === "Arriendo" ? "Contrato: " + (hotel ? "Por mes" : contrato) : "Docs: " + contrato) + ".");
    if (extras.length) p.push("Incluye: " + extras.join(", ") + ".");
    return p.join(" ");
  };

  function buscarVoz() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert("Usa los filtros superiores en este navegador.");
    const r = new SR();
    r.lang = "es-CO";
    r.onresult = (e) => {
      const t = e.results.transcript.toLowerCase();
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
    if (!precio || Number(precio) < 50000) return alert("Valor mínimo $50.000.");
    setEnviando(true);
    const urls = [];
    for (let i = 0; i < Math.min(3, fotos.length); i++) {
      const path = session.user.id + "/" + Date.now() + "_" + i + ".jpg";
      const { error } = await supabase.storage.from("fotos-inmuebles").upload(path, fotos[i]);
      if (!error) urls.push(supabase.storage.from("fotos-inmuebles").getPublicUrl(path).data.publicUrl);
    }
    const { data, error } = await supabase.from("inmuebles").insert([{
      usuario_id: session.user.id, operacion: op, tipo_inmueble: tipo, es_hotel_mensual: tipo === "Habitación" ? hotel : false,
      municipio: mun, barrio: barrio.trim(), direccion_privada: dir.trim(), titulo: titAuto, descripcion: descAuto(),
      precio: Number(precio), whatsapp_contacto: tel.replace(/\D/g, ""), habitaciones: hab, banos,
      piso: tipo === "Apartamento" ? piso : null, hectareas: tipo === "Finca" ? Number(ha || 0) : null,
      parqueadero: parq, servicios: serv, termino_contrato: hotel ? "Por mes" : contrato, extras, fotos: urls
    }]).select().single();
    setEnviando(false);
    if (error) return alert(error.message);
    setCreado(data); setBarrio(""); setDir(""); setPrecio(""); setFotos([]); cargar();
  }

  async function handleAuth(e) {
    e.preventDefault();
    if (authModo === "registro") {
      if (!aceptaDatos) return setAuthMsg("Acepta la Política de Datos.");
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
    .filter((i) => i.operacion === fOp)
    .filter((i) => fMun === "Todos" || i.municipio === fMun)
    .filter((i) => fTipo === "Todos" || i.tipo_inmueble === fTipo)
    .filter((i) => (i.habitaciones || 0) >= fHab)
    .filter((i) => !fMax || i.precio <= Number(fMax))
    .filter((i) => !voz || i.titulo.toLowerCase().includes(voz) || i.barrio.toLowerCase().includes(voz));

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
          {/* CÁPSULA DE BÚSQUEDA COMPACTA (SIN BOTONES REGADOS) */}
          <div className="max-w-4xl mx-auto mb-6">
            <div className="flex justify-center mb-3">
              <div className="inline-flex bg-slate-200/80 p-1 rounded-full">
                {["Arriendo", "Venta"].map((x) => (
                  <button key={x} onClick={() => { setFOp(x); setFTipo("Todos"); }} className={"px-6 py-1.5 rounded-full text-xs font-extrabold transition " + (fOp === x ? "bg-[#059669] text-white shadow-sm" : "text-slate-600")}>{x}</button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl md:rounded-full border border-slate-200 shadow-md p-2 grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
              <div className="md:col-span-3 px-3 py-1 md:border-r border-slate-100">
                <span className="block text-[10px] font-extrabold uppercase text-slate-400">Municipio</span>
                <select value={fMun} onChange={(e) => setFMun(e.target.value)} className="w-full text-xs font-bold text-[#0F172A] bg-transparent outline-none">
                  {MUNICIPIOS.map((m) => <option key={m} value={m}>{m === "Todos" ? "Todo Casanare" : m}</option>)}
                </select>
              </div>
              <div className="md:col-span-3 px-3 py-1 md:border-r border-slate-100">
                <span className="block text-[10px] font-extrabold uppercase text-slate-400">Tipo de inmueble</span>
                <select value={fTipo} onChange={(e) => setFTipo(e.target.value)} className="w-full text-xs font-bold text-[#0F172A] bg-transparent outline-none">
                  <option value="Todos">Todos los tipos</option>
                  {(fOp === "Arriendo" ? TIPOS_A : TIPOS_V).map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="md:col-span-2 px-3 py-1 md:border-r border-slate-100">
                <span className="block text-[10px] font-extrabold uppercase text-slate-400">Habitaciones</span>
                <select value={fHab} onChange={(e) => setFHab(Number(e.target.value))} className="w-full text-xs font-bold text-[#0F172A] bg-transparent outline-none">
                  <option value={0}>Cualquiera</option><option value={1}>1+ Hab</option><option value={2}>2+ Hab</option><option value={3}>3+ Hab</option>
                </select>
              </div>
              <div className="md:col-span-2 px-3 py-1">
                <span className="block text-[10px] font-extrabold uppercase text-slate-400">Presupuesto máx</span>
                <input type="number" placeholder="Ej. 900000" value={fMax} onChange={(e) => setFMax(e.target.value)} className="w-full text-xs font-bold text-[#0F172A] bg-transparent outline-none" />
              </div>
              <div className="md:col-span-2 flex items-center justify-end gap-1.5 pr-1">
                <button onClick={buscarVoz} title="Buscar por voz" className="w-10 h-10 rounded-full bg-emerald-50 text-[#059669] flex items-center justify-center hover:bg-emerald-100"><Mic className="w-4 h-4" /></button>
                <div className="w-10 h-10 rounded-full bg-[#059669] text-white flex items-center justify-center shadow-sm"><Search className="w-4 h-4" /></div>
              </div>
            </div>
          </div>

          {filtrados.length === 0 ? (
            <div className="bg-white rounded-2xl border p-6 text-center max-w-md mx-auto">
              <Sparkles className="w-8 h-8 text-[#059669] mx-auto mb-2" />
              <h3 className="font-extrabold text-sm">Aún no hay opciones con este filtro</h3>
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
                    <div className="flex gap-2 mt-2.5 text-[11px] font-semibold text-slate-500">
                      <span className="bg-slate-100 px-2 py-0.5 rounded-md">{item.habitaciones} Hab</span>
                      <span className="bg-slate-100 px-2 py-0.5 rounded-md">{item.banos} Baños</span>
                      <span className="bg-slate-100 px-2 py-0.5 rounded-md">Parq: {item.parqueadero}</span>
                    </div>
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
            <div className="bg-white rounded-2xl border p-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#059669] mx-auto" />
              <h2 className="text-xl font-extrabold">¡Publicado al instante!</h2>
              <div className="border-2 border-dashed border-[#059669] rounded-2xl p-4">
                <p className="text-xs font-bold text-[#059669]">CARTEL CON QR PARA VENTANA</p>
                <h3 className="text-xl font-black">SE {creado.operacion.toUpperCase()}</h3>
                <img src={"https://qrserver.com" + encodeURIComponent(window.location.origin)} alt="QR" className="mx-auto my-2" />
                <button onClick={() => window.print()} className="bg-[#0F172A] text-white text-xs font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1"><QrCode className="w-4 h-4" /> Imprimir</button>
              </div>
              <button onClick={() => setCreado(null)} className="w-full bg-[#059669] text-white font-bold py-3 rounded-xl text-sm">Publicar otro</button>
            </div>
          ) : (
            <form onSubmit={publicar} className="bg-white rounded-2xl border p-5 shadow-sm space-y-3">
              <h1 className="text-lg font-extrabold border-b pb-2">Publicar Inmueble Gratis</h1>
              <div className="grid grid-cols-2 gap-2">
                {["Arriendo", "Venta"].map((x) => (
                  <button type="button" key={x} onClick={() => { setOp(x); setTipo("Casa"); setHotel(false); }} className={"py-2 rounded-xl font-extrabold text-sm border " + (op === x ? "bg-[#059669] text-white" : "bg-slate-50")}>{x}</button>
                ))}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(op === "Arriendo" ? TIPOS_A : TIPOS_V).map((t) => (
                  <button type="button" key={t} onClick={() => setTipo(t)} className={"py-2 rounded-xl text-xs font-bold border " + (tipo === t ? "bg-[#0F172A] text-white" : "bg-white")}>{t}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select value={mun} onChange={(e) => setMun(e.target.value)} className="text-xs font-bold border rounded-xl p-2.5">
                  {MUNICIPIOS.filter((m) => m !== "Todos").map((m) => <option key={m}>{m}</option>)}
                </select>
                <input required placeholder="Barrio / Vereda*" value={barrio} onChange={(e) => setBarrio(e.target.value)} className="text-xs border rounded-xl p-2.5" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" required placeholder="Valor COP*" value={precio} onChange={(e) => setPrecio(e.target.value)} className="text-xs font-extrabold border-2 border-[#059669]/40 rounded-xl p-2.5" />
                <input type="tel" required placeholder="WhatsApp*" value={tel} onChange={(e) => setTel(e.target.value)} className="text-xs border rounded-xl p-2.5" />
              </div>
              <input placeholder="Dirección exacta (Privada: solo para el contrato)" value={dir} onChange={(e) => setDir(e.target.value)} className="w-full text-xs border rounded-xl p-2.5 bg-slate-50" />
              <label className="border-2 border-dashed rounded-xl p-3 text-center block cursor-pointer">
                <span className="text-xs font-bold">📸 Subir hasta 3 fotos ({fotos.length} listas)</span>
                <input type="file" accept="image/*" multiple onChange={(e) => setFotos(Array.from(e.target.files).slice(0, 3))} className="hidden" />
              </label>
              <button type="submit" disabled={enviando} className="w-full bg-[#059669] text-white font-extrabold py-3 rounded-xl text-sm">{enviando ? "Publicando..." : "Publicar Gratis Ahora"}</button>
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


