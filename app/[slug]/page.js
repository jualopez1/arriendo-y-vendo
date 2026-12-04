"use client";
import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../lib/supabase";
import { Phone, MapPin, X, Share2, Star, CheckCircle2 } from "lucide-react";

const MUNICIPIOS = ["Todos", "Yopal", "Aguazul", "Maní", "Tauramena"];

export default function LandingAsesor() {
  const { slug } = useParams();
  const [asesor, setAsesor] = useState(null);
  const [items, setItems] = useState([]);
  const [cerrados, setCerrados] = useState([]);
  const [valoraciones, setValoraciones] = useState([]);
  const [filtroOp, setFiltroOp] = useState("Todos");
  const [filtroMun, setFiltroMun] = useState("Todos");
  const [presupuesto, setPresupuesto] = useState("");
  const [orden, setOrden] = useState("valoracion");
  const [seleccion, setSeleccion] = useState([]);
  const [selUrlIds, setSelUrlIds] = useState([]);
  const [copiadoSel, setCopiadoSel] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [fotoIdx, setFotoIdx] = useState(0);
  const [cargando, setCargando] = useState(true);

  const fmt = (n) => "$" + Number(n || 0).toLocaleString("es-CO");
     const waLink = (num, texto) => {
    const clean = String(num || "").replace(/\D/g, "").replace(/^57/, "");
    const u = new URL(`https://${["api", "whatsapp", "com"].join(".")}/send`);
    u.searchParams.set("phone", "57" + clean);
    u.searchParams.set("text", texto);
    return u.toString();
  };


  useEffect(() => {
    if (typeof window !== "undefined") {
      const selParam = new URLSearchParams(window.location.search).get("sel");
      if (selParam) setSelUrlIds(selParam.split(",").filter(Boolean));
    }
    if (!slug) return;
    (async () => {
      const { data: perf } = await supabase.from("perfiles").select("*").eq("slug", slug).single();
      if (perf) {
        setAsesor(perf);
        const { data: props } = await supabase.from("inmuebles").select("*").eq("usuario_id", perf.id).order("creado_en", { ascending: false });
        if (props) {
          setItems(props.filter((p) => p.estado === "activo" && !p.codigo_reclamo));
          setCerrados(props.filter((p) => (p.estado === "arrendado" || p.estado === "vendido") && !p.codigo_reclamo));
        }
        const { data: vals } = await supabase.from("valoraciones").select("*");
        if (vals) setValoraciones(vals);
      }
      setCargando(false);
    })();
  }, [slug]);

  const descargarFlyerEstado = (item, e) => {
    if (e) e.stopPropagation();
    const c = document.createElement("canvas");
    c.width = 1080; c.height = 1920;
    const ctx = c.getContext("2d");
    const acento = asesor?.logo_url && asesor?.color_acento?.startsWith("#") ? asesor.color_acento : "#059669";
    ctx.fillStyle = "#0F172A"; ctx.fillRect(0, 0, 1080, 1920);

    const finalizarFlyer = () => {
      ctx.fillStyle = acento;
      ctx.beginPath(); ctx.roundRect(70, 1020, 340, 68, 34); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 32px sans-serif";
      ctx.fillText(item.operacion === "Arriendo" ? "SE ARRIENDA" : "SE VENDE", 115, 1066);

      ctx.fillStyle = "#ffffff"; ctx.font = "bold 54px sans-serif";
      ctx.fillText(item.titulo.slice(0, 32), 70, 1165);
      ctx.fillStyle = "#94a3b8"; ctx.font = "36px sans-serif";
      ctx.fillText(`📍 ${item.municipio} · ${item.barrio}`, 70, 1230);

      ctx.fillStyle = acento; ctx.font = "bold 76px sans-serif";
      ctx.fillText(fmt(item.precio), 70, 1345);

      ctx.fillStyle = "#e2e8f0"; ctx.font = "32px sans-serif";
      const specs = item.tipo_inmueble === "Finca" ? `🌾 ${item.hectareas || 0} Hectáreas` : item.tipo_inmueble === "Lote" ? `📐 Lote disponible` : `🛏️ ${item.habitaciones} Hab · 🚿 ${item.banos} Baños`;
      ctx.fillText(specs, 70, 1420);

      ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 1540, 1080, 380);
      ctx.fillStyle = acento; ctx.fillRect(0, 1540, 1080, 12);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 40px sans-serif";
      ctx.fillText((asesor?.nombre || "Asesor Inmobiliario").toUpperCase(), 70, 1635);
      ctx.fillStyle = "#38bdf8"; ctx.font = "bold 38px sans-serif";
      ctx.fillText(`📲 WhatsApp: ${asesor?.whatsapp || item.whatsapp_contacto}`, 70, 1705);
      ctx.fillStyle = "#94a3b8"; ctx.font = "26px sans-serif";
      ctx.fillText("Portafolio verificado · CasanareRaíz", 70, 1775);

      const a = document.createElement("a");
      a.href = c.toDataURL("image/png");
      a.download = `Estado_WA_${item.municipio}_${item.id.slice(0, 5)}.png`;
      a.click();
    };

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      ctx.drawImage(img, 0, 0, 1080, 980);
      finalizarFlyer();
    };
    img.onerror = () => finalizarFlyer();
    img.src = item.fotos?.[0] || "";
  };
  if (cargando) return <div className="min-h-screen flex items-center justify-center text-sm font-bold text-slate-400">Cargando portafolio...</div>;
  if (!asesor) return <div className="min-h-screen flex items-center justify-center text-sm font-bold text-slate-500">Portafolio no encontrado.</div>;

  const scoreVal = (id) => {
    const vs = valoraciones.filter((v) => v.inmueble_id === id);
    if (!vs.length) return { total: 0, pct: 0 };
    return { total: vs.length, pct: Math.round((vs.filter((v) => v.es_positiva).length / vs.length) * 100) };
  };

  const oscuro = asesor.tema === "oscuro";
  const brand = asesor.logo_url && asesor.color_acento?.startsWith("#") ? asesor.color_acento : "#059669";
  const iniciales = (asesor.nombre || "IN").split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  const maxP = Number(String(presupuesto).replace(/\D/g, ""));
  const baseItems = selUrlIds.length > 0 ? items.filter((i) => selUrlIds.includes(i.id)) : items;
  const lista = baseItems
    .filter((i) => (filtroOp === "Todos" || i.operacion === filtroOp) && (filtroMun === "Todos" || i.municipio === filtroMun) && (!maxP || Number(i.precio) <= maxP))
    .sort((a, b) => {
      if (orden === "valoracion") return scoreVal(b.id).total - scoreVal(a.id).total;
      if (orden === "menor") return a.precio - b.precio;
      if (orden === "mayor") return b.precio - a.precio;
      return 0;
    });

  const toggleSel = (id, e) => {
    if (e) e.stopPropagation();
    setSeleccion((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  return (
    <div className={"min-h-screen pb-20 transition " + (oscuro ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-900")}>
      <header className={"border-b py-8 px-4 text-center " + (oscuro ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200")}>
        <div className="max-w-3xl mx-auto flex flex-col items-center space-y-3">
          {asesor.logo_url ? (
            <img src={asesor.logo_url} alt={asesor.nombre} className="w-20 h-20 rounded-2xl object-cover shadow-md border border-slate-700/20" />
          ) : (
            <div style={{ backgroundColor: brand }} className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-black text-white shadow-md">{iniciales}</div>
          )}
          <div>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <h1 className="text-2xl font-black tracking-tight">{asesor.nombre}</h1>
              {asesor.insignia_oro && <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full">🏅 ASESOR ORO</span>}
              {asesor.wa_verificado && <span className="bg-emerald-500/15 text-emerald-600 text-[10px] font-extrabold px-2 py-0.5 rounded-full">✓ Verificado</span>}
            </div>
            <p className={"text-xs font-semibold mt-1 max-w-lg mx-auto " + (oscuro ? "text-slate-300" : "text-slate-600")}>{asesor.bio || "Portafolio Inmobiliario · Casanare"}</p>
          </div>
          {asesor.whatsapp && (
            <a href={waLink(asesor.whatsapp, "Hola " + asesor.nombre + ", vi tu portafolio web y busco información sobre un inmueble.")} target="_blank" rel="noreferrer" style={{ backgroundColor: brand }} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-extrabold text-white shadow-sm">
              <Phone className="w-4 h-4" /> Contactar por WhatsApp
            </a>
          )}
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        {selUrlIds.length > 0 && (
          <div className="bg-sky-500/10 border border-sky-500/30 rounded-2xl p-3 flex items-center justify-between text-xs">
            <span className="font-bold">🎯 Selección personalizada para ti ({lista.length} opciones)</span>
            <button onClick={() => setSelUrlIds([])} className="underline font-extrabold">Ver catálogo completo</button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-extrabold text-sm">Propiedades Disponibles ({lista.length})</h2>
          <div className={"inline-flex p-1 rounded-full text-xs font-bold " + (oscuro ? "bg-slate-900" : "bg-slate-200/80")}>
            {["Todos", "Arriendo", "Venta"].map((op) => (
              <button key={op} onClick={() => setFiltroOp(op)} style={filtroOp === op ? { backgroundColor: brand, color: "#fff" } : {}} className={"px-4 py-1 rounded-full transition " + (filtroOp === op ? "" : "opacity-70")}>{op}</button>
            ))}
          </div>
        </div>

        <div className={"rounded-2xl border p-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2 shadow-sm " + (oscuro ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200")}>
          <div className="px-3 py-1">
            <span className="block text-[10px] font-extrabold uppercase opacity-50">Municipio</span>
            <select value={filtroMun} onChange={(e) => setFiltroMun(e.target.value)} className="w-full text-xs font-bold bg-transparent outline-none">
              {MUNICIPIOS.map((m) => <option key={m} value={m} className="text-slate-900">{m === "Todos" ? "Todos los municipios" : m}</option>)}
            </select>
          </div>
          <div className="px-3 py-1 sm:border-x border-slate-500/20">
            <span className="block text-[10px] font-extrabold uppercase opacity-50">Presupuesto máximo</span>
            <input type="number" placeholder="$ Ej: 1500000" value={presupuesto} onChange={(e) => setPresupuesto(e.target.value)} className="w-full text-xs font-bold bg-transparent outline-none" />
          </div>
          <div className="px-3 py-1">
            <span className="block text-[10px] font-extrabold uppercase opacity-50">Ordenar por</span>
            <select value={orden} onChange={(e) => setOrden(e.target.value)} className="w-full text-xs font-bold bg-transparent outline-none">
              <option value="valoracion" className="text-slate-900">Mejor valoración</option>
              <option value="menor" className="text-slate-900">Menor precio</option>
              <option value="mayor" className="text-slate-900">Mayor precio</option>
              <option value="recientes" className="text-slate-900">Más recientes</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {lista.map((item) => {
            const sv = scoreVal(item.id);
            const marcada = seleccion.includes(item.id);
            return (
              <div key={item.id} onClick={() => { setDetalle(item); setFotoIdx(0); }} className={"rounded-2xl border overflow-hidden shadow-sm hover:shadow-lg transition cursor-pointer group " + (oscuro ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200")}>
                <div className="relative h-52 bg-slate-800 overflow-hidden">
                  <img src={item.fotos?.[0] || ""} alt={item.titulo} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                  <span className="absolute top-3 left-3 bg-black/75 text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <MapPin style={{ color: brand }} className="w-3 h-3" /> {item.municipio} · {item.barrio}
                  </span>
                  <span style={{ backgroundColor: brand }} className="absolute top-3 right-3 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full text-white">{item.operacion}</span>
                  <button type="button" onClick={(e) => toggleSel(item.id, e)} className={"absolute bottom-3 left-3 text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow transition " + (marcada ? "bg-sky-500 text-white" : "bg-white/95 text-slate-800")}>
                    {marcada ? "✓ Seleccionada" : "+ Seleccionar"}
                  </button>
                  <button type="button" onClick={(e) => descargarFlyerEstado(item, e)} className="absolute bottom-3 right-3 bg-black/80 hover:bg-black text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow">
                    📲 Flyer Estado
                  </button>
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-sm leading-snug line-clamp-1">{item.titulo}</h3>
                    {sv.total > 0 && <span className="shrink-0 text-[11px] font-extrabold text-amber-500 flex items-center gap-0.5"><Star className="w-3 h-3 fill-amber-400" />{sv.pct}%</span>}
                  </div>
                  <p className={"text-xs line-clamp-2 " + (oscuro ? "text-slate-400" : "text-slate-500")}>{item.descripcion}</p>
                  <div className="pt-2 border-t border-slate-500/15 flex items-center justify-between">
                    <span style={{ color: brand }} className="font-extrabold text-base">{fmt(item.precio)}</span>
                    <span className="text-[11px] font-bold opacity-60">Ver fotos →</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {cerrados.length > 0 && (
          <div className="pt-6 border-t border-slate-500/20 space-y-3">
            <h3 className="font-extrabold text-sm flex items-center gap-1.5">
              <CheckCircle2 style={{ color: brand }} className="w-4 h-4" /> Negocios Cerrados con Éxito ({cerrados.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {cerrados.map((c) => (
                <div key={c.id} className={"rounded-2xl border overflow-hidden opacity-85 " + (oscuro ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200")}>
                  <div className="relative h-36 bg-slate-800">
                    <img src={c.fotos?.[0] || ""} alt={c.titulo} className="w-full h-full object-cover grayscale-[40%]" />
                    <span className="absolute inset-0 bg-black/45 flex items-center justify-center">
                      <span className="bg-emerald-600 text-white font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider">✓ {c.estado}</span>
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="font-bold text-xs truncate">{c.titulo}</p>
                    <p className="text-[11px] opacity-60">{c.municipio} · {c.barrio}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {seleccion.length > 0 && (
        <div className="fixed bottom-4 inset-x-0 z-40 px-4">
          <div className="max-w-md mx-auto bg-slate-900 text-white rounded-2xl p-3 shadow-2xl border border-slate-700 flex items-center justify-between gap-2 text-xs">
            <span className="font-extrabold">{seleccion.length} elegida(s) para cliente</span>
            <div className="flex gap-1.5">
              <button
                onClick={() => {
                  const u = `${window.location.origin}/${slug}?sel=${seleccion.join(",")}`;
                  navigator.clipboard.writeText(u);
                  setCopiadoSel(true);
                  setTimeout(() => setCopiadoSel(false), 2500);
                }}
                className="bg-sky-500 text-slate-950 font-extrabold px-3 py-1.5 rounded-xl"
              >
                {copiadoSel ? "¡Link Copiado!" : "🔗 Copiar Link Cliente"}
              </button>
              <button onClick={() => setSeleccion([])} className="bg-slate-800 px-2.5 py-1.5 rounded-xl">✕</button>
            </div>
          </div>
        </div>
      )}

      {detalle && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className={"rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl " + (oscuro ? "bg-slate-900 text-white" : "bg-white text-slate-900")}>
            <div className="relative h-64 bg-black">
              <img src={detalle.fotos?.[fotoIdx] || ""} alt={detalle.titulo} className="w-full h-full object-cover" />
              <button onClick={() => setDetalle(null)} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center"><X className="w-4 h-4" /></button>
              {detalle.fotos?.length > 1 && (
                <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
                  {detalle.fotos.map((_, idx) => (
                    <button key={idx} onClick={() => setFotoIdx(idx)} className={"w-2.5 h-2.5 rounded-full " + (fotoIdx === idx ? "bg-white" : "bg-white/40")} />
                  ))}
                </div>
              )}
            </div>
            <div className="p-5 space-y-3">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <span style={{ color: brand }} className="text-[11px] font-extrabold uppercase">{detalle.operacion} · {detalle.municipio} ({detalle.barrio})</span>
                  <h2 className="text-lg font-extrabold">{detalle.titulo}</h2>
                </div>
                <span style={{ color: brand }} className="text-lg font-black">{fmt(detalle.precio)}</span>
              </div>
              <p className={"text-xs leading-relaxed " + (oscuro ? "text-slate-300" : "text-slate-600")}>{detalle.descripcion}</p>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <a href={waLink(asesor.whatsapp || detalle.whatsapp_contacto, `Hola ${asesor.nombre}, me interesa "${detalle.titulo}" (${fmt(detalle.precio)}) que vi en tu portafolio.`)} target="_blank" rel="noreferrer" style={{ backgroundColor: brand }} className="text-white font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5">
                  <Phone className="w-4 h-4" /> Hablar por WhatsApp
                </a>
                <button onClick={(e) => descargarFlyerEstado(detalle, e)} className="bg-slate-800 text-white font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5">
                  <Share2 className="w-4 h-4" /> Descargar Flyer Estado
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
