"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "./lib/supabase";
import { Search, PlusCircle, FileText, User, Mic, Heart, AlertTriangle, Phone, Sparkles, LogOut, Award, X, ChevronLeft, ChevronRight, CheckCircle2, QrCode, Share2 } from "lucide-react";

const MUNICIPIOS = ["Todos", "Yopal", "Aguazul", "Maní", "Tauramena"];
const TIPOS_A = ["Habitación", "Casa", "Apartamento", "Finca"];
const TIPOS_V = ["Casa", "Apartamento", "Finca", "Lote"];
const EXTRAS = ["Aire acondicionado", "Mascotas", "Zona ropas", "Amoblada", "Tanque agua", "Balcón"];

export default function Home() {
  const [tab, setTab] = useState("explorar");
  const [session, setSession] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [inmuebles, setInmuebles] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [favoritos, setFavoritos] = useState([]);
  const [detalle, setDetalle] = useState(null);
  const [fotoIdx, setFotoIdx] = useState({});

  const [fOp, setFOp] = useState("Arriendo");
  const [fMun, setFMun] = useState("Todos");
  const [fTipo, setFTipo] = useState("Todos");
  const [fHab, setFHab] = useState(0);
  const [fMax, setFMax] = useState("");
  const [fOrden, setFOrden] = useState("recientes");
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
  const [patio, setPatio] = useState(true);
  const [cocina, setCocina] = useState(true);
  const [sala, setSala] = useState(true);
  const [comedor, setComedor] = useState(true);
  const [parq, setParq] = useState("Moto");
  const [serv, setServ] = useState("No incluidos");
  const [contrato, setContrato] = useState("6 meses");
  const [extras, setExtras] = useState([]);
  const [mas, setMas] = useState(false);
  const [manual, setManual] = useState(false);
  const [titM, setTitM] = useState("");
  const [descM, setDescM] = useState("");
  const [fotos, setFotos] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [tercero, setTercero] = useState(false);
  const [creado, setCreado] = useState(null);
  const [authModo, setAuthModo] = useState("login");
  const [authNombre, setAuthNombre] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authWhatsapp, setAuthWhatsapp] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [aceptaDatos, setAceptaDatos] = useState(false);
  const [authMsg, setAuthMsg] = useState("");
  const [codReclamo, setCodReclamo] = useState("");

  const [itemContrato, setItemContrato] = useState(null);
  const [cDir, setCDir] = useState("");
  const [cInicio, setCInicio] = useState("");
  const [cFin, setCFin] = useState("");
  const [cDiaPago, setCDiaPago] = useState("Primeros 5 días de cada mes");
  const [cFormaPago, setCFormaPago] = useState("Nequi / Daviplata");
  const [cCuenta, setCCuenta] = useState("");
  const [cDueno, setCDueno] = useState("");
  const [cDuenoCC, setCDuenoCC] = useState("");
  const [cCliente, setCCliente] = useState("");
  const [cClienteCC, setCClienteCC] = useState("");
  const [cClienteTel, setCClienteTel] = useState("");
  const [cMatricula, setCMatricula] = useState("");
  const [cArras, setCArras] = useState("");
  const [cNotaria, setCNotaria] = useState("Notaría Primera de Yopal");
  const [cFechaEsc, setCFechaEsc] = useState("");

  const fmt = (n) => "$" + Number(n || 0).toLocaleString("es-CO") + " COP";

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
    if (data) {
      setPerfil(data);
      if (data.whatsapp) setTel(data.whatsapp);
      if (data.nombre) setCDueno(data.nombre);
    }
  }

  async function cargar() {
    setCargando(true);
    const { data } = await supabase.from("inmuebles").select("*, perfiles(nombre, insignia_oro)").order("creado_en", { ascending: false });
    if (data) setInmuebles(data);
    setCargando(false);
  }
  const titAuto = op + " " + (hotel && tipo === "Habitación" ? "Habitación Mensual Hotel" : tipo) + " en " + (barrio || "zona central") + ", " + mun;

  const descAuto = () => {
    const p = [];
    if (tipo === "Finca") p.push("Finca de " + (ha || "amplias") + " ha, " + hab + " hab, " + banos + " baños.");
    else if (tipo === "Lote") p.push("Lote en " + (barrio || mun) + ".");
    else p.push(tipo + (tipo === "Apartamento" ? " piso " + piso : "") + " con " + hab + " hab y " + banos + " baño(s).");
    if (tipo === "Casa" || tipo === "Apartamento") {
      const esp = [sala && "sala", comedor && "comedor", cocina && "cocina", tipo === "Casa" && patio && "patio"].filter(Boolean);
      if (esp.length) p.push("Tiene " + esp.join(", ") + ".");
    }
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

  async function comprimir(file) {
    return new Promise((res) => {
      const img = new Image();
      img.src = URL.createObjectURL(file);
      img.onload = () => {
        const c = document.createElement("canvas");
        const s = Math.min(1, 1000 / img.width);
        c.width = img.width * s;
        c.height = img.height * s;
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        c.toBlob((b) => res(b), "image/jpeg", 0.72);
      };
    });
  }

  async function publicar(e) {
    e.preventDefault();
    if (!session) { alert("Inicia sesión para publicar."); return setTab("cuenta"); }
    if (!precio || Number(precio) < 50000) return alert("Valor mínimo $50.000.");
    setEnviando(true);
    const urls = [];
    for (let i = 0; i < Math.min(3, fotos.length); i++) {
      const blob = await comprimir(fotos[i]);
      const path = session.user.id + "/" + Date.now() + "_" + i + ".jpg";
      const { error } = await supabase.storage.from("fotos-inmuebles").upload(path, blob);
      if (!error) urls.push(supabase.storage.from("fotos-inmuebles").getPublicUrl(path).data.publicUrl);
    }
    const codigo = tercero ? String(Math.floor(1000 + Math.random() * 9000)) : null;
    const { data, error } = await supabase.from("inmuebles").insert([{
      usuario_id: session.user.id, operacion: op, tipo_inmueble: tipo, es_hotel_mensual: tipo === "Habitación" ? hotel : false,
      municipio: mun, barrio: barrio.trim(), direccion_privada: dir.trim(),
      titulo: manual && titM.trim() ? titM.trim() : titAuto,
      descripcion: manual && descM.trim() ? descM.trim() : descAuto(),
      precio: Number(precio), whatsapp_contacto: tel.replace(/\D/g, ""),
      habitaciones: hab, banos, piso: tipo === "Apartamento" ? piso : null, hectareas: tipo === "Finca" ? Number(ha || 0) : null,
      parqueadero: parq, patio, cocina, sala, comedor, servicios: serv, termino_contrato: hotel ? "Por mes" : contrato,
      extras, fotos: urls, reclamado: !tercero, codigo_reclamo: codigo
    }]).select().single();
    setEnviando(false);
    if (error) return alert(error.message);
    setCreado(data);
    setBarrio(""); setDir(""); setPrecio(""); setFotos([]);
    cargar();
  }
  async function handleAuth(e) {
    e.preventDefault();
    if (authModo === "registro") {
      if (!aceptaDatos) return setAuthMsg("Acepta la Política de Datos (Ley 1581).");
      const { error } = await supabase.auth.signUp({ email: authEmail, password: authPass, options: { data: { full_name: authNombre, whatsapp: authWhatsapp } } });
      setAuthMsg(error ? error.message : "¡Cuenta creada! Ya puedes iniciar sesión.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: authEmail, password: authPass });
      if (error) setAuthMsg("Correo o contraseña incorrectos.");
      else setTab("explorar");
    }
  }

  const filtrados = inmuebles
    .filter((i) => i.estado === "activo" && i.operacion === fOp)
    .filter((i) => fMun === "Todos" || i.municipio === fMun)
    .filter((i) => fTipo === "Todos" || i.tipo_inmueble === fTipo)
    .filter((i) => (i.habitaciones || 0) >= fHab)
    .filter((i) => !fMax || i.precio <= Number(fMax))
    .filter((i) => !voz || i.titulo.toLowerCase().includes(voz) || i.barrio.toLowerCase().includes(voz))
    .sort((a, b) => fOrden === "menor" ? a.precio - b.precio : fOrden === "mayor" ? b.precio - a.precio : 0);

  const misInmuebles = session ? inmuebles.filter((i) => i.usuario_id === session.user.id) : [];

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 h-16 flex items-center justify-between max-w-6xl mx-auto">
        <button onClick={() => setTab("explorar")} className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#059669] text-white flex items-center justify-center font-extrabold">AV</div>
          <span className="font-extrabold text-lg">Arriendo<span className="text-[#059669]">y</span>Vendo</span>
        </button>
        <nav className="hidden md:flex items-center gap-2">
          <button onClick={() => setTab("explorar")} className="px-3 py-2 text-sm font-bold text-slate-700">Buscar</button>
          <button onClick={() => setTab("publicar")} className="px-4 py-2 rounded-xl text-sm font-bold bg-[#059669] text-white">+ Publicar Gratis</button>
          <button onClick={() => setTab("contratos")} className="px-3 py-2 text-sm font-bold text-slate-700">Contratos</button>
          <button onClick={() => setTab("cuenta")} className="px-3 py-2 rounded-xl text-sm font-bold border">{perfil ? perfil.nombre.split(" ")[0] : "Ingresar"}</button>
        </nav>
      </header>
      {tab === "explorar" && (
        <main className="max-w-6xl mx-auto px-4 pt-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5 mb-5 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex bg-slate-100 p-1 rounded-xl">
                {["Arriendo", "Venta"].map((x) => (
                  <button key={x} onClick={() => { setFOp(x); setFTipo("Todos"); }} className={"px-4 py-1.5 rounded-lg text-sm font-bold " + (fOp === x ? "bg-[#059669] text-white" : "text-slate-600")}>{x}</button>
                ))}
              </div>
              <div className="flex gap-1.5 overflow-x-auto">
                {MUNICIPIOS.map((m) => (
                  <button key={m} onClick={() => setFMun(m)} className={"px-3 py-1.5 rounded-xl text-xs font-bold border " + (fMun === m ? "bg-[#0F172A] text-white" : "bg-white")}>{m}</button>
                ))}
              </div>
              <button onClick={buscarVoz} className="ml-auto px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-[#059669] flex items-center gap-1"><Mic className="w-4 h-4" /> Voz</button>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-2 border-b">
              {["Todos", ...(fOp === "Arriendo" ? TIPOS_A : TIPOS_V)].map((t) => (
                <button key={t} onClick={() => setFTipo(t)} className={"px-3 py-1 rounded-xl text-xs font-bold " + (fTipo === t ? "bg-[#059669] text-white" : "bg-slate-100")}>{t}</button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <select value={fHab} onChange={(e) => setFHab(Number(e.target.value))} className="text-xs font-semibold bg-slate-50 border rounded-xl p-2">
                <option value={0}>Hab: Todas</option><option value={1}>1+ Hab</option><option value={2}>2+ Hab</option><option value={3}>3+ Hab</option>
              </select>
              <input type="number" placeholder="Precio máx ($)" value={fMax} onChange={(e) => setFMax(e.target.value)} className="text-xs bg-slate-50 border rounded-xl p-2" />
              <select value={fOrden} onChange={(e) => setFOrden(e.target.value)} className="text-xs font-semibold bg-slate-50 border rounded-xl p-2">
                <option value="recientes">Más recientes</option><option value="menor">Menor precio</option><option value="mayor">Mayor precio</option>
              </select>
            </div>
          </div>

          {!cargando && filtrados.length === 0 ? (
            <div className="bg-white rounded-2xl border p-6 text-center max-w-md mx-auto">
              <Sparkles className="w-8 h-8 text-[#059669] mx-auto mb-2" />
              <h3 className="font-extrabold text-sm">Aún no hay opciones con este filtro</h3>
              {alertaOk ? <p className="text-xs text-[#059669] font-bold mt-2">¡Alerta activada!</p> : (
                <form onSubmit={async (e) => { e.preventDefault(); await supabase.from("alertas_busqueda").insert([{ contacto: alertaTel, operacion: fOp, municipio: fMun }]); setAlertaOk(true); }} className="flex gap-2 mt-3">
                  <input required placeholder="Tu WhatsApp para avisarte" value={alertaTel} onChange={(e) => setAlertaTel(e.target.value)} className="flex-1 text-xs border rounded-xl px-3 py-2" />
                  <button className="bg-[#059669] text-white text-xs font-bold px-4 rounded-xl">Avisarme</button>
                </form>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtrados.map((item) => {
                const imgs = item.fotos?.length ? item.fotos : ["https://unsplash.com"];
                const idx = fotoIdx[item.id] || 0;
                return (
                  <div key={item.id} className="bg-white rounded-2xl border overflow-hidden shadow-sm">
                    <div className="relative h-48 bg-slate-200">
                      <img src={imgs[idx]} alt={item.titulo} onClick={() => setDetalle(item)} className="w-full h-full object-cover cursor-pointer" />
                      <span className="absolute bottom-2 left-2 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded">ArriendoYVendo · {item.whatsapp_contacto}</span>
                      <span className="absolute top-2 left-2 bg-[#0F172A]/85 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">{item.municipio} · {item.barrio}</span>
                      <button onClick={() => setFavoritos(favoritos.includes(item.id) ? favoritos.filter((f) => f !== item.id) : [...favoritos, item.id])} className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white flex items-center justify-center">
                        <Heart className={"w-4 h-4 " + (favoritos.includes(item.id) ? "fill-red-500 text-red-500" : "")} />
                      </button>
                    </div>
                    <div className="p-4 cursor-pointer" onClick={() => setDetalle(item)}>
                      <div className="flex justify-between items-center">
                        <p className="text-lg font-extrabold text-[#059669]">{fmt(item.precio)}</p>
                        {item.perfiles?.insignia_oro && <span className="text-[10px] font-bold bg-amber-50 text-[#D97706] px-2 py-0.5 rounded-full flex items-center gap-1"><Award className="w-3 h-3" /> Oro</span>}
                      </div>
                      <h3 className="font-bold text-sm mt-1 line-clamp-1">{item.titulo}</h3>
                      <p className="text-xs text-slate-500 mt-1">{item.habitaciones} Hab · {item.banos} Baños · Parq: {item.parqueadero}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      )}
      {detalle && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden">
            <div className="relative h-56">
              <img src={detalle.fotos?.[0] || "https://unsplash.com"} alt="" className="w-full h-full object-cover" />
              <button onClick={() => setDetalle(null)} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex justify-between">
                <span className="text-xs font-bold text-[#059669]">{detalle.municipio} · {detalle.barrio}</span>
                <span className="text-xl font-black text-[#059669]">{fmt(detalle.precio)}</span>
              </div>
              <h2 className="font-extrabold text-base">{detalle.titulo}</h2>
              <p className="text-xs text-slate-600">{detalle.descripcion}</p>
              <div className="bg-red-50 border border-red-200 rounded-xl p-2.5 flex gap-2 text-[11px] text-red-900">
                <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0" />
                <span>Nunca transfieras por Nequi para "apartar" sin visitar el inmueble primero.</span>
              </div>
              <a href={"https://wa.me" + detalle.whatsapp_contacto + "?text=" + encodeURIComponent("Hola, vi tu anuncio en ArriendoYVendo.com: " + detalle.titulo)} target="_blank" rel="noreferrer" className="w-full bg-[#059669] text-white font-extrabold py-3 rounded-xl text-sm flex items-center justify-center gap-2">
                <Phone className="w-4 h-4" /> Contactar por WhatsApp
              </a>
              <button onClick={async () => { await supabase.from("inmuebles").update({ reportes_estafa: (detalle.reportes_estafa || 0) + 1 }).eq("id", detalle.id); alert("Reporte enviado."); setDetalle(null); }} className="w-full text-center text-[11px] text-[#DC2626] font-bold">
                Reportar posible estafa o anuncio no disponible
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === "publicar" && (
        <main className="max-w-xl mx-auto px-4 pt-5">
          {creado ? (
            <div className="bg-white rounded-2xl border p-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#059669] mx-auto" />
              <h2 className="text-xl font-extrabold">¡Publicado al instante!</h2>
              {creado.codigo_reclamo && <p className="text-xs font-bold bg-amber-50 text-[#D97706] p-2 rounded-xl">Código dueño: #{creado.codigo_reclamo}</p>}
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
              <div className="flex justify-between items-center border-b pb-2">
                <h1 className="text-lg font-extrabold">Publicar Gratis</h1>
                {perfil?.rol === "admin" && (
                  <label className="text-xs font-bold text-[#D97706] flex items-center gap-1">
                    <input type="checkbox" checked={tercero} onChange={(e) => setTercero(e.target.checked)} /> Por tercero
                  </label>
                )}
              </div>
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
              {op === "Arriendo" && tipo === "Habitación" && (
                <label className="flex items-center gap-2 text-xs font-bold text-[#059669] bg-emerald-50 p-2 rounded-xl">
                  <input type="checkbox" checked={hotel} onChange={(e) => setHotel(e.target.checked)} /> Hotel / Residencia (Tarifa mensual)
                </label>
              )}
              {tipo !== "Lote" && (
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 p-2 rounded-xl flex justify-between items-center">
                    <span className="text-xs font-bold">Habitaciones</span>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => setHab(Math.max(1, hab - 1))} className="w-7 h-7 bg-white border rounded font-bold">-</button>
                      <span className="font-extrabold text-sm">{hab}</span>
                      <button type="button" onClick={() => setHab(hab + 1)} className="w-7 h-7 bg-white border rounded font-bold">+</button>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl flex justify-between items-center">
                    <span className="text-xs font-bold">Baños</span>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => setBanos(Math.max(1, banos - 1))} className="w-7 h-7 bg-white border rounded font-bold">-</button>
                      <span className="font-extrabold text-sm">{banos}</span>
                      <button type="button" onClick={() => setBanos(banos + 1)} className="w-7 h-7 bg-white border rounded font-bold">+</button>
                    </div>
                  </div>
                </div>
              )}
              {tipo === "Apartamento" && (
                <div className="bg-slate-50 p-2 rounded-xl flex justify-between items-center">
                  <span className="text-xs font-bold">Piso</span>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setPiso(Math.max(1, piso - 1))} className="w-7 h-7 bg-white border rounded font-bold">-</button>
                    <span className="font-extrabold text-sm">{piso}</span>
                    <button type="button" onClick={() => setPiso(piso + 1)} className="w-7 h-7 bg-white border rounded font-bold">+</button>
                  </div>
                </div>
              )}
              {tipo === "Finca" && <input type="number" step="0.1" placeholder="Hectáreas (Ej. 12)" value={ha} onChange={(e) => setHa(e.target.value)} className="w-full text-xs border rounded-xl p-2.5" />}
              {(tipo === "Casa" || tipo === "Apartamento") && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {[{ l: "Cocina", v: cocina, s: setCocina }, { l: "Sala", v: sala, s: setSala }, { l: "Comedor", v: comedor, s: setComedor }, ...(tipo === "Casa" ? [{ l: "Patio", v: patio, s: setPatio }] : [])].map((x) => (
                    <button type="button" key={x.l} onClick={() => x.s(!x.v)} className={"p-2 rounded-xl text-xs font-bold flex justify-between " + (x.v ? "bg-emerald-50 text-[#059669]" : "bg-slate-50")}>
                      <span>{x.l}</span><span>{x.v ? "Sí" : "No"}</span>
                    </button>
                  ))}
                </div>
              )}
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
              <input placeholder="Dirección exacta (Privada: solo sale en contrato)" value={dir} onChange={(e) => setDir(e.target.value)} className="w-full text-xs border rounded-xl p-2.5 bg-slate-50" />
              <div className="grid grid-cols-3 gap-1.5">
                <select value={serv} onChange={(e) => setServ(e.target.value)} className="text-[11px] font-semibold border rounded-xl p-2">
                  <option value="No incluidos">Serv: No incl.</option><option value="Agua y Luz">Agua y Luz</option><option value="Todos incluidos">Todos incl.</option>
                </select>
                <select value={contrato} onChange={(e) => setContrato(e.target.value)} className="text-[11px] font-semibold border rounded-xl p-2">
                  {op === "Arriendo" ? <><option>6 meses</option><option>12 meses</option><option>Sin contrato</option></> : <><option>Escritura al día</option><option>Carta venta</option></>}
                </select>
                <select value={parq} onChange={(e) => setParq(e.target.value)} className="text-[11px] font-semibold border rounded-xl p-2">
                  <option value="Moto">Parq: Moto</option><option value="Carro">Parq: Carro</option><option value="No">Parq: No</option>
                </select>
              </div>
              <div>
                <button type="button" onClick={() => setMas(!mas)} className="text-xs font-bold text-[#059669] bg-emerald-50 px-3 py-1 rounded-xl">{mas ? "− Ocultar" : "+ Más detalles"}</button>
                {mas && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {EXTRAS.map((ex) => (
                      <button type="button" key={ex} onClick={() => setExtras(extras.includes(ex) ? extras.filter((i) => i !== ex) : [...extras, ex])} className={"text-[11px] font-bold px-2 py-1 rounded-lg border " + (extras.includes(ex) ? "bg-[#059669] text-white" : "bg-white")}>{ex}</button>
                    ))}
                  </div>
                )}
              </div>
              <label className="border-2 border-dashed rounded-xl p-3 text-center block cursor-pointer">
                <span className="text-xs font-bold">📸 Subir hasta 3 fotos ({fotos.length} listas)</span>
                <input type="file" accept="image/*" multiple onChange={(e) => setFotos(Array.from(e.target.files).slice(0, 3))} className="hidden" />
              </label>
              <div className="border-t pt-2">
                <div className="flex gap-2 mb-2">
                  <button type="button" onClick={() => setManual(false)} className={"flex-1 py-1.5 rounded-xl text-xs font-extrabold " + (!manual ? "bg-[#0F172A] text-white" : "bg-slate-100")}>⚡ Automática</button>
                  <button type="button" onClick={() => { setManual(true); setTitM(titAuto); setDescM(descAuto()); }} className={"flex-1 py-1.5 rounded-xl text-xs font-extrabold " + (manual ? "bg-[#0F172A] text-white" : "bg-slate-100")}>✍️ Manual</button>
                </div>
                <div className="bg-slate-50 border rounded-xl p-3">
                  {manual ? (
                    <div className="space-y-1.5">
                      <input value={titM} onChange={(e) => setTitM(e.target.value)} className="w-full text-xs font-bold border rounded p-1.5 bg-white" />
                      <textarea value={descM} onChange={(e) => setDescM(e.target.value)} rows={2} className="w-full text-xs border rounded p-1.5 bg-white" />
                    </div>
                  ) : (<><p className="font-extrabold text-sm">{titAuto}</p><p className="text-xs text-slate-600 mt-0.5">{descAuto()}</p></>)}
                  <p className="text-base font-black text-[#059669] mt-1">{fmt(precio)}</p>
                </div>
              </div>
              <button type="submit" disabled={enviando} className="w-full bg-[#059669] text-white font-extrabold py-3 rounded-xl text-sm">{enviando ? "Publicando..." : "Publicar Gratis Ahora"}</button>
            </form>
          )}
        </main>
      )}
      {tab === "contratos" && (
        <main className="max-w-2xl mx-auto px-4 pt-5">
          <div className="bg-white rounded-2xl border p-5 shadow-sm space-y-4">
            <h1 className="text-lg font-extrabold">Generador Legal (Gratis al cerrar negocio)</h1>
            <select value={itemContrato?.id || ""} onChange={(e) => { const f = misInmuebles.find((i) => i.id === e.target.value); setItemContrato(f || null); if (f?.direccion_privada) setCDir(f.direccion_privada); }} className="w-full text-xs font-bold border rounded-xl p-3">
              <option value="">-- Selecciona uno de tus inmuebles --</option>
              {misInmuebles.map((i) => <option key={i.id} value={i.id}>{i.operacion}: {i.titulo} ({fmt(i.precio)})</option>)}
            </select>
            {itemContrato && !itemContrato.es_hotel_mensual && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input placeholder="Dirección exacta*" value={cDir} onChange={(e) => setCDir(e.target.value)} className="text-xs border rounded-xl p-2.5" />
                  <input placeholder="Nombre Arrendador / Vendedor*" value={cDueno} onChange={(e) => setCDueno(e.target.value)} className="text-xs border rounded-xl p-2.5" />
                  <input placeholder="Cédula Dueño*" value={cDuenoCC} onChange={(e) => setCDuenoCC(e.target.value)} className="text-xs border rounded-xl p-2.5" />
                  <input placeholder="Nombre Inquilino / Comprador*" value={cCliente} onChange={(e) => setCCliente(e.target.value)} className="text-xs border rounded-xl p-2.5" />
                  <input placeholder="Cédula Inquilino / Comprador*" value={cClienteCC} onChange={(e) => setCClienteCC(e.target.value)} className="text-xs border rounded-xl p-2.5" />
                  <input placeholder="Teléfono Inquilino / Comprador*" value={cClienteTel} onChange={(e) => setCClienteTel(e.target.value)} className="text-xs border rounded-xl p-2.5" />
                </div>
                {itemContrato.operacion === "Arriendo" ? (
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl">
                    <input type="date" value={cInicio} onChange={(e) => setCInicio(e.target.value)} className="text-xs border rounded p-2 bg-white" />
                    <input type="date" value={cFin} onChange={(e) => setCFin(e.target.value)} className="text-xs border rounded p-2 bg-white" />
                    <select value={cDiaPago} onChange={(e) => setCDiaPago(e.target.value)} className="text-xs border rounded p-2 bg-white">
                      <option>Primeros 5 días de cada mes</option><option>Primeros 3 días de cada mes</option><option>Mismo día de inicio cada mes</option>
                    </select>
                    <div className="flex gap-1">
                      <select value={cFormaPago} onChange={(e) => setCFormaPago(e.target.value)} className="text-xs border rounded p-2 bg-white">
                        <option>Nequi / Daviplata</option><option>Transferencia</option><option>Efectivo</option>
                      </select>
                      <input placeholder="Cuenta" value={cCuenta} onChange={(e) => setCCuenta(e.target.value)} className="w-full text-xs border rounded p-2 bg-white" />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl">
                    <input placeholder="Matrícula Inmobiliaria*" value={cMatricula} onChange={(e) => setCMatricula(e.target.value)} className="text-xs border rounded p-2 bg-white" />
                    <input type="number" placeholder="Valor Arras / Inicial*" value={cArras} onChange={(e) => setCArras(e.target.value)} className="text-xs border rounded p-2 bg-white" />
                    <select value={cNotaria} onChange={(e) => setCNotaria(e.target.value)} className="text-xs border rounded p-2 bg-white">
                      <option>Notaría Primera de Yopal</option><option>Notaría Única de Aguazul</option><option>Notaría Única de Tauramena</option><option>Notaría Única de Maní</option>
                    </select>
                    <input type="date" value={cFechaEsc} onChange={(e) => setCFechaEsc(e.target.value)} className="text-xs border rounded p-2 bg-white" />
                  </div>
                )}
                <div className="border border-slate-300 rounded-xl p-5 text-[12px] leading-relaxed space-y-2">
                  <h2 className="text-center font-black uppercase">{itemContrato.operacion === "Arriendo" ? "CONTRATO DE ARRENDAMIENTO (LEY 820 DE 2003)" : "PROMESA DE COMPRAVENTA (ART. 1611 C.C.)"}</h2>
                  <p>Entre <strong>{cDueno || "[DUEÑO]"}</strong> (C.C. {cDuenoCC || "[CC]"}, Tel. {itemContrato.whatsapp_contacto}) y <strong>{cCliente || "[CLIENTE]"}</strong> (C.C. {cClienteCC || "[CC]"}, Tel. {cClienteTel || "[TEL]"}) se pacta:</p>
                  <p><strong>PRIMERA. INMUEBLE:</strong> Ubicado en <strong>{cDir || "[DIRECCIÓN]"}</strong>, {itemContrato.barrio}, {itemContrato.municipio} (Casanare): <em>{itemContrato.descripcion}</em> {cMatricula && "(Matrícula: " + cMatricula + ")"}.</p>
                  {itemContrato.operacion === "Arriendo" ? (
                    <>
                      <p><strong>SEGUNDA. PLAZO:</strong> {itemContrato.termino_contrato}, del <strong>{cInicio || "[INICIO]"}</strong> al <strong>{cFin || "[FIN]"}</strong>, prorrogable según Ley 820 de 2003 (preaviso 3 meses).</p>
                      <p><strong>TERCERA. CANON:</strong> <strong>{fmt(itemContrato.precio)}</strong> mensuales, pagaderos los <strong>{cDiaPago}</strong> vía <strong>{cFormaPago}</strong> {cCuenta}. Ajuste anual máximo IPC (Art. 20 Ley 820). Servicios: {itemContrato.servicios}. Sin depósitos en efectivo (Art. 16). Cláusula penal: 2 cánones. Presta mérito ejecutivo.</p>
                    </>
                  ) : (
                    <>
                      <p><strong>SEGUNDA. PRECIO:</strong> Total <strong>{fmt(itemContrato.precio)}</strong>: Arras por <strong>{fmt(cArras)}</strong> a la firma y saldo de <strong>{fmt(Math.max(0, Number(itemContrato.precio) - Number(cArras || 0)))}</strong> al escriturar.</p>
                      <p><strong>TERCERA. ESCRITURA:</strong> El <strong>{cFechaEsc || "[FECHA]"}</strong> en <strong>{cNotaria}</strong>, libre de gravámenes y a paz y salvo. Cláusula penal 10%.</p>
                    </>
                  )}
                  <div className="grid grid-cols-2 gap-6 pt-8 text-center text-[11px]">
                    <div className="border-t border-slate-400 pt-1"><strong>{cDueno || "FIRMA DUEÑO"}</strong><br />C.C. {cDuenoCC}</div>
                    <div className="border-t border-slate-400 pt-1"><strong>{cCliente || "FIRMA CLIENTE"}</strong><br />C.C. {cClienteCC}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => window.print()} className="flex-1 bg-[#059669] text-white font-extrabold py-3 rounded-xl text-xs">🖨️ Imprimir / Guardar PDF</button>
                  <a href={"https://wa.me" + encodeURIComponent("¡Listo! Ya cerré negocio sin comisiones en ArriendoYVendo.com (" + itemContrato.municipio + ")")} target="_blank" rel="noreferrer" className="bg-[#0F172A] text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center gap-1"><Share2 className="w-4 h-4" /> Estado</a>
                </div>
              </>
            )}
          </div>
        </main>
      )}
      {tab === "cuenta" && (
        <main className="max-w-xl mx-auto px-4 pt-5">
          {!session ? (
            <form onSubmit={handleAuth} className="bg-white rounded-2xl border p-6 space-y-3 max-w-md mx-auto">
              <h1 className="text-lg font-extrabold text-center">{authModo === "login" ? "Iniciar Sesión" : "Registro Gratis"}</h1>
              {authModo === "registro" && (
                <>
                  <input required placeholder="Nombre completo" value={authNombre} onChange={(e) => setAuthNombre(e.target.value)} className="w-full text-xs border rounded-xl p-3" />
                  <input required placeholder="WhatsApp" value={authWhatsapp} onChange={(e) => setAuthWhatsapp(e.target.value)} className="w-full text-xs border rounded-xl p-3" />
                </>
              )}
              <input type="email" required placeholder="Correo electrónico" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} className="w-full text-xs border rounded-xl p-3" />
              <input type="password" required placeholder="Contraseña" value={authPass} onChange={(e) => setAuthPass(e.target.value)} className="w-full text-xs border rounded-xl p-3" />
              {authModo === "registro" && (
                <label className="flex gap-2 text-[11px] text-slate-600">
                  <input type="checkbox" checked={aceptaDatos} onChange={(e) => setAceptaDatos(e.target.checked)} /> Acepto política de datos (Ley 1581).
                </label>
              )}
              {authMsg && <p className="text-xs font-bold text-[#059669]">{authMsg}</p>}
              <button className="w-full bg-[#059669] text-white font-extrabold py-3 rounded-xl text-sm">{authModo === "login" ? "Entrar" : "Crear Cuenta"}</button>
              <button type="button" onClick={() => setAuthModo(authModo === "login" ? "registro" : "login")} className="w-full text-xs font-bold text-[#059669] text-center">
                {authModo === "login" ? "¿No tienes cuenta? Regístrate aquí" : "¿Ya tienes cuenta? Inicia sesión"}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border p-4 flex justify-between items-center">
                <div>
                  <h2 className="font-extrabold text-sm">{perfil?.nombre || session.user.email} {perfil?.rol === "admin" && <span className="text-[10px] bg-amber-100 text-[#D97706] px-2 py-0.5 rounded">ADMIN</span>}</h2>
                  <p className="text-xs text-slate-500">{session.user.email}</p>
                </div>
                <button onClick={() => supabase.auth.signOut()} className="text-xs font-bold text-red-600 flex items-center gap-1"><LogOut className="w-4 h-4" /> Salir</button>
              </div>
              <div className="bg-white rounded-2xl border p-4 flex gap-2">
                <input placeholder="Código de reclamo (Ej. 4829)" value={codReclamo} onChange={(e) => setCodReclamo(e.target.value)} className="flex-1 text-xs border rounded-xl px-3 py-2" />
                <button onClick={async () => { const { data } = await supabase.from("inmuebles").update({ usuario_id: session.user.id, reclamado: true, codigo_reclamo: null }).eq("codigo_reclamo", codReclamo).select(); alert(data?.length ? "¡Anuncio reclamado!" : "Código inválido"); cargar(); }} className="bg-[#0F172A] text-white text-xs font-bold px-4 rounded-xl">Reclamar</button>
              </div>
              <div className="bg-white rounded-2xl border p-4 space-y-2.5">
                <h3 className="font-extrabold text-sm">Mis Publicaciones ({misInmuebles.length})</h3>
                {misInmuebles.map((item) => (
                  <div key={item.id} className="border rounded-xl p-3 flex justify-between items-center gap-2">
                    <div>
                      <p className="font-bold text-xs">{item.titulo} {item.codigo_reclamo && <span className="text-[#D97706]">(#{item.codigo_reclamo})</span>}</p>
                      <p className="text-xs font-extrabold text-[#059669]">{fmt(item.precio)} · {item.estado}</p>
                    </div>
                    <button
                      onClick={async () => {
                        await supabase.from("inmuebles").update({ estado: item.operacion === "Arriendo" ? "arrendado" : "vendido" }).eq("id", item.id);
                        setItemContrato(item);
                        setCDir(item.direccion_privada || "");
                        setTab("contratos");
                        cargar();
                      }}
                      className="bg-[#059669] text-white text-[11px] font-bold px-3 py-2 rounded-xl shrink-0"
                    >
                      {item.operacion === "Arriendo" ? "¡Arrendado! (Contrato)" : "¡Vendido! (Promesa)"}
                    </button>
                  </div>
                ))}
              </div>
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

