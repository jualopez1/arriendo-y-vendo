"use client";
import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../lib/supabase";
import { Phone, MapPin, X, Share2 } from "lucide-react";

const COLORES = {
  esmeralda: { btn: "bg-emerald-600 hover:bg-emerald-700 text-white", txt: "text-emerald-500", badge: "bg-emerald-500/10 text-emerald-500 border-emerald-500/30" },
  dorado: { btn: "bg-amber-500 hover:bg-amber-600 text-slate-950", txt: "text-amber-500", badge: "bg-amber-500/10 text-amber-500 border-amber-500/30" },
  azul: { btn: "bg-blue-600 hover:bg-blue-700 text-white", txt: "text-blue-500", badge: "bg-blue-500/10 text-blue-500 border-blue-500/30" },
  terracota: { btn: "bg-rose-600 hover:bg-rose-700 text-white", txt: "text-rose-500", badge: "bg-rose-500/10 text-rose-500 border-rose-500/30" }
};

 export default function LandingAsesor() {
  const { slug } = useParams();
  const [asesor, setAsesor] = useState(null);
  const [items, setItems] = useState([]);
  const [filtroOp, setFiltroOp] = useState("Todos");
  const [detalle, setDetalle] = useState(null);
  const [fotoIdx, setFotoIdx] = useState(0);
  const [cargando, setCargando] = useState(true);

  const fmt = (n) => "$" + Number(n || 0).toLocaleString("es-CO");
  const waLink = (num, texto) => {
    const clean = String(num || "").replace(/\D/g, "").replace(/^57/, "");
    return ["https:/", "://whatsapp.com", "send?phone=57" + clean + "&text=" + encodeURIComponent(texto)].join("/");
  };


  useEffect(() => {
    if (!slug) return;
    (async () => {
      const { data: perf } = await supabase.from("perfiles").select("*").eq("slug", slug).single();
      if (perf) {
        setAsesor(perf);
        const { data: props } = await supabase.from("inmuebles").select("*").eq("usuario_id", perf.id).eq("estado", "activo").order("creado_en", { ascending: false });
        if (props) setItems(props);
      }
      setCargando(false);
    })();
  }, [slug]);

  if (cargando) return <div className="min-h-screen flex items-center justify-center text-sm font-bold text-slate-400">Cargando portafolio...</div>;
  if (!asesor) return <div className="min-h-screen flex items-center justify-center text-sm font-bold text-slate-500">Portafolio no encontrado.</div>;

  const oscuro = asesor.tema === "oscuro";
  const pal = COLORES[asesor.color_acento] || COLORES.esmeralda;
  const iniciales = (asesor.nombre || "IN").split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  const lista = items.filter((i) => filtroOp === "Todos" || i.operacion === filtroOp);
  return (
    <div className={"min-h-screen pb-16 transition " + (oscuro ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-900")}>
      <header className={"border-b py-8 px-4 text-center " + (oscuro ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200")}>
        <div className="max-w-3xl mx-auto flex flex-col items-center space-y-3">
          {asesor.logo_url ? (
            <img src={asesor.logo_url} alt={asesor.nombre} className="w-20 h-20 rounded-2xl object-cover shadow-md border border-slate-700/20" />
          ) : (
            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-black shadow-md ${pal.btn}`}>
              {iniciales}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-black tracking-tight">{asesor.nombre}</h1>
            <p className={"text-xs font-semibold mt-0.5 " + (oscuro ? "text-slate-400" : "text-slate-500")}>Portafolio Inmobiliario · Casanare</p>
          </div>
          {asesor.whatsapp && (
            <a href={waLink(asesor.whatsapp, "Hola " + asesor.nombre + ", vi tu portafolio web y busco información sobre un inmueble.")} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-extrabold shadow-sm ${pal.btn}`}>
              <Phone className="w-4 h-4" /> Contactar por WhatsApp
            </a>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-extrabold text-sm">Propiedades Disponibles ({lista.length})</h2>
          <div className={"inline-flex p-1 rounded-full text-xs font-bold " + (oscuro ? "bg-slate-900" : "bg-slate-200/80")}>
            {["Todos", "Arriendo", "Venta"].map((op) => (
              <button key={op} onClick={() => setFiltroOp(op)} className={"px-4 py-1 rounded-full transition " + (filtroOp === op ? pal.btn : "opacity-70")}>{op}</button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {lista.map((item) => (
            <div key={item.id} onClick={() => { setDetalle(item); setFotoIdx(0); }} className={"rounded-2xl border overflow-hidden shadow-sm hover:shadow-lg transition cursor-pointer group " + (oscuro ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200")}>
              <div className="relative h-52 bg-slate-800 overflow-hidden">
                <img src={item.fotos?.[0] || "https://unsplash.com"} alt={item.titulo} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                <span className="absolute top-3 left-3 bg-black/75 text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                  <MapPin className={`w-3 h-3 ${pal.txt}`} /> {item.municipio} · {item.barrio}
                </span>
                <span className={`absolute top-3 right-3 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border backdrop-blur ${pal.badge}`}>
                  {item.operacion}
                </span>
              </div>
              <div className="p-4">
                <p className={`text-xl font-extrabold ${pal.txt}`}>{fmt(item.precio)}<span className="text-xs font-normal opacity-60">{item.operacion === "Arriendo" ? "/mes" : ""}</span></p>
                <h3 className="font-bold text-sm mt-1 line-clamp-1">{item.titulo}</h3>
                {item.habitaciones > 0 && (
                  <div className="flex gap-2 mt-2.5 text-[11px] font-semibold opacity-75">
                    <span className={"px-2 py-0.5 rounded-md " + (oscuro ? "bg-slate-800" : "bg-slate-100")}>{item.habitaciones} Hab</span>
                    <span className={"px-2 py-0.5 rounded-md " + (oscuro ? "bg-slate-800" : "bg-slate-100")}>{item.banos} Baños</span>
                  </div>
                )}
              </div>
            </div>
          ))}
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
                  <img key={idx} src={f} onClick={() => setFotoIdx(idx)} alt="" className={"w-12 h-12 rounded-lg object-cover cursor-pointer border-2 shrink-0 " + (fotoIdx === idx ? "border-emerald-500" : "border-transparent opacity-60")} />
                ))}
              </div>
            )}
            <div className="p-5 space-y-3">
              <div className="flex justify-between items-center">
                <span className={`text-xs font-bold ${pal.txt}`}>{detalle.municipio} · {detalle.barrio}</span>
                <span className={`text-xl font-black ${pal.txt}`}>{fmt(detalle.precio)}</span>
              </div>
              <h2 className="font-extrabold text-base">{detalle.titulo}</h2>
              <p className="text-xs opacity-80 leading-relaxed">{detalle.descripcion}</p>
              <div className="grid grid-cols-12 gap-2 pt-2">
                <a href={waLink(detalle.whatsapp_contacto || asesor.whatsapp, "Hola " + asesor.nombre + ", me interesa esta propiedad: " + detalle.titulo)} target="_blank" rel="noreferrer" className={`col-span-8 font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 ${pal.btn}`}>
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
