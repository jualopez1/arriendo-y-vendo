"use client";
import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../lib/supabase";
import { Phone, MapPin, X, Share2, Star } from "lucide-react";

const MUNICIPIOS = ["Todos", "Yopal", "Aguazul", "Maní", "Tauramena"];

export default function LandingAsesor() {
  const { slug } = useParams();
  const [asesor, setAsesor] = useState(null);
  const [items, setItems] = useState([]);
  const [valoraciones, setValoraciones] = useState([]);
  const [filtroOp, setFiltroOp] = useState("Todos");
  const [filtroMun, setFiltroMun] = useState("Todos");
  const [presupuesto, setPresupuesto] = useState("");
  const [orden, setOrden] = useState("valoracion");
  const [detalle, setDetalle] = useState(null);
  const [fotoIdx, setFotoIdx] = useState(0);
  const [cargando, setCargando] = useState(true);

  const fmt = (n) => "$" + Number(n || 0).toLocaleString("es-CO");
  const waLink = (num, texto) => {
   const clean = String(num || "").replace(/\D/g, "").replace(/^57/, "");
   const u = new URL("https://whatsapp.com");
   u.searchParams.set("phone", "57" + clean);
   u.searchParams.set("text", texto);
   return u.toString();
  };


  useEffect(() => {
    if (!slug) return;
    (async () => {
      const { data: perf } = await supabase.from("perfiles").select("*").eq("slug", slug).single();
      if (perf) {
        setAsesor(perf);
        const { data: props } = await supabase.from("inmuebles").select("*").eq("usuario_id", perf.id).eq("estado", "activo").order("creado_en", { ascending: false });
        if (props) setItems(props);
        const { data: vals } = await supabase.from("valoraciones").select("*");
        if (vals) setValoraciones(vals);
      }
      setCargando(false);
    })();
  }, [slug]);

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
  const lista = items
    .filter((i) => (filtroOp === "Todos" || i.operacion === filtroOp) && (filtroMun === "Todos" || i.municipio === filtroMun) && (!maxP || Number(i.precio) <= maxP))
    .sort((a, b) => {
      if (orden === "valoracion") return scoreVal(b.id).total - scoreVal(a.id).total;
      if (orden === "menor") return a.precio - b.precio;
      if (orden === "mayor") return b.precio - a.precio;
      return 0;
    });
  return (
    <div className={"min-h-screen pb-16 transition " + (oscuro ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-900")}>
      <header className={"border-b py-8 px-4 text-center " + (oscuro ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200")}>
        <div className="max-w-3xl mx-auto flex flex-col items-center space-y-3">
          {asesor.logo_url ? (
            <img src={asesor.logo_url} alt={asesor.nombre} className="w-20 h-20 rounded-2xl object-cover shadow-md border border-slate-700/20" />
          ) : (
            <div style={{ backgroundColor: brand }} className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-black text-white shadow-md">
              {iniciales}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-black tracking-tight">{asesor.nombre}</h1>
            <p className={"text-xs font-semibold mt-0.5 " + (oscuro ? "text-slate-400" : "text-slate-500")}>Portafolio Inmobiliario · Casanare</p>
          </div>
          {asesor.whatsapp && (
            <a href={waLink(asesor.whatsapp, "Hola " + asesor.nombre + ", vi tu portafolio web y busco información sobre un inmueble.")} target="_blank" rel="noreferrer" style={{ backgroundColor: brand }} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-extrabold text-white shadow-sm">
              <Phone className="w-4 h-4" /> Contactar por WhatsApp
            </a>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-5">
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
            return (
              <div key={item.id} onClick={() => { setDetalle(item); setFotoIdx(0); }} className={"rounded-2xl border overflow-hidden shadow-sm hover:shadow-lg transition cursor-pointer group " + (oscuro ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200")}>
                <div className="relative h-52 bg-slate-800 overflow-hidden">
                  <img src={item.fotos?.[0] || "https://unsplash.com"} alt={item.titulo} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                  <span className="absolute top-3 left-3 bg-black/75 text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <MapPin style={{ color: brand }} className="w-3 h-3" /> {item.municipio} · {item.barrio}
                  </span>
                  <span style={{ backgroundColor: brand }} className="absolute top-3 right-3 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full text-white shadow">
                    {item.operacion}
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-center">
                    <p style={{ color: brand }} className="text-xl font-extrabold">{fmt(item.precio)}<span className="text-xs font-normal opacity-60">{item.operacion === "Arriendo" ? "/mes" : ""}</span></p>
                    {sv.total > 0 && (
                      <span className="text-xs font-extrabold text-amber-500 flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400" /> {sv.pct}% ({sv.total})
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-sm mt-1 line-clamp-1">{item.titulo}</h3>
                  {item.habitaciones > 0 && (
                    <div className="flex gap-2 mt-2.5 text-[11px] font-semibold opacity-75">
                      <span className={"px-2 py-0.5 rounded-md " + (oscuro ? "bg-slate-800" : "bg-slate-100")}>{item.habitaciones} Hab</span>
                      <span className={"px-2 py-0.5 rounded-md " + (oscuro ? "bg-slate-800" : "bg-slate-100")}>{item.banos} Baños</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {detalle && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
          <div className={"rounded-2xl max-w-lg w-full overflow-hidden shadow-xl my-auto " + (oscuro ? "bg-slate-900 text-white border border-slate-800" : "bg-white text-slate-900")}>
            <div className="relative h-56 bg-slate-900">
              <img src={detalle.fotos?.[fotoIdx] || detalle.fotos?.[0] || "https://unsplash.com"} alt="" className="w-full h-full object-cover" />
              {detalle.fotos?.length > 1 && (
                <span className="absolute bottom-2 right-3 bg-black/70 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                  {fotoIdx + 1} / {detalle.fotos.length}
                </span>
              )}
              <button onClick={() => setDetalle(null)} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white text-slate-900 flex items-center justify-center shadow"><X className="w-4 h-4" /></button>
            </div>
            {detalle.fotos?.length > 1 && (
              <div className="flex gap-1.5 px-4 pt-3 overflow-x-auto">
                {detalle.fotos.map((f, idx) => (
                  <img key={idx} src={f} onClick={() => setFotoIdx(idx)} alt="" style={fotoIdx === idx ? { borderColor: brand } : {}} className={"w-12 h-12 rounded-lg object-cover cursor-pointer border-2 shrink-0 " + (fotoIdx === idx ? "" : "border-transparent opacity-60")} />
                ))}
              </div>
            )}
            <div className="p-5 space-y-3">
              <div className="flex justify-between items-center">
                <span style={{ color: brand }} className="text-xs font-bold">{detalle.municipio} · {detalle.barrio}</span>
                <span style={{ color: brand }} className="text-xl font-black">{fmt(detalle.precio)}</span>
              </div>
              <h2 className="font-extrabold text-base">{detalle.titulo}</h2>
              <p className="text-xs opacity-80 leading-relaxed">{detalle.descripcion}</p>
              <div className="grid grid-cols-12 gap-2 pt-2">
                <a href={waLink(detalle.whatsapp_contacto || asesor.whatsapp, "Hola " + asesor.nombre + ", me interesa esta propiedad: " + detalle.titulo)} target="_blank" rel="noreferrer" style={{ backgroundColor: brand }} className="col-span-8 font-extrabold py-3 rounded-xl text-xs text-white flex items-center justify-center gap-1.5">
                  <Phone className="w-4 h-4" /> Contactar a {asesor.nombre.split(" ")[0]}
                </a>
                <button onClick={() => { navigator.clipboard.writeText(window.location.href); alert("¡Enlace del portafolio copiado!"); }} className={"col-span-4 font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-1 " + (oscuro ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-900")}>
                  <Share2 className="w-4 h-4" /> Compartir
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
