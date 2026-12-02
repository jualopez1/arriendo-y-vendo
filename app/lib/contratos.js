import React, { useRef, useState } from "react";


const fmtCC = (cc) => String(cc || "").replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const fmtPesos = (n) => "$" + Number(n || 0).toLocaleString("es-CO") + " COP";

export function DocumentoLegal({ item, dir, dueno, duenoCC, cliente, clienteCC, fecha, matricula, fechaEscritura }) {
  if (!item) return null;
  const esArriendo = item.operacion === "Arriendo";
  const nomD = (dueno || "[NOMBRE DEL PROPIETARIO]").toUpperCase();
  const nomC = (cliente || (esArriendo ? "[NOMBRE DEL ARRENDATARIO]" : "[NOMBRE DEL COMPRADOR]")).toUpperCase();
  const ccD = fmtCC(duenoCC) || "[CÉDULA]";
  const ccC = fmtCC(clienteCC) || "[CÉDULA]";
  const dirExacta = dir || `${item.barrio}, ${item.municipio} (Casanare)`;

  const detalleInmueble = item.tipo_inmueble === "Lote"
    ? `un lote de terreno ubicado en ${dirExacta}, sector ${item.barrio}, municipio de ${item.municipio} (Casanare), con servicios: ${String(item.servicios || "instalados").toLowerCase()} y documentación: ${item.termino_contrato || "escritura al día"}.`
    : item.tipo_inmueble === "Finca"
    ? `un predio rural (finca) ubicado en ${dirExacta}, vereda/sector ${item.barrio}, municipio de ${item.municipio} (Casanare), con una extensión aproximada de ${item.hectareas || 0} hectáreas${item.habitaciones > 0 ? `, el cual cuenta con vivienda de ${item.habitaciones} habitaciones y ${item.banos} baños` : ""}, cocina (${item.cocina ? "Sí" : "No"}) y servicios: ${String(item.servicios || "instalados").toLowerCase()}.`
    : `un inmueble urbano tipo ${item.tipo_inmueble.toLowerCase()} ubicado en ${dirExacta}, barrio/sector ${item.barrio}, municipio de ${item.municipio} (Casanare), que consta de ${item.habitaciones} habitación(es), ${item.banos} baño(s)${item.piso ? `, ubicado en el piso ${item.piso}` : ""}, patio (${item.patio ? "Sí" : "No"}), cocina (${item.cocina ? "Sí" : "No"}), sala (${item.sala ? "Sí" : "No"}), comedor (${item.comedor ? "Sí" : "No"}), parqueadero (${item.parqueadero || "No"}) y servicios: ${String(item.servicios || "instalados").toLowerCase()}.`;

  if (esArriendo) {
    return (
      <div id="area-impresion" className="bg-white text-slate-900 p-6 sm:p-10 rounded-xl border border-slate-300 text-[12px] leading-relaxed space-y-3 font-serif">
        <div className="text-center border-b border-slate-400 pb-3 space-y-1">
          <h2 className="text-base font-bold uppercase tracking-wide">CONTRATO DE ARRENDAMIENTO DE INMUEBLE</h2>
          <p className="text-[11px] font-semibold">LEY 820 DE 2003 Y CÓDIGO CIVIL COLOMBIANO · REPÚBLICA DE COLOMBIA</p>
        </div>
        <p>Entre los suscritos a saber: <strong>{nomD}</strong>, mayor de edad, identificado(a) con Cédula de Ciudadanía No. <strong>{ccD}</strong>, quien en adelante se denominará <strong>EL ARRENDADOR</strong>, y <strong>{nomC}</strong>, mayor de edad, identificado(a) con Cédula de Ciudadanía No. <strong>{ccC}</strong>, quien en adelante se denominará <strong>EL ARRENDATARIO</strong>, hemos celebrado el presente Contrato de Arrendamiento regido por las siguientes cláusulas:</p>
        <p><strong>PRIMERA - OBJETO:</strong> EL ARRENDADOR entrega a título de arrendamiento a EL ARRENDATARIO, y este recibe al mismo título, {detalleInmueble}</p>
        <p><strong>SEGUNDA - DESTINACIÓN:</strong> EL ARRENDATARIO destinará el inmueble exclusivamente para vivienda familiar o alojamiento lícito, quedándole prohibido darle uso comercial no autorizado, subarrendar total o parcialmente o ceder este contrato sin autorización escrita de EL ARRENDADOR.</p>
        <p><strong>TERCERA - TÉRMINO Y PRÓRROGAS:</strong> El término de duración del presente contrato es de <strong>{item.termino_contrato || "12 meses"}</strong>, contados a partir del <strong>{fecha || "[FECHA DE INICIO]"}</strong>. Vencido el plazo inicial, se prorrogará automáticamente por períodos iguales si ninguna de las partes manifiesta por escrito su intención de darlo por terminado con antelación no inferior a tres (3) meses (Art. 6 Ley 820 de 2003).</p>
        <p><strong>CUARTA - CANON Y FORMA DE PAGO:</strong> El canon mensual de arrendamiento se fija en la suma de <strong>{fmtPesos(item.precio)}</strong>, pagaderos de manera anticipada dentro de los primeros cinco (5) días calendario de cada mes. Cada doce (12) meses de ejecución, el canon se reajustará en un porcentaje igual al cien por ciento (100%) del incremento del Índice de Precios al Consumidor (IPC) certificado por el DANE para el año inmediatamente anterior.</p>
        <p><strong>QUINTA - SERVICIOS PÚBLICOS:</strong> Respecto a los servicios públicos domiciliarios del inmueble, las partes acuerdan la modalidad: <strong>{item.servicios || "No incluidos"}</strong>. En caso de no estar incluidos en el canon, su pago oportuno y reconexiones correrán por cuenta exclusiva de EL ARRENDATARIO, prestando este contrato mérito ejecutivo para su cobro.</p>
        <p><strong>SEXTA - ESTADO DEL INMUEBLE Y REPARACIONES:</strong> EL ARRENDATARIO declara haber recibido el inmueble en buen estado de conservación y funcionamiento, obligándose a restituirlo en las mismas condiciones, salvo el deterioro natural por el uso legítimo. Las reparaciones locativas serán de cargo de EL ARRENDATARIO y no podrá realizar mejoras estructurales sin permiso escrito de EL ARRENDADOR.</p>
        <p><strong>SÉPTIMA - CLÁUSULA PENAL:</strong> El incumplimiento de cualquiera de las obligaciones contenidas en este contrato constituirá en mora al incumplido y lo obligará a pagar a la parte cumplida, a título de pena, una suma equivalente a <strong>dos (2) cánones mensuales de arrendamiento</strong> vigentes, sin perjuicio de la restitución inmediata del inmueble y del cobro de los saldos adeudados (Art. 1592 C.C.).</p>
        <p><strong>OCTAVA - MÉRITO EJECUTIVO:</strong> El presente documento presta mérito ejecutivo para exigir el pago de cánones, servicios públicos, cláusula penal y perjuicios, sin necesidad de requerimiento judicial o privado previo, al cual renuncian expresamente las partes (Art. 422 C.G.P.).</p>
        <p><strong>NOVENA - TRATO DIRECTO Y DOMICILIO:</strong> Las partes declaran que celebran este acuerdo de manera directa y libre en el municipio de <strong>{item.municipio}, Casanare</strong>, eximiendo de toda responsabilidad contractual a la plataforma tecnológica ArriendoYVendo.com. Para constancia se firma en dos ejemplares del mismo tenor:</p>
        <div className="grid grid-cols-2 gap-8 pt-10 text-center text-[11px]">
          <div className="border-t border-slate-500 pt-2">
            <strong>{nomD}</strong><br />C.C. {ccD}<br />EL ARRENDADOR · Huella
          </div>
          <div className="border-t border-slate-500 pt-2">
            <strong>{nomC}</strong><br />C.C. {ccC}<br />EL ARRENDATARIO · Huella
          </div>
        </div>
      </div>
    );
  }
  return (
    <div id="area-impresion" className="bg-white text-slate-900 p-6 sm:p-10 rounded-xl border border-slate-300 text-[12px] leading-relaxed space-y-3 font-serif">
      <div className="text-center border-b border-slate-400 pb-3 space-y-1">
        <h2 className="text-base font-bold uppercase tracking-wide">CONTRATO DE PROMESA DE COMPRAVENTA DE INMUEBLE</h2>
        <p className="text-[11px] font-semibold">ARTÍCULO 1611 CÓDIGO CIVIL Y LEY 1579 DE 2012 · REPÚBLICA DE COLOMBIA</p>
      </div>
      <p>Entre los suscritos a saber: <strong>{nomD}</strong>, mayor de edad, identificado(a) con Cédula de Ciudadanía No. <strong>{ccD}</strong>, quien en adelante se denominará <strong>EL PROMETIENTE VENDEDOR</strong>, y <strong>{nomC}</strong>, mayor de edad, identificado(a) con Cédula de Ciudadanía No. <strong>{ccC}</strong>, quien en adelante se denominará <strong>EL PROMETIENTE COMPRADOR</strong>, hemos celebrado el presente Contrato de Promesa de Compraventa regido por las siguientes cláusulas:</p>
      <p><strong>PRIMERA - OBJETO:</strong> EL PROMETIENTE VENDEDOR se obliga a transferir a título de venta real y efectiva a favor de EL PROMETIENTE COMPRADOR, y este se obliga a adquirir a igual título, el derecho de dominio y posesión plena sobre {detalleInmueble} {matricula ? `Identificado con Folio de Matrícula Inmobiliaria No. ${matricula}.` : ""}</p>
      <p><strong>SEGUNDA - TRADICIÓN Y SANEAMIENTO:</strong> EL PROMETIENTE VENDEDOR garantiza que el inmueble prometido en venta es de su exclusiva propiedad, lo posee de manera quieta, pública y pacífica, y se obliga a entregarlo libre de hipotecas, embargos, censos, anticresis, demandas civiles, condiciones resolutorias y a paz y salvo por concepto de impuesto predial, valorización y servicios públicos a la fecha de entrega.</p>
      <p><strong>TERCERA - PRECIO Y FORMA DE PAGO:</strong> El precio total de la compraventa se acuerda en la suma de <strong>{fmtPesos(item.precio)}</strong>, que EL PROMETIENTE COMPRADOR pagará a EL PROMETIENTE VENDEDOR en la forma y fechas pactadas de común acuerdo entre las partes al momento de suscribir la escritura pública.</p>
      <p><strong>CUARTA - ENTREGA MATERIAL:</strong> La entrega real y material del inmueble se efectuará el día <strong>{fecha || "[FECHA DE ENTREGA]"}</strong>, dejando constancia escrita de su inventario y estado físico.</p>
      <p><strong>QUINTA - OTORGAMIENTO DE ESCRITURA PÚBLICA:</strong> La escritura pública que perfeccione este contrato será otorgada el día <strong>{fechaEscritura || fecha || "[FECHA ESCRITURA]"}</strong> en la Notaría Única del Círculo de <strong>{item.municipio}, Casanare</strong> (o la acordada por las partes).</p>
      <p><strong>SEXTA - GASTOS NOTARIALES Y DE REGISTRO:</strong> Los gastos notariales que ocasione el otorgamiento de la escritura pública serán asumidos por partes iguales entre comprador y vendedor; la retención en la fuente será de cargo exclusivo de EL PROMETIENTE VENDEDOR, y los derechos de beneficencia y registro en la Oficina de Instrumentos Públicos correrán por cuenta de EL PROMETIENTE COMPRADOR.</p>
      <p><strong>SÉPTIMA - ARRAS Y CLÁUSULA PENAL:</strong> En caso de incumplimiento injustificado de cualquiera de las partes, la parte incumplida pagará a la cumplida a título de pena pecuniaria una suma equivalente al <strong>diez por ciento (10%)</strong> del valor total del negocio, prestando este documento mérito ejecutivo (Art. 1592 C.C. y Art. 422 C.G.P.).</p>
      <p><strong>OCTAVA - MÉRITO EJECUTIVO:</strong> La presente promesa de compraventa presta mérito ejecutivo para exigir el cumplimiento de las obligaciones dinerarias o la suscripción de la escritura pública respectiva.</p>
      <p><strong>NOVENA - TRATO DIRECTO:</strong> Celebrado de manera libre y directa en <strong>{item.municipio}, Casanare</strong>, dejando constancia de que ArriendoYVendo.com actúa únicamente como medio tecnológico de contacto sin intermediación inmobiliaria. Se firma para constancia:</p>
      <div className="grid grid-cols-2 gap-8 pt-10 text-center text-[11px]">
        <div className="border-t border-slate-500 pt-2">
          <strong>{nomD}</strong><br />C.C. {ccD}<br />EL PROMETIENTE VENDEDOR · Huella
        </div>
        <div className="border-t border-slate-500 pt-2">
          <strong>{nomC}</strong><br />C.C. {ccC}<br />EL PROMETIENTE COMPRADOR · Huella
        </div>
      </div>
    </div>
  );
}

 export function ReciboContable({ numRecibo, mes, valor, medio, pagador, pagadorCC, receptor, receptorCC, inmuebleTxt, fechaPago, waDestino, setWaDestino }) {
  const canvasRef = useRef(null);
  const [dibujando, setDibujando] = useState(false);
  const fechaHoy = fechaPago || new Date().toLocaleDateString("es-CO");

  const getPos = (e) => {
    const c = canvasRef.current;
    const r = c.getBoundingClientRect();
    const p = e.touches ? e.touches[0] : e;
    return { x: (p.clientX - r.left) * (c.width / r.width), y: (p.clientY - r.top) * (c.height / r.height) };
  };
  const iniciar = (e) => {
    setDibujando(true);
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = getPos(e);
    ctx.beginPath(); ctx.moveTo(x, y);
  };
  const mover = (e) => {
    if (!dibujando) return;
    if (e.cancelable) e.preventDefault();
    const ctx = canvasRef.current.getContext("2d");
    ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.strokeStyle = "#0F172A";
    const { x, y } = getPos(e);
    ctx.lineTo(x, y); ctx.stroke();
  };
  const limpiarFirma = () => {
    const c = canvasRef.current;
    c.getContext("2d").clearRect(0, 0, c.width, c.height);
  };

  const enviarComprobanteLimpio = () => {
    const out = document.createElement("canvas");
    out.width = 960; out.height = 600;
    const ctx = out.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 960, 600);
    ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 3; ctx.strokeRect(20, 20, 920, 560);

    ctx.fillStyle = "#0F172A"; ctx.font = "bold 24px sans-serif";
    ctx.fillText("COMPROBANTE DE PAGO DE ARRIENDO", 52, 72);
    ctx.fillStyle = "#64748b"; ctx.font = "16px sans-serif";
    ctx.fillText("Soporte Contable · ArriendoYVendo.com", 52, 98);

    ctx.fillStyle = "#047857"; ctx.font = "bold 20px sans-serif"; ctx.textAlign = "right";
    ctx.fillText(`RECIBO N° ${numRecibo}`, 908, 72);
    ctx.fillStyle = "#64748b"; ctx.font = "16px sans-serif";
    ctx.fillText(`Fecha: ${fechaHoy}`, 908, 98);
    ctx.textAlign = "left";

    ctx.fillStyle = "#f8fafc"; ctx.fillRect(52, 125, 856, 74);
    ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 2; ctx.strokeRect(52, 125, 856, 74);
    ctx.fillStyle = "#475569"; ctx.font = "bold 18px sans-serif";
    ctx.fillText("VALOR RECIBIDO:", 76, 169);
    ctx.fillStyle = "#047857"; ctx.font = "bold 30px sans-serif"; ctx.textAlign = "right";
    ctx.fillText(fmtPesos(valor), 884, 172);
    ctx.textAlign = "left";

    ctx.fillStyle = "#0F172A"; ctx.font = "18px sans-serif";
    ctx.fillText(`Recibí de (Arrendatario): ${(pagador || "[NOMBRE]").toUpperCase()} · C.C. ${fmtCC(pagadorCC) || "[CÉDULA]"}`, 52, 245);
    ctx.fillText(`A favor de (Arrendador): ${(receptor || "[NOMBRE]").toUpperCase()} · C.C. ${fmtCC(receptorCC) || "[CÉDULA]"}`, 52, 285);
    ctx.fillText(`Concepto: Canon de arrendamiento mes de ${mes || "[MES]"} · ${inmuebleTxt || "[INMUEBLE]"}`, 52, 325);
    ctx.fillText(`Medio de pago: ${medio}`, 52, 365);

    if (canvasRef.current) ctx.drawImage(canvasRef.current, 110, 395, 290, 95);

    ctx.strokeStyle = "#64748b"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(85, 495); ctx.lineTo(425, 495); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(535, 495); ctx.lineTo(875, 495); ctx.stroke();

    ctx.textAlign = "center"; ctx.fillStyle = "#0F172A"; ctx.font = "bold 17px sans-serif";
    ctx.fillText((receptor || "FIRMA QUIEN RECIBE").toUpperCase(), 255, 522);
    ctx.fillText((pagador || "FIRMA QUIEN PAGA").toUpperCase(), 705, 522);
    ctx.fillStyle = "#475569"; ctx.font = "15px sans-serif";
    ctx.fillText(`C.C. ${fmtCC(receptorCC)}`, 255, 545);
    ctx.fillText(`C.C. ${fmtCC(pagadorCC)}`, 705, 545);

    out.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], `Recibo_${numRecibo}.png`, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file] }).catch(() => {});
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `Recibo_${numRecibo}.png`;
        a.click();
        const clean = String(waDestino || "").replace(/\D/g, "").replace(/^57/, "");
        if (clean) {
          const host = ["api", "whatsapp", "com"].join(".");
          window.open(`https://${host}/send?phone=57${clean}`, "_blank");
        }
      }
    }, "image/png");
  };

  return (
    <div className="space-y-3">
      <div id="area-impresion" className="bg-white text-slate-900 p-6 sm:p-8 rounded-xl border-2 border-slate-300 text-[12px] leading-relaxed space-y-3 font-sans">
        <div className="flex justify-between items-start border-b border-slate-300 pb-3">
          <div>
            <h2 className="text-base font-black uppercase">COMPROBANTE DE PAGO DE ARRIENDO</h2>
            <p className="text-[11px] text-slate-500">Soporte Contable · ArriendoYVendo.com</p>
          </div>
          <div className="text-right">
            <span className="block text-xs font-black text-emerald-700">RECIBO N° {numRecibo}</span>
            <span className="text-[11px] text-slate-500">Fecha: {fechaHoy}</span>
          </div>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex justify-between items-center">
          <span className="font-bold text-slate-600">VALOR RECIBIDO:</span>
          <span className="text-lg font-black text-emerald-700">{fmtPesos(valor)}</span>
        </div>
        <p><strong>Recibí de (Arrendatario):</strong> {(pagador || "[NOMBRE ARRENDATARIO]").toUpperCase()} · C.C. {fmtCC(pagadorCC) || "[CÉDULA]"}</p>
        <p><strong>A favor de (Arrendador):</strong> {(receptor || "[NOMBRE ARRENDADOR]").toUpperCase()} · C.C. {fmtCC(receptorCC) || "[CÉDULA]"}</p>
        <p><strong>Por concepto de:</strong> Canon de arrendamiento correspondiente al mes de <strong>{mes || "[MES PAGADO]"}</strong> sobre el inmueble ubicado en <strong>{inmuebleTxt || "[DIRECCIÓN / INMUEBLE]"}</strong>.</p>
        <p><strong>Medio de pago:</strong> {medio}</p>
        <div className="grid grid-cols-2 gap-8 pt-3 text-center text-[11px]">
          <div>
            <div className="relative">
              <canvas
                ref={canvasRef}
                width={260}
                height={75}
                onMouseDown={iniciar}
                onMouseMove={mover}
                onMouseUp={() => setDibujando(false)}
                onMouseLeave={() => setDibujando(false)}
                onTouchStart={iniciar}
                onTouchMove={mover}
                onTouchEnd={() => setDibujando(false)}
                className="w-full h-16 border border-dashed border-slate-300 rounded-lg bg-slate-50/40 touch-none cursor-crosshair"
              />
              <button type="button" onClick={limpiarFirma} className="mt-1 text-[10px] text-slate-400 hover:text-red-500 underline">Borrar firma</button>
            </div>
            <div className="border-t border-slate-400 pt-1 mt-1"><strong>{(receptor || "FIRMA QUIEN RECIBE").toUpperCase()}</strong><br />C.C. {fmtCC(receptorCC)}</div>
          </div>
          <div className="flex flex-col justify-end">
            <div className="border-t border-slate-400 pt-1"><strong>{(pagador || "FIRMA QUIEN PAGA").toUpperCase()}</strong><br />C.C. {fmtCC(pagadorCC)}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
        <button type="button" onClick={() => window.print()} className="sm:col-span-4 bg-[#0F172A] text-white font-extrabold py-3 rounded-xl">🖨️ Guardar PDF</button>
        <input type="tel" placeholder="WhatsApp destino (Ej: 320...)" value={waDestino} onChange={(e) => setWaDestino(e.target.value)} className="sm:col-span-4 border rounded-xl px-3 py-2.5" />
        <button type="button" onClick={enviarComprobanteLimpio} className="sm:col-span-4 bg-[#059669] text-white font-extrabold py-3 rounded-xl">📲 Enviar Comprobante</button>
      </div>
    </div>
  );
}

