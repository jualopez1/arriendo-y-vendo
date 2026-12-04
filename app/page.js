"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "./lib/supabase";
import { DocumentoLegal, ReciboContable } from "./lib/contratos";
import { PlusCircle, FileText, User, Heart, AlertTriangle, Phone, Sparkles, LogOut, Award, X, CheckCircle2, Share2, MapPin, Eye, EyeOff, ShieldCheck, SlidersHorizontal, Star, Flag, Clock, RefreshCw } from "lucide-react";

const MUNICIPIOS = ["Todos", "Yopal", "Aguazul", "Maní", "Tauramena"];
const TIPOS_A = ["Todos", "Habitación", "Casa", "Apartamento"];
const TIPOS_V = ["Todos", "Casa", "Apartamento", "Finca", "Lote"];
const EXTRAS_U = ["Aire acondicionado", "Mascotas permitidas", "Zona de ropas", "Amoblada", "Tanque de agua", "Balcón"];
const EXTRAS_R = ["Agua propia / Aljibe", "Pastos / Potreros", "Corral / Galpón", "Cerca a vía", "Esquinero / Plano"];
const ETIQUETAS_POS = ["Buena atención", "Contesta rápido", "Igual que las fotos"];
const ETIQUETAS_NEG = ["Mala atención", "No se parece a las fotos", "No admite mascotas", "No admite bebés", "Ya no está disponible"];

const MUESTRAS = [
  { id: "m1", estado: "activo", operacion: "Arriendo", tipo_inmueble: "Casa", municipio: "Yopal", barrio: "El Nogal", titulo: "Casa en arriendo en Yopal (El Nogal) - 3 Hab / 2 Baños", descripcion: "Casa en arriendo ubicada en Yopal, sector El Nogal. 3 habitaciones y 2 baños. Patio (Sí), Cocina (Sí), Sala (Sí), Comedor (Sí). Parqueadero: Carro.", precio: 1250000, whatsapp_contacto: "3100000001", habitaciones: 3, banos: 2, patio: true, cocina: true, sala: true, comedor: true, parqueadero: "Carro", fotos: ["https://unsplash.com"], perfiles: { nombre: "Propietario Verificado", wa_verificado: true, insignia_oro: true } },
  { id: "m2", estado: "activo", operacion: "Arriendo", tipo_inmueble: "Apartamento", municipio: "Aguazul", barrio: "Centro", titulo: "Apartamento en arriendo en Aguazul (Centro) - 2 Hab / 2 Baños", descripcion: "Apartamento en 2do piso en Centro, Aguazul. 2 habitaciones, 2 baños, Cocina (Sí), Sala (Sí), Comedor (Sí). Parqueadero: Moto.", precio: 750000, whatsapp_contacto: "3100000002", habitaciones: 2, banos: 2, patio: false, cocina: true, sala: true, comedor: true, parqueadero: "Moto", fotos: ["https://unsplash.com"], perfiles: { nombre: "Carlos Mendoza", wa_verificado: true, insignia_oro: false } },
  { id: "m3", estado: "activo", operacion: "Arriendo", tipo_inmueble: "Habitación", es_hotel_mensual: true, municipio: "Maní", barrio: "La Esperanza", titulo: "Habitación Mensual Hotel en arriendo en Maní - 1 Hab / 1 Baño", descripcion: "Habitación tarifa mensual para trabajadores o contratistas en La Esperanza, Maní. Baño privado y servicios incluidos.", precio: 420000, whatsapp_contacto: "3100000003", habitaciones: 1, banos: 1, patio: false, cocina: false, sala: false, comedor: false, parqueadero: "Moto", fotos: ["https://unsplash.com"], perfiles: { nombre: "Hotel El Llano", wa_verificado: true, insignia_oro: true } },
  { id: "m4", estado: "activo", operacion: "Venta", tipo_inmueble: "Finca", municipio: "Tauramena", barrio: "Paso Cusiana", titulo: "Finca en venta en Tauramena (Paso Cusiana) - 15 ha", descripcion: "Finca en venta ubicada en Tauramena, vereda Paso Cusiana con 15 hectáreas, vivienda de 3 habitaciones, 2 baños y Cocina (Sí).", precio: 380000000, whatsapp_contacto: "3100000004", habitaciones: 3, banos: 2, patio: true, cocina: true, sala: true, comedor: true, parqueadero: "No", fotos: ["https://unsplash.com"], perfiles: { nombre: "Fincas Casanare", wa_verificado: true, insignia_oro: true } },
  { id: "m5", estado: "activo", operacion: "Venta", tipo_inmueble: "Lote", municipio: "Yopal", barrio: "La Niata", titulo: "Lote en venta en Yopal (La Niata) - 120 m²", descripcion: "Lote en venta en Yopal, sector La Niata de 120 m². Servicios instalados y escritura al día.", precio: 65000000, whatsapp_contacto: "3100000005", habitaciones: 0, banos: 0, patio: false, cocina: false, sala: false, comedor: false, parqueadero: "No", fotos: ["https://unsplash.com"], perfiles: { nombre: "Lotes Yopal", wa_verificado: true, insignia_oro: false } }
];
export default function Home() {
  const [tab, setTab] = useState("explorar");
  const [session, setSession] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [usuariosAdmin, setUsuariosAdmin] = useState([]);
  const [inmuebles, setInmuebles] = useState([]);
  const [valoraciones, setValoraciones] = useState([]);
  const [misContactos, setMisContactos] = useState([]);
  const [favoritos, setFavoritos] = useState([]);
  const [detalle, setDetalle] = useState(null);
  const [fotoIdx, setFotoIdx] = useState(0);
  const [avisoShare, setAvisoShare] = useState("");

  const [fOp, setFOp] = useState("Arriendo");
  const [fMun, setFMun] = useState("Todos");
  const [fTipo, setFTipo] = useState("Todos");
  const [fOrden, setFOrden] = useState("valoracion");
  const [verMasFiltros, setVerMasFiltros] = useState(false);
  const [fHab, setFHab] = useState(0);
  const [fBanos, setFBanos] = useState(0);
  const [fParq, setFParq] = useState("todas");
  const [fPatio, setFPatio] = useState(false);
  const [fCocina, setFCocina] = useState(false);
  const [fSala, setFSala] = useState(false);
  const [fComedor, setFComedor] = useState(false);
  const [fModHab, setFModHab] = useState("todas");
  const [alertaTel, setAlertaTel] = useState("");
  const [alertaOk, setAlertaOk] = useState(false);

  const [verPanelVal, setVerPanelVal] = useState(false);
  const [etiquetasSel, setEtiquetasSel] = useState([]);
  const [enviandoVal, setEnviandoVal] = useState(false);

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
  const [nuevaPass, setNuevaPass] = useState("");
  const [verPass, setVerPass] = useState(false);
  const [authMsg, setAuthMsg] = useState("");

  const [slugEdit, setSlugEdit] = useState("");
  const [bioEdit, setBioEdit] = useState("");
  const [temaEdit, setTemaEdit] = useState("claro");
      

  const [logoFile, setLogoFile] = useState(null);
  const [guardandoMarca, setGuardandoMarca] = useState(false);
  const [copiadoCat, setCopiadoCat] = useState(false);
  const [codInput, setCodInput] = useState("");
  const [waReclamo, setWaReclamo] = useState("");
  const [editItem, setEditItem] = useState(null);
  const [alertasAdmin, setAlertasAdmin] = useState([]);
    const [subCuenta, setSubCuenta] = useState("propiedades");
    const [editandoPerfil, setEditandoPerfil] = useState(false);
  const [nombreEdit, setNombreEdit] = useState("");
  const [waEdit, setWaEdit] = useState("");
    const [modoOscuro, setModoOscuro] = useState(false);
  const toggleModoOscuro = () => {
    const next = !modoOscuro;
    setModoOscuro(next);
    try { localStorage.setItem("cr_dark", next ? "1" : "0"); } catch {}
  };


  const descargarTarjetaQR = () => {
    if (!slugEdit) return alert("Primero guarda el enlace de tu portafolio en 'Mi Web & QR'.");
    const urlCat = window.location.origin + "/" + slugEdit;
    const c = document.createElement("canvas");
    c.width = 900; c.height = 500;
    const ctx = c.getContext("2d");
    const acento = perfil?.color_acento || "#059669";
    ctx.fillStyle = "#0F172A"; ctx.fillRect(0, 0, 900, 500);
    ctx.fillStyle = acento; ctx.fillRect(0, 0, 24, 500);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 38px sans-serif";
    ctx.fillText((perfil?.nombre || "Asesor Inmobiliario").toUpperCase(), 64, 120);
    ctx.fillStyle = acento; ctx.font = "bold 20px sans-serif";
    ctx.fillText("✓ ASESOR VERIFICADO · CASANARERAÍZ", 64, 162);
    ctx.fillStyle = "#cbd5e1"; ctx.font = "20px sans-serif";
    ctx.fillText((bioEdit || "Arriendos y Ventas en Casanare · Atención Directa").slice(0, 56), 64, 215);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 26px sans-serif";
    ctx.fillText(`📲 WhatsApp: ${perfil?.whatsapp || tel || ""}`, 64, 340);
    ctx.fillStyle = "#94a3b8"; ctx.font = "18px monospace";
    ctx.fillText((typeof window !== "undefined" ? window.location.host : "casanareraiz.com") + "/" + slugEdit, 64, 385);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(620, 115, 220, 220);
    const qrImg = new Image();
    qrImg.crossOrigin = "anonymous";
    qrImg.onload = () => {
      ctx.drawImage(qrImg, 630, 125, 200, 200);
      ctx.fillStyle = "#94a3b8"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("ESCANEA MI PORTAFOLIO", 730, 362);
      const a = document.createElement("a");
      a.href = c.toDataURL("image/png");
      a.download = `Tarjeta_QR_${slugEdit}.png`;
      a.click();
    };
    const qrHost = ["api", "qrserver", "com"].join(".");
    qrImg.src = `https://${qrHost}/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(urlCat)}`;
  };





  const [subDoc, setSubDoc] = useState("contrato");
  const [itemContrato, setItemContrato] = useState(null);
  const [cDir, setCDir] = useState("");
  const [cDueno, setCDueno] = useState("");
  const [cDuenoCC, setCDuenoCC] = useState("");
  const [cCliente, setCCliente] = useState("");
  const [cClienteCC, setCClienteCC] = useState("");
  const [cFecha, setCFecha] = useState("");
  const [cMatricula, setCMatricula] = useState("");
  const [cMedioPago, setCMedioPago] = useState("Efectivo / Transferencia");
  const [cDuenoDir, setCDuenoDir] = useState("");
  const [cDuenoEmail, setCDuenoEmail] = useState("");
  const [cClienteEmail, setCClienteEmail] = useState("");
  const [cCodeudor, setCCodeudor] = useState("");
  const [cCodeudorCC, setCCodeudorCC] = useState("");
  const [cFechaEsc, setCFechaEsc] = useState("");
  const [cDuenoCivil, setCDuenoCivil] = useState("Soltero(a)");
  const [cClienteCivil, setCClienteCivil] = useState("Soltero(a)");
  const [cClienteDir, setCClienteDir] = useState("");
  const [cOficinaReg, setCOficinaReg] = useState("Yopal");
  const [cCatastral, setCCatastral] = useState("N/A");
  const [cAreaVenta, setCAreaVenta] = useState("");
  const [cLinderos, setCLinderos] = useState("");
  const [cEscAntNum, setCEscAntNum] = useState("");
  const [cEscAntFecha, setCEscAntFecha] = useState("");
  const [cEscAntNotaria, setCEscAntNotaria] = useState("");
  const [cAbonoInicial, setCAbonoInicial] = useState("");
  const [cMedioSaldo, setCMedioSaldo] = useState("Transferencia bancaria / Cheque de gerencia");
  const [cHoraEsc, setCHoraEsc] = useState("10:00 A. M.");
  const [cNotariaEsc, setCNotariaEsc] = useState("");
  const [cPenalPct, setCPenalPct] = useState("DIEZ POR CIENTO (10%)");


  const [rMes, setRMes] = useState("Diciembre 2026");
  const [rValor, setRValor] = useState("1250000");
  const [rMedio, setRMedio] = useState("Transferencia / Nequi");
  const [rPagador, setRPagador] = useState("");
  const [rPagadorCC, setRPagadorCC] = useState("");
  const [rReceptor, setRReceptor] = useState("");
  const [rReceptorCC, setRReceptorCC] = useState("");
  const [rInmueble, setRInmueble] = useState("");
  const [rWaDestino, setRWaDestino] = useState("");
  const numRecibo = String(Math.floor(1000 + (Date.now() % 9000)));

  const fmt = (n) => "$" + Number(n || 0).toLocaleString("es-CO");
    const waHrefBuild = (num, texto) => {
    const clean = String(num || "").replace(/\D/g, "").replace(/^57/, "");
    const u = new URL(`https://${["api", "whatsapp", "com"].join(".")}/send`);
    u.searchParams.set("phone", "57" + clean);
    u.searchParams.set("text", texto);
    return u.toString();
  };


  const esAdmin = session?.user?.email === "jualopez17@gmail.com";

    useEffect(() => {
    cargar();
    try {
            if (localStorage.getItem("cr_dark") === "1") setModoOscuro(true);

      const favs = JSON.parse(localStorage.getItem("ayv_favs") || "[]");
      if (Array.isArray(favs)) setFavoritos(favs);
    } catch {}
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) cargarPerfil(session.user);
    });
    const { data: l } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") { setAuthModo("recuperar"); setTab("cuenta"); }
      if (s?.user) cargarPerfil(s.user);
      else { setPerfil(null); setMisContactos([]); }
    });
    return () => l.subscription.unsubscribe();
  }, []);

  const toggleFav = (id) => {
    const next = favoritos.includes(id) ? favoritos.filter((f) => f !== id) : [...favoritos, id];
    setFavoritos(next);
    try { localStorage.setItem("ayv_favs", JSON.stringify(next)); } catch {}
  };

  async function cargarPerfil(user) {
    const { data } = await supabase.from("perfiles").select("*").eq("id", user.id).single();
    const soyAdmin = user.email === "jualopez17@gmail.com";
        if (data) {
      setPerfil(data);
      if (data.whatsapp && !soyAdmin) setTel(data.whatsapp);
      if (data.nombre) { setCDueno(data.nombre); setRReceptor(data.nombre); }
      setSlugEdit(data.slug || data.nombre?.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "");
      setTemaEdit(data.tema || "claro");
      setBioEdit(data.bio || "");
    }

    const { data: conts } = await supabase.from("contactos_realizados").select("inmueble_id").eq("usuario_id", user.id);
    if (conts) setMisContactos(conts.map((c) => c.inmueble_id));
    if (soyAdmin) {
      const { data: us } = await supabase.from("perfiles").select("*").order("creado_en", { ascending: false });
      if (us) setUsuariosAdmin(us);
      const { data: als } = await supabase.from("alertas_busqueda").select("*").order("creado_en", { ascending: false });
      if (als) setAlertasAdmin(als);
    }
  }

  async function cargar() {
    const { data } = await supabase.from("inmuebles").select("*, perfiles(nombre, wa_verificado, insignia_oro, slug)").order("creado_en", { ascending: false });
    const lista = data && data.length > 0 ? data : MUESTRAS;
    setInmuebles(lista);
    const { data: vals } = await supabase.from("valoraciones").select("*");
    if (vals) setValoraciones(vals);
    const pId = new URLSearchParams(window.location.search).get("p");
    if (pId) {
      const enc = lista.find((x) => String(x.id) === String(pId));
      if (enc) setDetalle(enc);
    }
  }

       function compartirItem(item, e) {
    if (e) e.stopPropagation();
    const url = window.location.origin + "/p/" + item.id;
    const accion = item.operacion === "Arriendo" ? "SE ARRIENDA" : "SE VENDE";
    const texto = `🏡 *${accion} en ${item.municipio} (${item.barrio})* por *${fmt(item.precio)}*.\nTrato directo sin intermediarios en ArriendoYVendo.com 👇\n`;
    if (navigator.share) {
      navigator.share({ title: item.titulo, text: texto, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(texto + url);
      setAvisoShare("¡Tarjeta lista copiada! Pégalo en tu Estado de WhatsApp o Facebook.");
      setTimeout(() => setAvisoShare(""), 3500);
    }
  }



  async function enviarValoracion() {
    if (!etiquetasSel.length || !detalle || !session?.user) return;
    setEnviandoVal(true);
    const esPos = etiquetasSel.some((t) => ETIQUETAS_POS.includes(t)) && !etiquetasSel.some((t) => ETIQUETAS_NEG.includes(t));
    const { error } = await supabase.from("valoraciones").insert([{
      inmueble_id: detalle.id, usuario_id: session.user.id, etiquetas: etiquetasSel, es_positiva: esPos
    }]);
    if (!error) {
      if (etiquetasSel.includes("Ya no está disponible")) {
        const yaNo = valoraciones.filter((v) => v.inmueble_id === detalle.id && v.etiquetas?.includes("Ya no está disponible")).length + 1;
        if (yaNo >= 2) await supabase.from("inmuebles").update({ estado: "pausado" }).eq("id", detalle.id);
      }
      setEtiquetasSel([]);
      setVerPanelVal(false);
      cargar();
    } else {
      alert("Ya valoraste esta propiedad anteriormente.");
    }
    setEnviandoVal(false);
  }

  async function reportarInmueble(item) {
    if (String(item.id).startsWith("m")) return alert("Anuncio de muestra.");
    const nuevos = (item.reportes || 0) + 1;
    await supabase.from("inmuebles").update({ reportes: nuevos, estado: nuevos >= 2 ? "pausado" : "activo" }).eq("id", item.id);
    window.open(waHrefBuild("3164847433", `🚨 Reporte de anuncio sospechoso en ArriendoYVendo: ${item.titulo} (ID: ${item.id})`), "_blank");
    cargar();
  }

  function procesarFoto(file) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const w = 1200, h = 750;
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.filter = "brightness(1.06) contrast(1.08) saturate(1.1)";
        const r = Math.max(w / img.width, h / img.height);
        const nw = img.width * r, nh = img.height * r;
        ctx.drawImage(img, (w - nw) / 2, (h - nh) / 2, nw, nh);
        canvas.toBlob((blob) => resolve(blob || file), "image/jpeg", 0.82);
      };
      img.onerror = () => resolve(file);
      img.src = URL.createObjectURL(file);
    });
  }

  function extraerColorLogo(file) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = 40; c.height = 40;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0, 40, 40);
        const d = ctx.getImageData(0, 0, 40, 40).data;
        let r = 0, g = 0, b = 0, count = 0;
        for (let i = 0; i < d.length; i += 4) {
          const [cr, cg, cb, ca] = [d[i], d[i + 1], d[i + 2], d[i + 3]];
          if (ca > 180 && !(cr > 235 && cg > 235 && cb > 235) && !(cr < 25 && cg < 25 && cb < 25)) {
            r += cr; g += cg; b += cb; count++;
          }
        }
        if (!count) return resolve("#059669");
        const hex = "#" + [r, g, b].map((v) => Math.round(v / count).toString(16).padStart(2, "0")).join("");
        resolve(hex);
      };
      img.onerror = () => resolve("#059669");
      img.src = URL.createObjectURL(file);
    });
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
      const viv = hab > 0 ? `vivienda de ${hab} habitaciones, ${banos} baños y Cocina (${cocina ? "Sí" : "No"})` : `terreno rural sin construcción (Cocina: ${cocina ? "Sí" : "No"})`;
      return `Finca en venta ubicada en ${mun}${barrio ? ", vereda " + barrio : ""}${ha ? " con extensión de " + ha + " hectáreas" : ""}, ${viv}. Servicios: ${serv.toLowerCase()}. Documentación: ${contrato}.${extras.length ? " Extras: " + extras.join(", ") + "." : ""}`;
    }
    const base = `${hotel && tipo === "Habitación" ? "Habitación mensual hotel/residencia" : tipo} en ${op.toLowerCase()} en ${mun}${barrio ? ", sector " + barrio : ""}. `;
    const esp = (tipo === "Casa" || tipo === "Apartamento")
      ? `Ofrece ${hab} habitaciones y ${banos} baños${tipo === "Apartamento" ? ` (Piso ${piso})` : ""}. Áreas comunes: ${tipo === "Casa" ? `Patio (${patio ? "Sí" : "No"}), ` : ""}Cocina (${cocina ? "Sí" : "No"}), Sala (${sala ? "Sí" : "No"}), Comedor (${comedor ? "Sí" : "No"}). `
      : `Cuenta con ${hab} habitación(es) y ${banos} baño(s). `;
    const cond = `Parqueadero: ${parq}. Servicios: ${serv.toLowerCase()}. ${op === "Arriendo" ? `Contrato: ${hotel ? "Por mes" : contrato}.` : `Documentos: ${contrato}.`}`;
    return base + esp + cond + (extras.length ? ` Extras: ${extras.join(", ")}.` : "");
  };

  async function publicar(e) {
    e.preventDefault();
    if (!session) { alert("Inicia sesión para publicar."); return setTab("cuenta"); }
    if (!precio || Number(precio) < 50000) return alert("Ingresa un valor válido (mínimo $50.000).");
    setEnviando(true);
    const urls = [];
    for (let i = 0; i < Math.min(7, fotos.length); i++) {
      const optimizada = await procesarFoto(fotos[i]);
      const path = `${session.user.id}/${Date.now()}_${i}.jpg`;
      const { error } = await supabase.storage.from("fotos-inmuebles").upload(path, optimizada, { contentType: "image/jpeg" });
      if (!error) urls.push(supabase.storage.from("fotos-inmuebles").getPublicUrl(path).data.publicUrl);
    }
         const codReclamo = esAdmin ? "CAS-" + Math.floor(1000 + Math.random() * 9000) : null;
    const { data, error } = await supabase.from("inmuebles").insert([{
      usuario_id: session.user.id, operacion: op, tipo_inmueble: tipo, es_hotel_mensual: tipo === "Habitación" ? hotel : false,
      municipio: mun, barrio: barrio.trim() || "Zona Central", direccion_privada: dir.trim(),
      titulo: manual && titM.trim() ? titM.trim() : titAuto,
      descripcion: manual && descM.trim() ? descM.trim() : descAuto(),
      precio: Number(precio), whatsapp_contacto: tel.replace(/\D/g, ""),
      habitaciones: tipo === "Lote" ? 0 : hab, banos: tipo === "Lote" ? 0 : banos,
      piso: tipo === "Apartamento" ? piso : null, hectareas: tipo === "Finca" ? Number(ha || 0) : null,
      parqueadero: (tipo === "Lote" || tipo === "Finca") ? "No" : parq, patio, cocina, sala, comedor, servicios: serv,
      termino_contrato: hotel ? "Por mes" : contrato, extras, fotos: urls, codigo_reclamo: codReclamo
    }]).select().single();
    setEnviando(false);
    if (error) return alert(error.message);
    setCreado(data); setBarrio(""); setDir(""); setFotos([]); cargar();

  }

  async function handleAuth(e) {
    e.preventDefault();
    setAuthMsg("");
    if (authModo === "recuperar") {
      if (nuevaPass.length < 6) return setAuthMsg("La nueva contraseña debe tener mínimo 6 caracteres.");
      const { error } = await supabase.auth.updateUser({ password: nuevaPass });
      if (error) return setAuthMsg(error.message);
      setAuthModo("login"); setNuevaPass(""); setAuthMsg("¡Contraseña actualizada! Ya puedes usar tu cuenta.");
      return;
    }
    if (authModo === "registro") {
      const cel = authWhatsapp.replace(/\D/g, "");
      if (cel.length !== 10 || !cel.startsWith("3")) return setAuthMsg("Ingresa un WhatsApp válido de Colombia (10 dígitos empezando por 3).");
      const { data, error } = await supabase.auth.signUp({ email: authEmail, password: authPass, options: { data: { full_name: authNombre, whatsapp: cel } } });
      if (error) return setAuthMsg(error.message);
      if (data?.user) await supabase.from("perfiles").update({ whatsapp: cel, nombre: authNombre }).eq("id", data.user.id);
      if (data?.session) setTab("explorar");
      else { setAuthModo("login"); setAuthMsg("¡Cuenta creada! Inicia sesión ahora."); }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: authEmail, password: authPass });
      if (error) setAuthMsg("Correo o clave incorrectos.");
      else setTab("explorar");
    }
  }

  const scoreVal = (id) => {
    const vs = valoraciones.filter((v) => v.inmueble_id === id);
    if (!vs.length) return { total: 0, pct: 0 };
    return { total: vs.length, pct: Math.round((vs.filter((v) => v.es_positiva).length / vs.length) * 100) };
  };

  const activos = inmuebles.filter((i) => i.estado === "activo");
  const filtrados = activos
    .filter((i) => i.operacion === fOp && (fMun === "Todos" || i.municipio === fMun) && (fTipo === "Todos" || i.tipo_inmueble === fTipo))
    .filter((i) => fTipo === "Lote" || fHab === 0 || (fHab === 4 ? (i.habitaciones || 0) >= 4 : (i.habitaciones || 0) === fHab))
    .filter((i) => fTipo === "Lote" || fBanos === 0 || (fBanos === 3 ? (i.banos || 0) >= 3 : (i.banos || 0) === fBanos))
    .filter((i) => fTipo === "Lote" || fTipo === "Finca" || fParq === "todas" || i.parqueadero === fParq)
    .filter((i) => !fPatio || i.patio)
    .filter((i) => !fCocina || i.cocina)
    .filter((i) => !fSala || i.sala)
    .filter((i) => !fComedor || i.comedor)
    .filter((i) => fTipo !== "Habitación" || fModHab === "todas" || (fModHab === "hotel" ? i.es_hotel_mensual : !i.es_hotel_mensual))
    .sort((a, b) => {
      const oroA = a.perfiles?.insignia_oro ? 1 : 0;
      const oroB = b.perfiles?.insignia_oro ? 1 : 0;
      if (oroB !== oroA) return oroB - oroA;
      if (fOrden === "valoracion") return scoreVal(b.id).total - scoreVal(a.id).total;
      if (fOrden === "menor") return a.precio - b.precio;
      if (fOrden === "mayor") return b.precio - a.precio;
      return 0;
    });

  const cantExtra = (fHab ? 1 : 0) + (fBanos ? 1 : 0) + (fParq !== "todas" ? 1 : 0) + (fPatio ? 1 : 0) + (fCocina ? 1 : 0) + (fSala ? 1 : 0) + (fComedor ? 1 : 0) + (fModHab !== "todas" ? 1 : 0);
  const diasDesde = (f) => f ? Math.floor((Date.now() - new Date(f).getTime()) / 86400000) : 0;
  const misInmuebles = session ? inmuebles.filter((i) => i.usuario_id === session.user.id) : [];
  const misCerrados = misInmuebles.filter((i) => i.estado === "arrendado" || i.estado === "vendido");
  const misVencidos30 = misInmuebles.filter((i) => i.estado === "activo" && diasDesde(i.creado_en) >= 30);
  const adminVencidos30 = activos.filter((i) => !String(i.id).startsWith("m") && diasDesde(i.creado_en) >= 30);
  return (
       return (
    <div className={"min-h-screen pb-24 md:pb-12 transition-colors " + (modoOscuro ? "cr-dark bg-[#070B14] text-slate-100" : "bg-[#F8FAFC] text-[#0F172A]")}>
      {modoOscuro && (
        <style>{`
          .cr-dark header, .cr-dark nav { background-color: rgba(15, 23, 42, 0.94) !important; border-color: #1e293b !important; }
          .cr-dark .bg-white { background-color: #0f172a !important; color: #f1f5f9 !important; border-color: #1e293b !important; }
          .cr-dark .bg-slate-50, .cr-dark .bg-slate-100 { background-color: #1e293b !important; color: #e2e8f0 !important; border-color: #334155 !important; }
          .cr-dark .text-slate-900, .cr-dark .text-slate-800, .cr-dark .text-slate-700, .cr-dark .text-\\[\\#0F172A\\] { color: #f8fafc !important; }
          .cr-dark .text-slate-600, .cr-dark .text-slate-500 { color: #94a3b8 !important; }
          .cr-dark input, .cr-dark select, .cr-dark textarea { background-color: #1e293b !important; color: #f8fafc !important; border-color: #334155 !important; }
          .cr-dark .border, .cr-dark .border-t, .cr-dark .border-b, .cr-dark .border-slate-200 { border-color: #1e293b !important; }
          .cr-dark #area-contrato-limpio, .cr-dark #area-recibo-limpio { background-color: #ffffff !important; color: #0f172a !important; }
          .cr-dark #area-contrato-limpio *, .cr-dark #area-recibo-limpio * { color: #0f172a !important; }
        `}</style>
      )}

      {avisoShare && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#0F172A] text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg">
          {avisoShare}
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
                <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <button onClick={() => setTab("explorar")} className="flex items-center gap-2.5 text-left">
            <img src="/icon.png" alt="CasanareRaíz" className="w-9 h-9 rounded-xl object-cover shadow-sm" />
            <div>
              <span className="font-extrabold text-base tracking-tight block leading-none text-[#0F172A]">CasanareRaíz</span>
              <span className="text-[11px] font-medium text-slate-500">Casanare sin intermediarios</span>
            </div>
          </button>
                  <button
            type="button"
            onClick={toggleModoOscuro}
            title={modoOscuro ? "Cambiar a Modo Claro" : "Cambiar a Modo Oscuro"}
            className={"ml-auto md:ml-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-extrabold transition-all active:translate-y-0.5 select-none " + (modoOscuro ? "bg-gradient-to-b from-slate-800 to-slate-950 text-amber-300 border border-amber-400/40 shadow-[0_3px_0_#020617,0_4px_12px_rgba(251,191,36,0.28)]" : "bg-gradient-to-b from-white to-slate-100 text-slate-700 border border-slate-300 shadow-[0_3px_0_#cbd5e1,0_4px_10px_rgba(15,23,42,0.12)]")}
          >
            {modoOscuro ? (
              <svg viewBox="0 0 32 32" className="w-4 h-4 drop-shadow-[0_0_5px_rgba(251,191,36,0.9)]">
                <g fill="#FBBF24" stroke="#D97706" strokeWidth="0.6">
                  <polygon points="16,1 18.2,9 13.8,9" />
                  <polygon points="16,31 18.2,23 13.8,23" />
                  <polygon points="1,16 9,18.2 9,13.8" />
                  <polygon points="31,16 23,18.2 23,13.8" />
                  <polygon points="5.4,5.4 11.8,9.8 9.8,11.8" />
                  <polygon points="26.6,26.6 20.2,22.2 22.2,20.2" />
                  <polygon points="26.6,5.4 22.2,11.8 20.2,9.8" />
                  <polygon points="5.4,26.6 9.8,20.2 11.8,22.2" />
                </g>
                <circle cx="16" cy="16" r="6.2" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.2" />
              </svg>
            ) : (
              <span className="w-4 h-4 rounded-full bg-gradient-to-br from-slate-700 to-slate-950 text-amber-300 flex items-center justify-center text-[10px] shadow-inner">🌙</span>
            )}
            <span className="hidden sm:inline">{modoOscuro ? "Sol Casanare" : "Oscuro"}</span>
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
          <div className="max-w-2xl mx-auto mb-6">
            <div className="flex justify-center mb-3">
              <div className="inline-flex bg-slate-200/80 p-1 rounded-full">
                {["Arriendo", "Venta"].map((x) => (
                  <button key={x} onClick={() => { setFOp(x); setFTipo("Todos"); }} className={"px-6 py-1.5 rounded-full text-xs font-extrabold transition " + (fOp === x ? "bg-[#059669] text-white shadow-sm" : "text-slate-600")}>{x}</button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl md:rounded-full border border-slate-200 shadow-md p-2 grid grid-cols-3 gap-2 items-center">
              <div className="px-3 py-1 border-r border-slate-100">
                <span className="block text-[10px] font-extrabold uppercase text-slate-400">Municipio</span>
                <select value={fMun} onChange={(e) => setFMun(e.target.value)} className="w-full text-xs font-bold text-[#0F172A] bg-transparent outline-none">
                  {MUNICIPIOS.map((m) => <option key={m} value={m}>{m === "Todos" ? "Todos los municipios" : m}</option>)}
                </select>
              </div>
              <div className="px-3 py-1 border-r border-slate-100">
                <span className="block text-[10px] font-extrabold uppercase text-slate-400">Tipo</span>
                <select value={fTipo} onChange={(e) => { setFTipo(e.target.value); setFHab(0); setFBanos(0); setFParq("todas"); }} className="w-full text-xs font-bold text-[#0F172A] bg-transparent outline-none">
                  {(fOp === "Arriendo" ? TIPOS_A : TIPOS_V).map((t) => <option key={t} value={t}>{t === "Todos" ? "Todos los tipos" : t}</option>)}
                </select>
              </div>
              <div className="px-3 py-1">
                <span className="block text-[10px] font-extrabold uppercase text-slate-400">Ordenar</span>
                <select value={fOrden} onChange={(e) => setFOrden(e.target.value)} className="w-full text-xs font-bold text-[#0F172A] bg-transparent outline-none">
                  <option value="valoracion">Mejor valoración</option>
                  <option value="menor">Menor precio</option>
                  <option value="mayor">Mayor precio</option>
                  <option value="recientes">Más recientes</option>
                </select>
              </div>
            </div>

            {fTipo !== "Lote" && (
              <div className="mt-4 pl-2">
                <button type="button" onClick={() => setVerMasFiltros(!verMasFiltros)} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#059669] bg-white border border-slate-200 px-3 py-1.5 rounded-full shadow-sm">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#059669]" /> Más filtros {cantExtra > 0 ? `(${cantExtra})` : ""}
                </button>
                {verMasFiltros && (
                  <div className="mt-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-md space-y-3 text-xs">
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Habitaciones</span>
                      <div className="flex flex-wrap gap-1.5">
                        {[{ l: "Cualquiera", v: 0 }, { l: "1", v: 1 }, { l: "2", v: 2 }, { l: "3", v: 3 }, { l: "4+", v: 4 }].map((x) => (
                          <button key={x.v} type="button" onClick={() => setFHab(x.v)} className={"px-3 py-1 rounded-lg font-bold border " + (fHab === x.v ? "bg-[#059669] text-white border-[#059669]" : "bg-slate-50 text-slate-600 border-slate-200")}>{x.l}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Baños</span>
                      <div className="flex flex-wrap gap-1.5">
                        {[{ l: "Cualquiera", v: 0 }, { l: "1", v: 1 }, { l: "2", v: 2 }, { l: "3+", v: 3 }].map((x) => (
                          <button key={x.v} type="button" onClick={() => setFBanos(x.v)} className={"px-3 py-1 rounded-lg font-bold border " + (fBanos === x.v ? "bg-[#059669] text-white border-[#059669]" : "bg-slate-50 text-slate-600 border-slate-200")}>{x.l}</button>
                        ))}
                      </div>
                    </div>
                    {fTipo !== "Finca" && (
                      <div>
                        <span className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Parqueadero</span>
                        <div className="flex flex-wrap gap-1.5">
                          {[{ l: "Cualquiera", v: "todas" }, { l: "Carro", v: "Carro" }, { l: "Moto", v: "Moto" }].map((x) => (
                            <button key={x.v} type="button" onClick={() => setFParq(x.v)} className={"px-3 py-1 rounded-lg font-bold border " + (fParq === x.v ? "bg-[#059669] text-white border-[#059669]" : "bg-slate-50 text-slate-600 border-slate-200")}>{x.l}</button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Áreas incluidas</span>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { l: "Patio", v: fPatio, s: setFPatio },
                          { l: "Cocina", v: fCocina, s: setFCocina },
                          { l: "Sala", v: fSala, s: setFSala },
                          { l: "Comedor", v: fComedor, s: setFComedor }
                        ].map((x) => (
                          <button key={x.l} type="button" onClick={() => x.s(!x.v)} className={"px-3 py-1 rounded-lg font-bold border " + (x.v ? "bg-[#059669] text-white border-[#059669]" : "bg-slate-50 text-slate-600 border-slate-200")}>{x.l}</button>
                        ))}
                      </div>
                    </div>
                    {(fTipo === "Habitación" || fTipo === "Todos") && fOp === "Arriendo" && (
                      <div>
                        <span className="block text-[10px] font-extrabold uppercase text-slate-400 mb-1">Modalidad habitación</span>
                        <div className="flex flex-wrap gap-1.5">
                          {[{ l: "Todas", v: "todas" }, { l: "Casa familia", v: "familia" }, { l: "Hotel mensual", v: "hotel" }].map((x) => (
                            <button key={x.v} type="button" onClick={() => setFModHab(x.v)} className={"px-3 py-1 rounded-lg font-bold border " + (fModHab === x.v ? "bg-[#059669] text-white border-[#059669]" : "bg-slate-50 text-slate-600 border-slate-200")}>{x.l}</button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t">
                      <button type="button" onClick={() => { setFHab(0); setFBanos(0); setFParq("todas"); setFPatio(false); setFCocina(false); setFSala(false); setFComedor(false); setFModHab("todas"); }} className="text-slate-500 font-bold">Limpiar</button>
                      <button type="button" onClick={() => setVerMasFiltros(false)} className="bg-[#059669] text-white font-bold px-4 py-1 rounded-lg">Listo</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          {filtrados.length === 0 ? (
            <div className="bg-white rounded-2xl border p-6 text-center max-w-md mx-auto">
              <Sparkles className="w-8 h-8 text-[#059669] mx-auto mb-2" />
              <h3 className="font-extrabold text-sm">Aún no hay opciones con esos filtros</h3>
              {alertaOk ? <p className="text-xs text-[#059669] font-bold mt-2">¡Radar activado!</p> : (
                <form onSubmit={async (e) => { e.preventDefault(); await supabase.from("alertas_busqueda").insert([{ contacto: alertaTel, operacion: fOp, municipio: fMun }]); setAlertaOk(true); }} className="flex gap-2 mt-3">
                  <input required placeholder="Tu WhatsApp para avisarte" value={alertaTel} onChange={(e) => setAlertaTel(e.target.value)} className="flex-1 text-xs border rounded-xl px-3 py-2" />
                  <button className="bg-[#059669] text-white text-xs font-bold px-4 rounded-xl">Avisarme</button>
                </form>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtrados.map((item) => {
                const sv = scoreVal(item.id);
                return (
                  <div key={item.id} onClick={() => { setDetalle(item); setFotoIdx(0); setVerPanelVal(false); setEtiquetasSel([]); }} className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-lg transition cursor-pointer group">
                    <div className="relative h-52 bg-slate-200 overflow-hidden">
                      <img src={item.fotos?.[0] || "https://unsplash.com"} alt={item.titulo} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                      <span className="absolute top-3 left-3 bg-[#0F172A]/85 backdrop-blur text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#059669]" /> {item.municipio} · {item.barrio}
                      </span>
                      <div className="absolute top-3 right-3 flex gap-1.5">
                        <button onClick={(e) => compartirItem(item, e)} title="Compartir en redes" className="w-8 h-8 rounded-full bg-white/95 flex items-center justify-center shadow hover:bg-emerald-50">
                          <Share2 className="w-4 h-4 text-[#059669]" />
                        </button>
                         <button onClick={(e) => { e.stopPropagation(); toggleFav(item.id); }} className="w-8 h-8 rounded-full bg-white/95 flex items-center justify-center shadow">

                          <Heart className={"w-4 h-4 " + (favoritos.includes(item.id) ? "fill-red-500 text-red-500" : "text-slate-600")} />
                        </button>
                      </div>
                      <span className="absolute bottom-2.5 left-3 bg-black/60 text-white text-[10px] font-semibold px-2 py-0.5 rounded">ArriendoYVendo · {item.whatsapp_contacto}</span>
                    </div>
                    <div className="p-4">
                      <div className="flex justify-between items-center">
                        <p className="text-xl font-extrabold text-[#059669]">{fmt(item.precio)}<span className="text-xs font-normal text-slate-400">{item.operacion === "Arriendo" ? "/mes" : ""}</span></p>
                        {sv.total > 0 && (
                          <span className="text-xs font-extrabold text-amber-600 flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-full">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> {sv.pct}% ({sv.total})
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {item.perfiles?.insignia_oro && <span className="text-[10px] font-bold bg-amber-50 text-[#D97706] border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1"><Award className="w-3 h-3" /> Insignia Oro</span>}
                        {item.perfiles?.wa_verificado && <span className="text-[10px] font-bold bg-emerald-50 text-[#059669] border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> WA Verificado</span>}
                      </div>
                      <h3 className="font-bold text-sm text-[#0F172A] mt-1.5 line-clamp-1">{item.titulo}</h3>
                      {item.habitaciones > 0 && (
                        <div className="flex gap-2 mt-2.5 text-[11px] font-semibold text-slate-500">
                          <span className="bg-slate-100 px-2 py-0.5 rounded-md">{item.habitaciones} Hab</span>
                          <span className="bg-slate-100 px-2 py-0.5 rounded-md">{item.banos} Baños</span>
                          {item.parqueadero && item.parqueadero !== "No" && <span className="bg-slate-100 px-2 py-0.5 rounded-md">Parq: {item.parqueadero}</span>}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      )}
      {detalle && (() => {
        const valsDet = valoraciones.filter((v) => v.inmueble_id === detalle.id);
        const conteoEtiq = {};
        valsDet.forEach((v) => (v.etiquetas || []).forEach((e) => { conteoEtiq[e] = (conteoEtiq[e] || 0) + 1; }));
        const yaContacte = misContactos.includes(detalle.id);
        const waUrl = waHrefBuild(detalle.whatsapp_contacto, `Hola, vi tu anuncio en ArriendoYVendo.com: ${detalle.titulo} (${fmt(detalle.precio)})`);
        return (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-xl my-auto">
              <div className="relative h-56 bg-slate-900">
                <img src={detalle.fotos?.[fotoIdx] || detalle.fotos?.[0] || "https://unsplash.com"} alt="" className="w-full h-full object-cover" />
                {detalle.fotos?.length > 1 && (
                  <span className="absolute bottom-2 right-3 bg-black/70 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    {fotoIdx + 1} / {detalle.fotos.length}
                  </span>
                )}
                <button onClick={() => { setDetalle(null); setFotoIdx(0); window.history.replaceState({}, "", "/"); }} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white flex items-center justify-center shadow"><X className="w-4 h-4" /></button>
              </div>
              {detalle.fotos?.length > 1 && (
                <div className="flex gap-1.5 px-4 pt-3 overflow-x-auto">
                  {detalle.fotos.map((f, idx) => (
                    <img key={idx} src={f} onClick={() => setFotoIdx(idx)} alt="" className={"w-12 h-12 rounded-lg object-cover cursor-pointer border-2 shrink-0 " + (fotoIdx === idx ? "border-[#059669]" : "border-transparent opacity-60")} />
                  ))}
                </div>
              )}
              <div className="p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-[#059669]">{detalle.municipio} · {detalle.barrio}</span>
                  <span className="text-xl font-black text-[#059669]">{fmt(detalle.precio)}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {detalle.perfiles?.insignia_oro && <span className="text-[10px] font-bold bg-amber-50 text-[#D97706] border border-amber-200 px-2 py-0.5 rounded-full">🏅 Insignia Oro</span>}
                  {detalle.perfiles?.wa_verificado && <span className="text-[10px] font-bold bg-emerald-50 text-[#059669] border border-emerald-200 px-2 py-0.5 rounded-full">✅ Casa Verificada por WhatsApp</span>}
                </div>
                <h2 className="font-extrabold text-base">{detalle.titulo}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{detalle.descripcion}</p>
                <div className="bg-red-50 border border-red-200 rounded-xl p-2.5 flex gap-2 text-[11px] text-red-900">
                  <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0" />
                  <span>Nunca transfieras dinero por Nequi para "apartar" sin visitar el inmueble primero.</span>
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => {
                      if (session?.user && !String(detalle.id).startsWith("m")) {
                        supabase.from("contactos_realizados").upsert([{ inmueble_id: detalle.id, usuario_id: session.user.id }]).then(() => {
                          if (!misContactos.includes(detalle.id)) setMisContactos([...misContactos, detalle.id]);
                        });
                      }
                    }}
                    className="col-span-7 bg-[#059669] hover:bg-[#047857] text-white font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-4 h-4" /> Contactar al Dueño
                  </a>
                  <button onClick={(e) => compartirItem(detalle, e)} className="col-span-3 bg-slate-100 hover:bg-slate-200 text-[#0F172A] font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-1">
                    <Share2 className="w-4 h-4 text-[#059669]" /> Compartir
                  </button>
                  <button onClick={() => reportarInmueble(detalle)} title="Reportar" className="col-span-2 bg-red-50 hover:bg-red-100 text-red-600 font-extrabold py-3 rounded-xl text-xs flex items-center justify-center">
                    <Flag className="w-4 h-4" />
                  </button>
                </div>
                {Object.keys(conteoEtiq).length > 0 && (
                  <div className="bg-slate-50 border rounded-xl p-3 space-y-1.5">
                    <span className="block text-[10px] font-extrabold uppercase text-slate-400">Experiencias verificadas ({valsDet.length})</span>
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(conteoEtiq).map(([k, cnt]) => (
                        <span key={k} className={"text-[11px] font-bold px-2.5 py-0.5 rounded-full " + (ETIQUETAS_POS.includes(k) ? "bg-emerald-50 text-[#059669]" : "bg-amber-50 text-amber-800")}>{k} ({cnt})</span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="border-t pt-2.5 text-[11px]">
                  {!session ? (
                    <div className="flex items-center justify-between text-slate-500">
                      <span>🔒 Inicia sesión, verifica tu WA y contacta al dueño para valorar.</span>
                      <button onClick={() => { setDetalle(null); setTab("cuenta"); }} className="font-extrabold text-[#059669] shrink-0 ml-2">Entrar →</button>
                    </div>
                  ) : !perfil?.wa_verificado ? (
                    <div className="flex items-center justify-between text-slate-500">
                      <span>🛡️ Si quieres valorar, primero verifica tu WhatsApp en tu Cuenta.</span>
                      <button onClick={() => { setDetalle(null); setTab("cuenta"); }} className="font-extrabold text-[#059669] shrink-0 ml-2">Verificar →</button>
                    </div>
                  ) : !yaContacte ? (
                    <p className="text-slate-500">💬 Ya estás verificado. Primero contacta al dueño por WhatsApp arriba para poder valorar.</p>
                  ) : (
                    <div>
                      <button onClick={() => setVerPanelVal(!verPanelVal)} className="font-extrabold text-[#059669] flex items-center gap-1">
                        ⭐ Valorar experiencia con esta propiedad {verPanelVal ? "▴" : "▾"}
                      </button>
                      {verPanelVal && (
                        <div className="mt-2 bg-slate-50 border rounded-xl p-3 space-y-2">
                          <div className="flex flex-wrap gap-1.5">
                            {[...ETIQUETAS_POS, ...ETIQUETAS_NEG].map((et) => (
                              <button key={et} type="button" onClick={() => setEtiquetasSel(etiquetasSel.includes(et) ? etiquetasSel.filter((x) => x !== et) : [...etiquetasSel, et])} className={"px-2.5 py-1 rounded-lg font-bold border " + (etiquetasSel.includes(et) ? "bg-[#059669] text-white border-[#059669]" : "bg-white text-slate-600")}>{et}</button>
                            ))}
                          </div>
                          <button onClick={enviarValoracion} disabled={enviandoVal || !etiquetasSel.length} className="w-full bg-[#0F172A] text-white font-bold py-2 rounded-lg">
                            {enviandoVal ? "Guardando..." : "Guardar valoración"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
      {tab === "publicar" && (
        <main className="max-w-xl mx-auto px-4 pt-6">
          {creado ? (
            <div className="bg-white rounded-2xl border p-6 text-center space-y-3 shadow-sm">
              <CheckCircle2 className="w-12 h-12 text-[#059669] mx-auto" />
              <h2 className="text-xl font-extrabold">¡Inmueble Publicado!</h2>
              <p className="text-xs text-slate-500">Tu propiedad ya está activa para todo Casanare.</p>
                                          {creado.codigo_reclamo && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2">
                  <span className="block text-[10px] font-extrabold uppercase text-amber-800">🔑 Código de Reclamo para el Dueño</span>
                  <p className="text-lg font-black tracking-widest text-[#0F172A]">{creado.codigo_reclamo}</p>
                  <input
                    type="tel"
                    placeholder="WhatsApp del dueño (Ej: 3101234567)"
                    value={waReclamo}
                    onChange={(e) => setWaReclamo(e.target.value)}
                    className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs font-bold text-center"
                  />
                  <a
                    href={waHrefBuild(waReclamo || creado.whatsapp_contacto, `Hola, subi tu inmueble "${creado.titulo}" en ArriendoYVendo para ayudarte a ${creado.operacion === "Arriendo" ? "arrendarlo" : "venderlo"} rapido y sin comisiones. Si quieres administrarlo tu mismo y descargar tus contratos gratis, entra a Cuenta en ${typeof window !== "undefined" ? window.location.origin : ""} y reclama tu anuncio con el codigo: *${creado.codigo_reclamo}*`)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => {
                      const cel = String(waReclamo || "").replace(/\D/g, "");
                      if (cel.length === 10) {
                        supabase.from("inmuebles").update({ whatsapp_contacto: cel }).eq("id", creado.id).then(() => cargar());
                      }
                    }}
                    className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5"
                  >
                    📲 Enviar Código por WhatsApp al Dueño
                  </a>
                </div>
              )}


              <button onClick={(e) => compartirItem(creado, e)} className="w-full bg-[#059669] text-white font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-2">
                <Share2 className="w-4 h-4" /> Compartir en WhatsApp / Facebook
              </button>
              <button onClick={() => { setDetalle(creado); setCreado(null); setTab("explorar"); }} className="w-full bg-[#0F172A] text-white font-extrabold py-3 rounded-xl text-xs">
                Ver mi publicación en el portal
              </button>
              <button onClick={() => setCreado(null)} className="w-full bg-slate-100 text-[#0F172A] font-bold py-3 rounded-xl text-xs">
                + Publicar otro inmueble
              </button>
            </div>
          ) : (
            <form onSubmit={publicar} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="bg-slate-100 p-1 rounded-xl grid grid-cols-2 gap-1">
                {["Arriendo", "Venta"].map((x) => (
                  <button type="button" key={x} onClick={() => { setOp(x); setTipo("Casa"); setHotel(false); setHab(3); setBanos(2); setContrato(x === "Arriendo" ? "12 meses" : "Escritura al día"); }} className={"py-2.5 rounded-lg text-xs font-extrabold transition " + (op === x ? "bg-white text-[#0F172A] shadow-sm" : "text-slate-500")}>{x}</button>
                ))}
              </div>

              <div className={"grid gap-1.5 " + (op === "Arriendo" ? "grid-cols-3" : "grid-cols-4")}>
                {(op === "Arriendo" ? TIPOS_A : TIPOS_V).filter((t) => t !== "Todos").map((t) => (
                  <button type="button" key={t} onClick={() => { setTipo(t); if (t !== "Habitación") setHotel(false); if (t === "Finca") { setHab(0); setBanos(0); } else if (hab === 0) { setHab(2); setBanos(1); } }} className={"py-2 rounded-xl text-xs font-bold border transition " + (tipo === t ? "bg-[#059669] text-white border-[#059669]" : "bg-white text-slate-600 border-slate-200")}>{t}</button>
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
                    <span className="block text-xs font-bold text-slate-700 mb-1">Habitaciones {tipo === "Finca" ? "(0 si no tiene)" : ""}</span>
                    <div className="bg-slate-100 rounded-xl p-1 flex items-center justify-between">
                      <button type="button" onClick={() => setHab(Math.max(tipo === "Finca" ? 0 : 1, hab - 1))} className="w-8 h-8 rounded-lg bg-white font-bold shadow-sm">-</button>
                      <span className="font-extrabold text-sm">{hab}</span>
                      <button type="button" onClick={() => setHab(hab + 1)} className="w-8 h-8 rounded-lg bg-white font-bold shadow-sm">+</button>
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-700 mb-1">Baños {tipo === "Finca" ? "(0 si no tiene)" : ""}</span>
                    <div className="bg-slate-100 rounded-xl p-1 flex items-center justify-between">
                      <button type="button" onClick={() => setBanos(Math.max(tipo === "Finca" ? 0 : 1, banos - 1))} className="w-8 h-8 rounded-lg bg-white font-bold shadow-sm">-</button>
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
                    {MUNICIPIOS.filter((m) => m !== "Todos").map((m) => <option key={m}>{m}</option>)}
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

              {tipo !== "Lote" && tipo !== "Finca" && (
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
                <span className="text-xs font-bold text-slate-700">📸 Subir hasta 7 fotos ({fotos.length} seleccionadas · Optimización HD)</span>
                <input type="file" accept="image/*" multiple onChange={(e) => setFotos(Array.from(e.target.files).slice(0, 7))} className="hidden" />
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
            <div className="bg-slate-100 p-1 rounded-xl grid grid-cols-2 gap-1">
              <button type="button" onClick={() => setSubDoc("contrato")} className={"py-2 rounded-lg text-xs font-extrabold transition " + (subDoc === "contrato" ? "bg-white text-[#0F172A] shadow-sm" : "text-slate-500")}>📄 Contrato Legal (Notaría)</button>
              <button type="button" onClick={() => setSubDoc("recibo")} className={"py-2 rounded-lg text-xs font-extrabold transition " + (subDoc === "recibo" ? "bg-white text-[#0F172A] shadow-sm" : "text-slate-500")}>🧾 Recibo de Pago Mensual</button>
            </div>

            {subDoc === "contrato" ? (
              <>
                <h1 className="text-base font-extrabold">Contratos Legales Gratuitos</h1>
                {misCerrados.length === 0 ? (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center space-y-3">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Para generar un contrato completo de arrendamiento o promesa de compraventa, primero ve a tu <strong>Cuenta</strong> y marca tu inmueble como <strong>"✅ ¡Lo arrendé!"</strong> o <strong>"✅ ¡Lo vendí!"</strong>.
                    </p>
                    <button onClick={() => setTab("cuenta")} className="bg-[#059669] text-white text-xs font-extrabold px-5 py-2.5 rounded-xl">
                      Ir a Mis Publicaciones →
                    </button>
                  </div>
                ) : (
                  <>
                    <select value={itemContrato?.id || ""} onChange={(e) => { const f = misCerrados.find((i) => i.id === e.target.value); setItemContrato(f || null); if (f?.direccion_privada) setCDir(f.direccion_privada); }} className="w-full text-xs font-bold border rounded-xl p-3">
                      <option value="">-- Selecciona un negocio cerrado ({misCerrados.length}) --</option>
                      {misCerrados.map((i) => <option key={i.id} value={i.id}>{i.operacion}: {i.titulo} ({fmt(i.precio)})</option>)}
                    </select>
                    {itemContrato && (
                      <>
                                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Dirección exacta del inmueble*</span>
                            <input placeholder="Ej: Cra 19 # 14-40, Barrio Pradera" value={cDir} onChange={(e) => setCDir(e.target.value)} className="w-full border rounded-xl p-2.5" />
                          </div>
                          <div>
                            <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Matrícula Inmobiliaria (Opcional)</span>
                            <input placeholder="Ej: 470-12345" value={cMatricula} onChange={(e) => setCMatricula(e.target.value)} className="w-full border rounded-xl p-2.5" />
                          </div>
                          <div>
                            <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">{itemContrato.operacion === "Arriendo" ? "Fecha de inicio contrato*" : "Fecha entrega inmueble*"}</span>
                            <input type="date" value={cFecha} onChange={(e) => setCFecha(e.target.value)} className="w-full border rounded-xl p-2.5" />
                          </div>
                          <div>
                            <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Medio de pago</span>
                            <input placeholder="Ej: Efectivo / Transferencia Nequi" value={cMedioPago} onChange={(e) => setCMedioPago(e.target.value)} className="w-full border rounded-xl p-2.5" />
                          </div>
                          <div>
                            <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">{itemContrato.operacion === "Arriendo" ? "Nombre Arrendador (Dueño)*" : "Nombre Vendedor*"}</span>
                            <input placeholder="Nombre completo" value={cDueno} onChange={(e) => setCDueno(e.target.value)} className="w-full border rounded-xl p-2.5" />
                          </div>
                          <div>
                            <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Cédula Dueño / Vendedor*</span>
                            <input placeholder="Sin puntos ni espacios" value={cDuenoCC} onChange={(e) => setCDuenoCC(e.target.value)} className="w-full border rounded-xl p-2.5" />
                          </div>
                          {itemContrato.operacion === "Arriendo" && (
                            <>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Dirección notificación Arrendador</span>
                                <input placeholder="Ej: Calle 10 # 20-15, Yopal" value={cDuenoDir} onChange={(e) => setCDuenoDir(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Correo notificación Arrendador</span>
                                <input type="email" placeholder="correo@ejemplo.com" value={cDuenoEmail || session?.user?.email || ""} onChange={(e) => setCDuenoEmail(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                            </>
                          )}
                          <div>
                            <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">{itemContrato.operacion === "Arriendo" ? "Nombre Arrendatario (Inquilino)*" : "Nombre Comprador*"}</span>
                            <input placeholder="Nombre completo" value={cCliente} onChange={(e) => setCCliente(e.target.value)} className="w-full border rounded-xl p-2.5" />
                          </div>
                          <div>
                            <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Cédula Inquilino / Comprador*</span>
                            <input placeholder="Sin puntos ni espacios" value={cClienteCC} onChange={(e) => setCClienteCC(e.target.value)} className="w-full border rounded-xl p-2.5" />
                          </div>
                          {itemContrato.operacion === "Arriendo" ? (
                            <>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Correo notificación Arrendatario</span>
                                <input type="email" placeholder="inquilino@ejemplo.com" value={cClienteEmail} onChange={(e) => setCClienteEmail(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Nombre Codeudor (Opcional)</span>
                                <input placeholder="Dejar vacío si no aplica" value={cCodeudor} onChange={(e) => setCCodeudor(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                               {(cCodeudor || "").trim() && (

                                <div>
                                  <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Cédula Codeudor</span>
                                  <input placeholder="Sin puntos ni espacios" value={cCodeudorCC} onChange={(e) => setCCodeudorCC(e.target.value)} className="w-full border rounded-xl p-2.5" />
                                </div>
                              )}
                            </>
                                                     ) : (
                            <>
                              <div className="sm:col-span-2 bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-[11px] text-amber-900">
                                📋 <strong>Tip Notarial:</strong> Ten a la mano el <strong>Certificado de Tradición y Libertad</strong> (menos de 30 días de expedido) para copiar exactamente la Matrícula Inmobiliaria, los linderos y la escritura anterior.
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Estado civil Vendedor*</span>
                                <select value={cDuenoCivil} onChange={(e) => setCDuenoCivil(e.target.value)} className="w-full border rounded-xl p-2.5 bg-white">
                                  <option>Soltero(a)</option>
                                  <option>Casado(a)</option>
                                  <option>Unión Marital de Hecho</option>
                                </select>
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Estado civil Comprador*</span>
                                <select value={cClienteCivil} onChange={(e) => setCClienteCivil(e.target.value)} className="w-full border rounded-xl p-2.5 bg-white">
                                  <option>Soltero(a)</option>
                                  <option>Casado(a)</option>
                                  <option>Unión Marital de Hecho</option>
                                </select>
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Oficina de Registro</span>
                                <select value={cOficinaReg} onChange={(e) => setCOficinaReg(e.target.value)} className="w-full border rounded-xl p-2.5 bg-white">
                                  <option>Yopal</option>
                                  <option>Paz de Ariporo</option>
                                </select>
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Cédula Catastral</span>
                                <input placeholder="Ej: 850010100... o N/A" value={cCatastral} onChange={(e) => setCCatastral(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                                                            <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">{itemContrato.tipo_inmueble === "Casa" || itemContrato.tipo_inmueble === "Apartamento" ? "Área aproximada en m²" : "Área (m² o hectáreas)"}</span>
                                <input placeholder={itemContrato.tipo_inmueble === "Casa" || itemContrato.tipo_inmueble === "Apartamento" ? "Ej: 120" : "Ej: 15 hectáreas o 500 m²"} value={cAreaVenta} onChange={(e) => setCAreaVenta(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>

                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">No. Escritura Anterior</span>
                                <input placeholder="Ej: 1425" value={cEscAntNum} onChange={(e) => setCEscAntNum(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Fecha Escritura Anterior</span>
                                <input type="date" value={cEscAntFecha} onChange={(e) => setCEscAntFecha(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Notaría Anterior</span>
                                <input placeholder="Ej: Primera de Yopal" value={cEscAntNotaria} onChange={(e) => setCEscAntNotaria(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                              <div className="sm:col-span-2">
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Linderos (según Escritura o Certificado de Tradición)</span>
                                <textarea rows={2} placeholder="Por el Norte con..., por el Sur con..., por el Oriente con..., por el Occidente con..." value={cLinderos} onChange={(e) => setCLinderos(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Abono Inicial / Arras (COP)</span>
                                <input type="number" placeholder="Ej: 20000000" value={cAbonoInicial} onChange={(e) => setCAbonoInicial(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Medio de pago del Saldo</span>
                                <input placeholder="Transferencia / Cheque de gerencia" value={cMedioSaldo} onChange={(e) => setCMedioSaldo(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Fecha firma Escritura Pública*</span>
                                <input type="date" value={cFechaEsc} onChange={(e) => setCFechaEsc(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Hora exacta Escritura</span>
                                <input placeholder="Ej: 10:00 A. M." value={cHoraEsc} onChange={(e) => setCHoraEsc(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Notaría en Casanare</span>
                                <select value={cNotariaEsc} onChange={(e) => setCNotariaEsc(e.target.value)} className="w-full border rounded-xl p-2.5 bg-white">
                                  <option value="">{itemContrato.municipio === "Yopal" ? "Primera del Círculo de Yopal" : `Única del Círculo de ${itemContrato.municipio}, Casanare`}</option>
                                  <option>Primera del Círculo de Yopal</option>
                                  <option>Segunda del Círculo de Yopal</option>
                                  <option>Única del Círculo de Aguazul, Casanare</option>
                                  <option>Única del Círculo de Maní, Casanare</option>
                                  <option>Única del Círculo de Tauramena, Casanare</option>
                                  <option>Única del Círculo de Villanueva, Casanare</option>
                                  <option>Única del Círculo de Paz de Ariporo, Casanare</option>
                                </select>
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Cláusula Penal (%)</span>
                                <input value={cPenalPct} onChange={(e) => setCPenalPct(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Dirección notificación Vendedor</span>
                                <input placeholder="Dirección física Vendedor" value={cDuenoDir} onChange={(e) => setCDuenoDir(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Correo notificación Vendedor</span>
                                <input type="email" placeholder="vendedor@ejemplo.com" value={cDuenoEmail || session?.user?.email || ""} onChange={(e) => setCDuenoEmail(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Dirección notificación Comprador</span>
                                <input placeholder="Dirección física Comprador" value={cClienteDir} onChange={(e) => setCClienteDir(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                              <div>
                                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Correo notificación Comprador</span>
                                <input type="email" placeholder="comprador@ejemplo.com" value={cClienteEmail} onChange={(e) => setCClienteEmail(e.target.value)} className="w-full border rounded-xl p-2.5" />
                              </div>
                            </>
                          )}
                        </div>
                        <DocumentoLegal item={itemContrato} dir={cDir} matricula={cMatricula} medioPago={cMedioPago} dueno={cDueno} duenoCC={cDuenoCC} duenoCivil={cDuenoCivil} duenoDir={cDuenoDir} duenoEmail={cDuenoEmail || session?.user?.email} cliente={cCliente} clienteCC={cClienteCC} clienteCivil={cClienteCivil} clienteDir={cClienteDir} clienteEmail={cClienteEmail} codeudor={cCodeudor} codeudorCC={cCodeudorCC} fecha={cFecha} fechaEscritura={cFechaEsc} horaEsc={cHoraEsc} notariaEsc={cNotariaEsc} oficinaReg={cOficinaReg} catastral={cCatastral} areaVenta={cAreaVenta} linderos={cLinderos} escAntNum={cEscAntNum} escAntFecha={cEscAntFecha} escAntNotaria={cEscAntNotaria} abonoInicial={cAbonoInicial} medioSaldo={cMedioSaldo} penalPct={cPenalPct} />


                      </>
                    )}
                  </>
                )}
              </>
            ) : (
              <div className="space-y-3 text-xs">
                <h1 className="text-base font-extrabold">Recibo de Pago Mensual (Soporte Contable)</h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Mes pagado</span>
                    <input value={rMes} onChange={(e) => setRMes(e.target.value)} className="w-full border rounded-xl p-2.5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Valor pagado (COP)</span>
                    <input type="number" value={rValor} onChange={(e) => setRValor(e.target.value)} className="w-full border rounded-xl p-2.5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Medio de pago</span>
                    <select value={rMedio} onChange={(e) => setRMedio(e.target.value)} className="w-full border rounded-xl p-2.5 bg-white">
                      <option>Transferencia / Nequi</option>
                      <option>Efectivo</option>
                      <option>Consignación Bancaria</option>
                    </select>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Inmueble / Dirección</span>
                    <input placeholder="Ej: Casa El Nogal, Yopal" value={rInmueble} onChange={(e) => setRInmueble(e.target.value)} className="w-full border rounded-xl p-2.5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Nombre quien paga (Inquilino)</span>
                    <input placeholder="Nombre completo" value={rPagador} onChange={(e) => setRPagador(e.target.value)} className="w-full border rounded-xl p-2.5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Cédula quien paga</span>
                    <input placeholder="Cédula" value={rPagadorCC} onChange={(e) => setRPagadorCC(e.target.value)} className="w-full border rounded-xl p-2.5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Nombre quien recibe (Arrendador)</span>
                    <input placeholder="Nombre completo" value={rReceptor} onChange={(e) => setRReceptor(e.target.value)} className="w-full border rounded-xl p-2.5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Cédula quien recibe</span>
                    <input placeholder="Cédula" value={rReceptorCC} onChange={(e) => setRReceptorCC(e.target.value)} className="w-full border rounded-xl p-2.5" />
                  </div>
                  </div>
                                   <ReciboContable numRecibo={numRecibo} mes={rMes} valor={rValor} medio={rMedio} pagador={rPagador} pagadorCC={rPagadorCC} receptor={rReceptor} receptorCC={rReceptorCC} inmuebleTxt={rInmueble} waDestino={rWaDestino} setWaDestino={setRWaDestino} />
  
                </div>
              )}
            </div>
          </main>
        )}
        {tab === "cuenta" && (
         <main className="max-w-6xl mx-auto px-4 pt-6">
          {!session || authModo === "recuperar" ? (
            <form onSubmit={handleAuth} className="bg-white rounded-2xl border p-6 space-y-3 shadow-sm max-w-md mx-auto">
              <h1 className="text-lg font-extrabold text-center">
                {authModo === "recuperar" ? "Crear Nueva Contraseña" : authModo === "login" ? "Iniciar Sesión" : "Crear Cuenta Gratis"}
              </h1>
              {authModo === "recuperar" ? (
                <input type="password" required placeholder="Nueva contraseña (mínimo 6 caracteres)" value={nuevaPass} onChange={(e) => setNuevaPass(e.target.value)} className="w-full text-xs border rounded-xl p-3" />
              ) : (
                <>
                  {authModo === "registro" && (
                    <>
                      <input required placeholder="Nombre completo o Hotel" value={authNombre} onChange={(e) => setAuthNombre(e.target.value)} className="w-full text-xs border rounded-xl p-3" />
                      <input type="tel" required placeholder="WhatsApp Colombia (Ej. 3101234567)" value={authWhatsapp} onChange={(e) => setAuthWhatsapp(e.target.value)} className="w-full text-xs border rounded-xl p-3" />
                    </>
                  )}
                  <input type="email" required placeholder="Correo electrónico" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} className="w-full text-xs border rounded-xl p-3" />
                  <div className="relative flex items-center border rounded-xl pr-3">
                    <input type={verPass ? "text" : "password"} required placeholder="Contraseña (mínimo 6 caracteres)" value={authPass} onChange={(e) => setAuthPass(e.target.value)} className="w-full text-xs p-3 outline-none rounded-xl" />
                    <button type="button" onClick={() => setVerPass(!verPass)} className="text-slate-400 hover:text-slate-700">
                      {verPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </>
              )}
              {authMsg && <p className="text-xs font-bold text-[#059669]">{authMsg}</p>}
              <button className="w-full bg-[#059669] text-white font-extrabold py-3 rounded-xl text-sm">
                {authModo === "recuperar" ? "Guardar Nueva Contraseña" : authModo === "login" ? "Entrar" : "Registrarme Gratis"}
              </button>
              {authModo === "login" && (
                <button
                  type="button"
                  onClick={async () => {
                    if (!authEmail) return setAuthMsg("Escribe tu correo arriba primero para enviarte el enlace.");
                    const { error } = await supabase.auth.resetPasswordForEmail(authEmail, { redirectTo: window.location.origin });
                    setAuthMsg(error ? error.message : "¡Enlace enviado! Revisa tu correo para crear una nueva contraseña.");
                  }}
                  className="w-full text-xs font-semibold text-slate-500 hover:text-[#059669] text-center"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              )}
              {authModo !== "recuperar" && (
                <button type="button" onClick={() => setAuthModo(authModo === "login" ? "registro" : "login")} className="w-full text-xs font-bold text-[#059669] text-center">
                  {authModo === "login" ? "¿No tienes cuenta? Regístrate aquí" : "¿Ya tienes cuenta? Inicia sesión"}
                </button>
              )}
            </form>
          ) : (
                         <div className="space-y-5">
              <div className="bg-white rounded-2xl border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#059669]/10 text-[#059669] flex items-center justify-center font-black text-lg">
                    {(perfil?.nombre || session.user.email || "U")[0].toUpperCase()}
                  </div>
                  <div>
                    <h2 className="font-extrabold text-base leading-tight">👋 Hola, {perfil?.nombre || session.user.email}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">📲 {perfil?.whatsapp || "Sin WhatsApp"} · {perfil?.wa_verificado ? "✅ Verificado" : "Cuenta Activa"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-auto">
                  <button onClick={() => setTab("publicar")} className="bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-sm">+ Nueva Propiedad</button>
                  <button onClick={() => { supabase.auth.signOut(); setUsuariosAdmin([]); setAlertasAdmin([]); }} className="text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 px-3.5 py-2.5 rounded-xl">Salir</button>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <button onClick={() => setSubCuenta("propiedades")} className={"bg-white rounded-2xl border p-4 text-left transition hover:shadow-md " + (subCuenta === "propiedades" ? "border-[#059669] ring-2 ring-[#059669]/20" : "")}>
                  <span className="block text-[10px] font-extrabold uppercase text-slate-400">🟢 Activas</span>
                  <span className="text-xl font-black text-[#0F172A] mt-1 block">{misInmuebles.filter((i) => i.estado === "activo").length}</span>
                  <span className="text-[11px] text-slate-500">En vitrina pública</span>
                </button>
                <button onClick={() => setSubCuenta("propiedades")} className="bg-white rounded-2xl border p-4 text-left transition hover:shadow-md">
                  <span className="block text-[10px] font-extrabold uppercase text-slate-400">🏆 Cerradas</span>
                  <span className="text-xl font-black text-[#059669] mt-1 block">{misInmuebles.filter((i) => i.estado === "arrendado" || i.estado === "vendido").length}</span>
                  <span className="text-[11px] text-slate-500">Negocios concretados</span>
                </button>
                <button onClick={() => setSubCuenta("web")} className={"bg-white rounded-2xl border p-4 text-left transition hover:shadow-md " + (subCuenta === "web" ? "border-[#059669] ring-2 ring-[#059669]/20" : "")}>
                  <span className="block text-[10px] font-extrabold uppercase text-slate-400">🌐 Mi Portafolio</span>
                  <span className="text-sm font-black text-[#0F172A] mt-1.5 block truncate">{misInmuebles.filter((i) => !i.codigo_reclamo).length > 1 ? `/${slugEdit}` : "Activa con 2+ casas"}</span>
                  <span className="text-[11px] text-[#059669] font-bold">Configurar Web & QR →</span>
                </button>
                <div className="bg-white rounded-2xl border p-4 text-left">
                  <span className="block text-[10px] font-extrabold uppercase text-slate-400">🛡️ Confianza</span>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    <span className={"text-[10px] font-extrabold px-2 py-0.5 rounded-full " + (perfil?.wa_verificado ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500")}>{perfil?.wa_verificado ? "✅ WA Activo" : "WA Pendiente"}</span>
                    <span className={"text-[10px] font-extrabold px-2 py-0.5 rounded-full " + (perfil?.insignia_oro ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-slate-400")}>{perfil?.insignia_oro ? "🏅 Oro" : "Oro Opcional"}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-4 lg:order-2 space-y-4">
                  <div className="bg-sky-50/90 border border-sky-200 rounded-2xl p-4 space-y-2 text-xs shadow-sm">
                    <span className="block text-[10px] font-extrabold uppercase text-sky-800">🔑 ¿Te publicamos un inmueble?</span>
                    <p className="text-[11px] text-slate-600">Ingresa el código que te enviamos por WhatsApp para recibir tu anuncio:</p>
                    <div className="flex gap-2">
                      <input placeholder="Ej: CAS-4829" value={codInput} onChange={(e) => setCodInput(e.target.value.toUpperCase())} className="flex-1 min-w-0 bg-white border rounded-xl px-3 py-2 font-mono font-bold uppercase" />
                                            <button
                        type="button"
                        onClick={async () => {
                          const cod = codInput.trim();
                          if (!cod) return;
                          const { data: tit, error } = await supabase.rpc("reclamar_inmueble", { cod });
                          if (error) return alert(error.message);
                          setCodInput("");
                          await cargar();
                          alert(`¡Listo! La propiedad "${tit}" ahora es tuya.`);
                        }}
                        className="bg-sky-600 hover:bg-sky-700 text-white font-extrabold px-3.5 rounded-xl shrink-0"
                      >
                        Reclamar
                      </button>

                    </div>
                  </div>

                                <div className="bg-white rounded-2xl border p-4 sm:p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#059669]/10 text-[#059669] flex items-center justify-center font-black text-lg">
                      {(perfil?.nombre || session.user.email || "U")[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-extrabold text-base leading-tight">👋 Hola, {perfil?.nombre || session.user.email}</h2>
                        <button type="button" onClick={() => { setNombreEdit(perfil?.nombre || ""); setWaEdit(perfil?.whatsapp || ""); setEditandoPerfil(!editandoPerfil); }} className="text-[11px] font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 px-2 py-0.5 rounded-lg">✏️ Editar</button>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">📲 {perfil?.whatsapp || "Sin WhatsApp"} · {perfil?.wa_verificado ? "✅ Verificado" : "Cuenta Activa"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-auto">
                    <button onClick={() => setTab("publicar")} className="bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-sm">+ Nueva Propiedad</button>
                    <button onClick={() => { supabase.auth.signOut(); setUsuariosAdmin([]); setAlertasAdmin([]); }} className="text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 px-3.5 py-2.5 rounded-xl">Salir</button>
                  </div>
                </div>

                {editandoPerfil && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const cleanWa = String(waEdit || "").replace(/\D/g, "");
                      await supabase.from("perfiles").update({ nombre: nombreEdit.trim(), whatsapp: cleanWa }).eq("id", session.user.id);
                      setEditandoPerfil(false);
                      cargarPerfil(session.user);
                    }}
                    className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs"
                  >
                    <input required placeholder="Tu nombre o Inmobiliaria" value={nombreEdit} onChange={(e) => setNombreEdit(e.target.value)} className="border rounded-xl px-3 py-2 font-bold" />
                    <input required type="tel" placeholder="WhatsApp (10 dígitos)" value={waEdit} onChange={(e) => setWaEdit(e.target.value)} className="border rounded-xl px-3 py-2 font-bold" />
                    <button type="submit" className="bg-[#0F172A] text-white font-extrabold py-2 rounded-xl">Guardar Datos</button>
                  </form>
                )}
              </div>

                </div>
          



                                              <div className="lg:col-span-8 lg:order-1 space-y-4">
                  <div className="bg-white rounded-2xl border p-1.5 flex flex-wrap gap-1 text-xs font-extrabold shadow-sm">
                    <button onClick={() => setSubCuenta("propiedades")} className={"px-3.5 py-2 rounded-xl transition " + (subCuenta === "propiedades" ? "bg-[#0F172A] text-white" : "text-slate-500 hover:bg-slate-50")}>🏠 Propiedades ({misInmuebles.length})</button>
                    <button onClick={() => setSubCuenta("web")} className={"px-3.5 py-2 rounded-xl transition " + (subCuenta === "web" ? "bg-[#0F172A] text-white" : "text-slate-500 hover:bg-slate-50")}>🌐 Mi Web & QR</button>
                    {favoritos.length > 0 && (
                      <button onClick={() => setSubCuenta("favoritos")} className={"px-3.5 py-2 rounded-xl transition " + (subCuenta === "favoritos" ? "bg-[#0F172A] text-white" : "text-slate-500 hover:bg-slate-50")}>❤️ Favoritos ({favoritos.length})</button>
                    )}
                    {esAdmin && (
                      <button onClick={() => setSubCuenta("admin")} className={"px-3.5 py-2 rounded-xl transition " + (subCuenta === "admin" ? "bg-amber-400 text-slate-950" : "text-amber-700 hover:bg-amber-50")}>👑 Admin</button>
                    )}
                  </div>

                  {subCuenta === "propiedades" && (
                    <div className="bg-white rounded-2xl border p-4 sm:p-5 space-y-3 shadow-sm">
                      <div className="flex items-center justify-between">
                        <h3 className="font-extrabold text-sm">Mis Publicaciones ({misInmuebles.length})</h3>
                        <button onClick={() => setTab("publicar")} className="text-[11px] font-extrabold text-[#059669] hover:underline">+ Agregar otra</button>
                      </div>
                      {misInmuebles.length === 0 ? (
                        <div className="text-center py-8 space-y-2">
                          <p className="text-xs text-slate-500">Aún no tienes inmuebles publicados.</p>
                          <button onClick={() => setTab("publicar")} className="bg-[#059669] text-white font-extrabold text-xs px-4 py-2.5 rounded-xl">+ Publicar mi primer inmueble</button>
                        </div>
                      ) : misInmuebles.map((item) => (
                        <div key={item.id} className="border rounded-2xl p-3 flex flex-col sm:flex-row gap-3 hover:border-slate-300 transition">
                          <img src={item.fotos?.[0] || ""} alt={item.titulo} className="w-full sm:w-24 h-28 sm:h-24 rounded-xl object-cover bg-slate-100 shrink-0" />
                          <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <p className="font-extrabold text-xs truncate">{item.titulo}</p>
                                <span className={"text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full shrink-0 " + (item.estado === "activo" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600")}>{item.estado}</span>
                              </div>
                              <p className="text-xs font-black text-[#059669] mt-0.5">{fmt(item.precio)} <span className="text-slate-400 font-medium">· {item.municipio}</span></p>
                              {item.codigo_reclamo && (
                                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                  <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded">🔑 Custodia: {item.codigo_reclamo}</span>
                                  <a href={waHrefBuild(item.whatsapp_contacto, `Hola, subi tu inmueble "${item.titulo}" para ayudarte a ${item.operacion === "Arriendo" ? "arrendarlo" : "venderlo"} rapido y sin comisiones. Entra a Cuenta en ${typeof window !== "undefined" ? window.location.origin : ""} y reclama tu anuncio con el codigo: *${item.codigo_reclamo}*`)} target="_blank" rel="noreferrer" className="text-[10px] font-extrabold bg-amber-500 text-slate-950 px-2 py-0.5 rounded">📲 Reenviar</a>
                                </div>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button onClick={(e) => compartirItem(item, e)} className="bg-slate-100 text-slate-700 text-[11px] font-bold px-2.5 py-1 rounded-lg">↗️ Compartir</button>
                              <button onClick={() => setEditItem({ ...item })} className="bg-sky-50 text-sky-700 text-[11px] font-bold px-2.5 py-1 rounded-lg">✏️ Editar</button>
                              {item.estado === "activo" ? (
                                <>
                                  <button onClick={async () => { await supabase.from("inmuebles").update({ estado: "pausado" }).eq("id", item.id); cargar(); }} className="bg-slate-100 text-slate-600 text-[11px] font-bold px-2.5 py-1 rounded-lg">⏸️ Pausar</button>
                                  <button onClick={async () => { const nuevo = item.operacion === "Arriendo" ? "arrendado" : "vendido"; await supabase.from("inmuebles").update({ estado: nuevo }).eq("id", item.id); setItemContrato({ ...item, estado: nuevo }); setCDir(item.direccion_privada || ""); setSubDoc("contrato"); setTab("contratos"); cargar(); }} className="bg-[#059669] text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">✅ {item.operacion === "Arriendo" ? "¡Lo arrendé!" : "¡Lo vendí!"}</button>
                                </>
                              ) : (
                                <>
                                  <button onClick={async () => { await supabase.from("inmuebles").update({ estado: "activo", creado_en: new Date().toISOString() }).eq("id", item.id); cargar(); }} className="bg-emerald-50 text-[#059669] text-[11px] font-bold px-2.5 py-1 rounded-lg">🔄 Reactivar</button>
                                  <button onClick={() => { setItemContrato(item); setCDir(item.direccion_privada || ""); setSubDoc("contrato"); setTab("contratos"); }} className="bg-[#0F172A] text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">📄 Contrato</button>
                                </>
                              )}
                              <button onClick={async () => { if (confirm("¿Eliminar esta publicación definitivamente?")) { await supabase.from("inmuebles").delete().eq("id", item.id); cargar(); } }} className="bg-red-50 text-red-600 text-[11px] font-bold px-2 py-1 rounded-lg ml-auto">🗑️</button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {subCuenta === "web" && (
                    <div className="bg-white rounded-2xl border p-5 space-y-4 text-xs shadow-sm">
                      <div className="flex items-center justify-between">
                        <h3 className="font-extrabold text-sm">🌐 Mi Página Web Marca Blanca & Código QR</h3>
                        <span className="text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">100% Sin Competencia</span>
                      </div>
                      {misInmuebles.filter((i) => !i.codigo_reclamo).length < 2 ? (
                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
                          <p className="font-bold text-amber-950">Publica al menos 2 propiedades propias para activar tu página web personalizada.</p>
                          <button onClick={() => setTab("publicar")} className="bg-[#059669] text-white font-extrabold px-4 py-2 rounded-xl">+ Publicar propiedad</button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div>
                            <span className="block text-[10px] font-bold text-slate-500 mb-1">Enlace directo de tu portafolio</span>
                            <div className="flex items-center bg-slate-50 border rounded-xl px-3 py-2">
                              <span className="text-slate-400 font-mono text-xs">{typeof window !== "undefined" ? window.location.host : "casanareraiz.com"}/</span>
                              <input value={slugEdit} onChange={(e) => setSlugEdit(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} className="flex-1 bg-transparent font-mono font-bold text-[#0F172A] outline-none text-xs" />
                            </div>
                          </div>
                          <div>
                            <span className="block text-[10px] font-bold text-slate-500 mb-1">Tu especialidad / Biografía corta</span>
                            <input placeholder="Ej: Especialista en fincas, lotes y arriendos en Casanare · Trato directo" value={bioEdit} onChange={(e) => setBioEdit(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-xs" />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <span className="block text-[10px] font-bold text-slate-500 mb-1">Fondo de página</span>
                              <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
                                {["claro", "oscuro"].map((tm) => (
                                  <button type="button" key={tm} onClick={() => setTemaEdit(tm)} className={"py-1.5 rounded-lg font-bold capitalize " + (temaEdit === tm ? "bg-[#0F172A] text-white" : "text-slate-500")}>{tm}</button>
                                ))}
                              </div>
                            </div>
                            <div>
                              <span className="block text-[10px] font-bold text-slate-500 mb-1">Logo de tu marca</span>
                              <label className="block border border-dashed rounded-xl p-2 text-center cursor-pointer font-bold text-slate-600 truncate">
                                📸 {logoFile ? logoFile.name : "Subir Logo (Ajusta colores)"}
                                <input type="file" accept="image/*" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} className="hidden" />
                              </label>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                            <button
                              type="button"
                              disabled={guardandoMarca}
                              onClick={async () => {
                                setGuardandoMarca(true);
                                let logoUrl = perfil?.logo_url || null;
                                let colorHex = perfil?.color_acento || "#059669";
                                if (logoFile) {
                                  colorHex = await extraerColorLogo(logoFile);
                                  const p = `${session.user.id}/logo_${Date.now()}.png`;
                                  const { error } = await supabase.storage.from("fotos-inmuebles").upload(p, logoFile);
                                  if (!error) logoUrl = supabase.storage.from("fotos-inmuebles").getPublicUrl(p).data.publicUrl;
                                }
                                await supabase.from("perfiles").update({ slug: slugEdit, tema: temaEdit, bio: bioEdit, color_acento: colorHex, logo_url: logoUrl }).eq("id", session.user.id);
                                setGuardandoMarca(false); cargarPerfil(session.user);
                                alert("¡Página web guardada con éxito!");
                              }}
                              className="bg-[#0F172A] text-white font-extrabold py-2.5 rounded-xl"
                            >
                              {guardandoMarca ? "Guardando..." : "Guardar Diseño"}
                            </button>
                            <button type="button" onClick={() => { navigator.clipboard.writeText(window.location.origin + "/" + slugEdit); setCopiadoCat(true); setTimeout(() => setCopiadoCat(false), 2500); }} className="bg-[#059669] text-white font-extrabold py-2.5 rounded-xl">
                              {copiadoCat ? "✅ ¡Copiado!" : "🔗 Copiar Link"}
                            </button>
                            <button type="button" onClick={descargarTarjetaQR} className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold py-2.5 rounded-xl">
                              🪪 Tarjeta con QR
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {subCuenta === "favoritos" && (
                    <div className="bg-white rounded-2xl border p-5 space-y-3 shadow-sm">
                      <h3 className="font-extrabold text-sm">❤️ Mis Favoritos ({favoritos.length})</h3>
                      {inmuebles.filter((i) => favoritos.includes(i.id)).map((fav) => (
                        <div key={fav.id} className="border rounded-xl p-3 flex items-center justify-between gap-2 text-xs">
                          <div onClick={() => { setDetalle(fav); setTab("explorar"); }} className="cursor-pointer flex-1 truncate">
                            <p className="font-bold truncate">{fav.titulo}</p>
                            <p className="text-[11px] font-bold text-[#059669]">{fmt(fav.precio)} · {fav.municipio}</p>
                          </div>
                          <button type="button" onClick={() => toggleFav(fav.id)} className="text-[11px] font-bold text-red-500 bg-red-50 px-2.5 py-1 rounded-lg shrink-0">Quitar ❤️</button>
                        </div>
                      ))}
                    </div>
                  )}
                  {subCuenta === "admin" && esAdmin && (
                    <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-4 shadow-sm">
                      <span className="block text-[10px] font-extrabold uppercase text-amber-400">👑 Panel Administrador (Solo visible para ti)</span>
                      <div className="space-y-2 max-h-56 overflow-y-auto">
                        {usuariosAdmin.map((u) => (
                          <div key={u.id} className="bg-slate-800 rounded-xl p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                            <div>
                              <p className="font-bold">{u.nombre || "Sin nombre"}</p>
                              <p className="text-[11px] text-slate-400">{u.whatsapp || "Sin WA"}</p>
                            </div>
                            <div className="flex gap-1.5">
                              <button onClick={async () => { await supabase.from("perfiles").update({ wa_verificado: !u.wa_verificado }).eq("id", u.id); cargarPerfil(session.user); cargar(); }} className={"px-2.5 py-1 rounded-lg font-bold text-[11px] " + (u.wa_verificado ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-300")}>{u.wa_verificado ? "✅ WA Activo" : "Activar WA"}</button>
                              <button onClick={async () => { await supabase.from("perfiles").update({ insignia_oro: !u.insignia_oro }).eq("id", u.id); cargarPerfil(session.user); cargar(); }} className={"px-2.5 py-1 rounded-lg font-bold text-[11px] " + (u.insignia_oro ? "bg-amber-500 text-slate-950" : "bg-slate-700 text-slate-300")}>{u.insignia_oro ? "🏅 Oro Activo" : "Activar Oro"}</button>
                            </div>
                          </div>
                        ))}
                      </div>
                      {adminVencidos30.length > 0 && (
                        <div className="border-t border-slate-700 pt-3 space-y-2">
                          <span className="block text-[10px] font-extrabold uppercase text-amber-300">⏰ Publicaciones con +30 días ({adminVencidos30.length})</span>
                          {adminVencidos30.map((v) => (
                            <div key={v.id} className="bg-slate-800 rounded-xl p-2.5 flex items-center justify-between gap-2 text-xs">
                              <div className="truncate">
                                <p className="font-bold truncate">{v.titulo}</p>
                                <p className="text-[10px] text-slate-400">Hace {diasDesde(v.creado_en)} días · {v.whatsapp_contacto}</p>
                              </div>
                              <div className="flex gap-1 shrink-0">
                                <a href={waHrefBuild(v.whatsapp_contacto, `Hola, tu anuncio "${v.titulo}" cumple 30 días. ¿Sigue disponible o ya hiciste negocio?`)} target="_blank" rel="noreferrer" className="bg-emerald-600 text-white font-bold px-2.5 py-1 rounded-lg text-[11px]">📲 WA</a>
                                <button onClick={async () => { await supabase.from("inmuebles").update({ estado: "pausado" }).eq("id", v.id); cargar(); }} className="bg-red-600 text-white font-bold px-2.5 py-1 rounded-lg text-[11px]">Pausar</button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      {alertasAdmin.length > 0 && (
                        <div className="border-t border-slate-700 pt-3 space-y-2">
                          <span className="block text-[10px] font-extrabold uppercase text-sky-300">🔔 Buscadores esperando inmueble ({alertasAdmin.length})</span>
                          {alertasAdmin.map((a) => (
                            <div key={a.id} className="bg-slate-800 rounded-xl p-2.5 flex items-center justify-between gap-2 text-xs">
                              <div>
                                <p className="font-bold">{a.operacion} en {a.municipio}</p>
                                <p className="text-[10px] text-slate-400">WA: {a.contacto}</p>
                              </div>
                              <a href={waHrefBuild(a.contacto, `Hola, vimos tu solicitud buscando ${a.operacion.toLowerCase()} en ${a.municipio}. ¡Ya tenemos opciones disponibles!`)} target="_blank" rel="noreferrer" className="bg-sky-600 text-white font-bold px-2.5 py-1 rounded-lg text-[11px] shrink-0">📲 Avisar</a>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
                 )}
     </main>
   )}



      {editItem && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await supabase.from("inmuebles").update({
                titulo: editItem.titulo,
                precio: Number(editItem.precio),
                barrio: editItem.barrio,
                whatsapp_contacto: String(editItem.whatsapp_contacto || "").replace(/\D/g, ""),
                descripcion: editItem.descripcion
              }).eq("id", editItem.id);
              setEditItem(null);
              cargar();
            }}
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-3 text-xs shadow-xl"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-sm">✏️ Editar Publicación</h3>
              <button type="button" onClick={() => setEditItem(null)}><X className="w-4 h-4" /></button>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Título del anuncio</span>
              <input required value={editItem.titulo} onChange={(e) => setEditItem({ ...editItem, titulo: e.target.value })} className="w-full border rounded-xl p-2.5 font-bold" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Precio (COP)</span>
                <input type="number" required value={editItem.precio} onChange={(e) => setEditItem({ ...editItem, precio: e.target.value })} className="w-full border rounded-xl p-2.5 font-bold" />
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">WhatsApp contacto</span>
                <input type="tel" required value={editItem.whatsapp_contacto} onChange={(e) => setEditItem({ ...editItem, whatsapp_contacto: e.target.value })} className="w-full border rounded-xl p-2.5" />
              </div>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Barrio / Vereda</span>
              <input required value={editItem.barrio} onChange={(e) => setEditItem({ ...editItem, barrio: e.target.value })} className="w-full border rounded-xl p-2.5" />
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Descripción</span>
              <textarea rows={3} value={editItem.descripcion} onChange={(e) => setEditItem({ ...editItem, descripcion: e.target.value })} className="w-full border rounded-xl p-2.5" />
            </div>
            <button type="submit" className="w-full bg-[#059669] text-white font-extrabold py-3 rounded-xl">Guardar Cambios</button>
          </form>
        </div>
      )}

      <footer className="max-w-6xl mx-auto px-4 pt-8 pb-4 text-center text-[10px] text-slate-400">
        Plataforma tecnológica de contacto directo entre particulares · Tratamiento de datos personales conforme a la Ley 1581 de 2012 (Colombia).
      </footer>

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t grid grid-cols-4 h-16">
        <button onClick={() => setTab("explorar")} className={"flex flex-col items-center justify-center text-[10px] font-bold " + (tab === "explorar" ? "text-[#059669]" : "text-slate-500")}><MapPin className="w-5 h-5" />Explorar</button>
        <button onClick={() => setTab("publicar")} className={"flex flex-col items-center justify-center text-[10px] font-bold " + (tab === "publicar" ? "text-[#059669]" : "text-slate-500")}><PlusCircle className="w-5 h-5" />Publicar</button>
        <button onClick={() => setTab("contratos")} className={"flex flex-col items-center justify-center text-[10px] font-bold " + (tab === "contratos" ? "text-[#059669]" : "text-slate-500")}><FileText className="w-5 h-5" />Contratos</button>
        <button onClick={() => setTab("cuenta")} className={"flex flex-col items-center justify-center text-[10px] font-bold " + (tab === "cuenta" ? "text-[#059669]" : "text-slate-500")}><User className="w-5 h-5" />Cuenta</button>
      </nav>

    </div>
  );
}
