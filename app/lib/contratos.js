import React, { useRef, useState } from "react";


const fmtCC = (cc) => String(cc || "").replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const fmtPesos = (n) => "$" + Number(n || 0).toLocaleString("es-CO") + " COP";

 export function DocumentoLegal({ item, dir, matricula, medioPago, dueno, duenoCC, duenoCivil, duenoDir, duenoEmail, cliente, clienteCC, clienteCivil, clienteDir, clienteEmail, codeudor, codeudorCC, fecha, fechaEscritura, horaEsc, notariaEsc, oficinaReg, catastral, areaVenta, linderos, escAntNum, escAntFecha, escAntNotaria, abonoInicial, medioSaldo, penalPct }) {

  const sigRef = useRef(null);
  const [dib, setDib] = useState(false);
  if (!item) return null;
  const esArriendo = item.operacion === "Arriendo";
  const nomD = (dueno || "[NOMBRE DEL ARRENDADOR]").toUpperCase();
  const nomC = (cliente || (esArriendo ? "[NOMBRE DEL ARRENDATARIO]" : "[NOMBRE DEL COMPRADOR]")).toUpperCase();
  const ccD = fmtCC(duenoCC) || "[CÉDULA]";
  const ccC = fmtCC(clienteCC) || "[CÉDULA]";
  const tieneCod = Boolean(codeudor && codeudor.trim());
  const nomCod = tieneCod ? codeudor.trim().toUpperCase() : "";
  const ccCod = fmtCC(codeudorCC) || "[CÉDULA]";
  const dirExacta = dir || `${item.barrio}, ${item.municipio} (Casanare)`;
  const matTxt = matricula ? ` identificado con Folio de Matrícula Inmobiliaria No. ${matricula},` : "";

  const fObj = fecha ? new Date(fecha + "T12:00:00") : new Date();
  const diaNum = fObj.getDate();
  const mesNom = fObj.toLocaleDateString("es-CO", { month: "long" });
  const anioNum = fObj.getFullYear();

  const detalleInmueble = item.tipo_inmueble === "Lote"
    ? `Lote de terreno en ${dirExacta}, sector ${item.barrio}, ${item.municipio} (Casanare),${matTxt} con servicios (${String(item.servicios || "instalados").toLowerCase()}) y documentación (${item.termino_contrato || "escritura al día"})`
    : item.tipo_inmueble === "Finca"
    ? `Predio rural (finca) en ${dirExacta}, vereda ${item.barrio}, ${item.municipio} (Casanare),${matTxt} con extensión aproximada de ${item.hectareas || 0} hectáreas${item.habitaciones > 0 ? `, vivienda de ${item.habitaciones} habitaciones y ${item.banos} baños` : ""} y cocina (${item.cocina ? "Sí" : "No"})`
    : `${item.tipo_inmueble} ubicado en ${dirExacta}, barrio ${item.barrio}, ${item.municipio} (Casanare),${matTxt} que consta de ${item.habitaciones} habitación(es), ${item.banos} baño(s)${item.piso ? ` (piso ${item.piso})` : ""}, patio (${item.patio ? "Sí" : "No"}), cocina (${item.cocina ? "Sí" : "No"}), sala (${item.sala ? "Sí" : "No"}), comedor (${item.comedor ? "Sí" : "No"}) y parqueadero (${item.parqueadero || "No"})`;

  const pos = (e) => {
    const c = sigRef.current, r = c.getBoundingClientRect(), p = e.touches ? e.touches[0] : e;
    return { x: (p.clientX - r.left) * (c.width / r.width), y: (p.clientY - r.top) * (c.height / r.height) };
  };
  const iniF = (e) => { setDib(true); const ctx = sigRef.current.getContext("2d"); const { x, y } = pos(e); ctx.beginPath(); ctx.moveTo(x, y); };
  const movF = (e) => {
    if (!dib) return; if (e.cancelable) e.preventDefault();
    const ctx = sigRef.current.getContext("2d"); ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.strokeStyle = "#0F172A";
    const { x, y } = pos(e); ctx.lineTo(x, y); ctx.stroke();
  };

  const descargarContratoPDF = () => {
    const el = document.getElementById("area-contrato-limpio");
    const firmaData = sigRef.current ? sigRef.current.toDataURL("image/png") : "";
    if (!el) return;
    const clon = el.cloneNode(true);
    clon.querySelectorAll(".no-pdf").forEach((n) => n.remove());
    const slot = clon.querySelector(".firma-digital-slot");
    if (slot && firmaData) slot.innerHTML = `<img src="${firmaData}" style="height:62px;display:block;" />`;
    const w = window.open("", "_blank", "width=850,height=900");
    if (!w) return alert("Permite las ventanas emergentes en tu navegador para descargar el PDF.");
    w.document.write(`<!DOCTYPE html><html><head><title>Contrato_${item.operacion}</title>
      <style>
        @page { size: letter; margin: 18mm; }
        body { margin: 0; font-family: "Times New Roman", Georgia, serif; color: #0f172a; background: #fff; font-size: 11.5pt; line-height: 1.5; }
        h2 { font-size: 13.5pt; text-align: center; text-transform: uppercase; margin: 0 0 4px; }
        .sub { font-size: 10pt; text-align: center; font-weight: bold; border-bottom: 1px solid #64748b; padding-bottom: 8px; margin-bottom: 14px; }
        p { margin: 0 0 9px; text-align: justify; }
                 .firma-v { margin-top: 75px; max-width: 340px; font-size: 11pt; }
        .linea { border-top: 1px solid #334155; padding-top: 5px; }
        .pie { margin-top: 28px; text-align: right; font-family: Arial, sans-serif; font-size: 8pt; color: #94a3b8; }
      </style></head><body>${clon.innerHTML}
      <script>window.onload = function(){ window.print(); window.onafterprint = function(){ window.close(); }; };</script>
    </body></html>`);
    w.document.close();
  };

  const clausulaServicios = item.servicios === "Incluidos en precio"
    ? "Las partes acuerdan que los servicios públicos básicos domiciliarios (agua, energía y gas) se encuentran incluidos dentro del canon mensual de arrendamiento; cualquier servicio adicional contratado por EL ARRENDATARIO (como internet, televisión o telefonía) correrá por su cuenta exclusiva."
    : item.servicios === "Agua y Luz incluidos"
    ? "Las partes acuerdan que los servicios de agua y energía eléctrica se encuentran incluidos en el canon mensual; los demás servicios (gas domiciliario, internet o adicionales) correrán por cuenta exclusiva de EL ARRENDATARIO, quien deberá pagarlos puntualmente."
    : "Todos los servicios públicos domiciliarios correrán por cuenta exclusiva de EL ARRENDATARIO, quien deberá pagarlos puntualmente y entregar los recibos cancelados cuando EL ARRENDADOR los solicite. EL ARRENDADOR queda facultado para denunciar este contrato ante las empresas prestadoras para eximirse de responsabilidad solidaria (Art. 15, Ley 820 de 2003).";

  return (
    <div className="space-y-3">
      <div id="area-contrato-limpio" className="bg-white text-slate-900 p-6 sm:p-10 rounded-xl border border-slate-300 text-[12px] leading-relaxed space-y-3 font-serif">
        {esArriendo ? (
          <>
            <div className="sub text-center border-b border-slate-400 pb-3 space-y-1">
              <h2 className="text-base font-bold uppercase tracking-wide">CONTRATO DE ARRENDAMIENTO DE VIVIENDA URBANA</h2>
              <p className="text-[11px] font-semibold">Ley 820 de 2003 · República de Colombia</p>
            </div>
            <p>Entre <strong>{nomD}</strong>, mayor de edad, identificado(a) con C.C. No. <strong>{ccD}</strong>, quien se denominará <strong>EL ARRENDADOR</strong>, y <strong>{nomC}</strong>, mayor de edad, identificado(a) con C.C. No. <strong>{ccC}</strong>, quien se denominará <strong>EL ARRENDATARIO</strong>{tieneCod ? <> (junto con <strong>{nomCod}</strong>, identificado(a) con C.C. No. <strong>{ccCod}</strong> en calidad de <strong>DEUDOR SOLIDARIO</strong>)</> : ""}, celebramos el presente contrato regido por las siguientes cláusulas:</p>
            <p><strong>PRIMERA - OBJETO Y DESTINACIÓN:</strong> EL ARRENDADOR entrega a título de arrendamiento  a EL ARRENDATARIO el inmueble tipo <strong>{detalleInmueble}</strong>. El inmueble se destinará exclusivamente para vivienda urbana familiar. Queda prohibido darle uso comercial, subarrendar total o parcialmente, ceder este contrato sin autorización escrita de EL ARRENDADOR, o utilizarlo para almacenar, fabricar o comercializar sustancias ilícitas, estupefacientes o realizar cualquier actividad contraria a la ley, lo cual facultará a EL ARRENDADOR para dar por terminado el contrato de inmediato y exigir la restitución del inmueble (Art. 22, num. 4, Ley 820 de 2003).</p>
            <p><strong>SEGUNDA - TÉRMINO Y PRÓRROGAS:</strong> La duración inicial será de <strong>{item.termino_contrato || "12 meses"}</strong> contados a partir del <strong>{fecha || "[FECHA DE INICIO]"}</strong>. Vencido este plazo, se prorrogará automáticamente por períodos iguales, salvo que alguna de las partes manifieste por escrito su intención de terminarlo con una antelación no inferior a tres (3) meses al vencimiento, cumpliendo las causales e indemnizaciones de ley (Arts. 6, 22, 23 y 24, Ley 820 de 2003).</p>
            <p><strong>TERCERA - CANON Y REAJUSTE:</strong> El canon mensual de arrendamiento es de <strong>{fmtPesos(item.precio)}</strong>, pagaderos anticipadamente dentro de los primeros cinco (5) días calendario de cada mes mediante <strong>{(medioPago || "Efectivo / Transferencia").trim()}</strong>. Cada doce (12) meses de ejecución del contrato, el canon se reajustará en un porcentaje máximo igual al cien por ciento (100%) del Índice de Precios al Consumidor (IPC) certificado por el DANE para el año calendario inmediatamente anterior (Art. 20, Ley 820 de 2003).</p>
            <p><strong>CUARTA - SERVICIOS PÚBLICOS:</strong> {clausulaServicios}</p>
            <p><strong>QUINTA - ESTADO DEL INMUEBLE Y REPARACIONES:</strong> EL ARRENDATARIO declara recibir el inmueble en el estado descrito en el Acta de Entrega e Inventario anexa, obligándose a restituirlo en las mismas condiciones, salvo el deterioro natural por el uso legítimo. Las reparaciones locativas serán asumidas por EL ARRENDATARIO; las reparaciones necesarias o estructurales correrán por cuenta de EL ARRENDADOR (Art. 8, Ley 820 de 2003 y Art. 1985 C.C.). Ninguna mejora podrá realizarse sin permiso escrito previo de EL ARRENDADOR.</p>
            <p><strong>SEXTA - CLÁUSULA PENAL Y MÉRITO EJECUTIVO:</strong> El incumplimiento de cualquiera de las obligaciones pactadas constituirá en mora a la parte incumplida y la obligará a pagar a la parte cumplida, a título de pena, una suma equivalente a <strong>dos (2) cánones mensuales vigentes</strong>, sin extinguir la obligación principal ni impedir el cobro de perjuicios adicionales (Art. 1594 C.C.). Este documento presta mérito ejecutivo para exigir judicialmente el pago de cánones, servicios públicos, cláusula penal y la restitución del inmueble, sin necesidad de requerimiento judicial o privado previo, al cual renuncian las partes (Art. 14, Ley 820 de 2003 y Art. 422 C.G.P.).</p>
            <p><strong>SÉPTIMA - NOTIFICACIONES Y ENTREGA DE COPIA:</strong> Para todos los efectos legales y judiciales, las partes autorizan recibir notificaciones en las siguientes direcciones físicas y electrónicas:<br />
            • <strong>EL ARRENDADOR:</strong> Dirección {duenoDir || "[DIRECCIÓN]"} · Correo: {duenoEmail || "[EMAIL]"}<br />
            • <strong>EL ARRENDATARIO:</strong> Dirección {dirExacta} · Correo: {clienteEmail || "[EMAIL]"}<br />
            EL ARRENDADOR entregará una copia original firmada de este contrato a EL ARRENDATARIO dentro de los diez (10) días siguientes a su firma (Art. 8, Ley 820 de 2003).</p>
            <p>Para constancia se firma en <strong>{item.municipio}, Casanare</strong>, a los <strong>{diaNum}</strong> días del mes de <strong>{mesNom}</strong> de <strong>{anioNum}</strong>, en dos (2) ejemplares del mismo tenor.</p>

            <div className="space-y-12 pt-8 text-[11px]">
              <div className="firma-v max-w-xs">
                <div className="firma-digital-slot h-16">
                  <canvas ref={sigRef} width={280} height={70} onMouseDown={iniF} onMouseMove={movF} onMouseUp={() => setDib(false)} onMouseLeave={() => setDib(false)} onTouchStart={iniF} onTouchMove={movF} onTouchEnd={() => setDib(false)} className="no-pdf w-full h-16 border border-dashed border-slate-300 rounded-lg bg-slate-50/40 touch-none cursor-crosshair" />
                </div>
                <button type="button" onClick={() => sigRef.current.getContext("2d").clearRect(0, 0, 280, 70)} className="no-pdf text-[10px] text-slate-400 hover:text-red-500 underline mb-1">Borrar firma digital</button>
                <div className="linea border-t border-slate-500 pt-1.5"><strong>{nomD}</strong><br />C.C. {ccD}<br />EL ARRENDADOR · Huella</div>
              </div>
              <div className="firma-v max-w-xs pt-14">
                <div className="linea border-t border-slate-500 pt-1.5"><strong>{nomC}</strong><br />C.C. {ccC}<br />EL ARRENDATARIO · Huella</div>
              </div>
              {tieneCod && (
                <div className="firma-v max-w-xs pt-14">
                  <div className="linea border-t border-slate-500 pt-1.5"><strong>{nomCod}</strong><br />C.C. {ccCod}<br />DEUDOR SOLIDARIO / CODEUDOR · Huella</div>
                </div>
              )}
            </div>
            <div className="pie text-right text-[10px] font-sans text-slate-400 pt-4">Formato generado en ArriendoYVendo.com</div>
          </>

       
                           ) : (() => {
          const totalNum = Number(item.precio || 0);
          const abonoNum = Number(abonoInicial || 0);
          const saldoNum = Math.max(0, totalNum - abonoNum);
          const fHoy = new Date();
          const fEsc = fechaEscritura ? new Date(fechaEscritura + "T12:00:00") : fHoy;
          const fEnt = fecha ? new Date(fecha + "T12:00:00").toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" }) : "[FECHA DE ENTREGA]";
          const fAnt = escAntFecha ? new Date(escAntFecha + "T12:00:00").toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" }) : "[FECHA ESCRITURA ANTERIOR]";
          const rawArea = String(areaVenta || "").trim();
          const areaFinal = !rawArea
          ? (item.tipo_inmueble === "Finca" && item.hectareas ? `${item.hectareas} hectáreas` : "[ÁREA EN M²]")
          : /[a-zA-Z²]/.test(rawArea) ? rawArea : `${rawArea} ${item.tipo_inmueble === "Finca" ? "hectáreas" : "m²"}`;
                  
          const regCiudad = oficinaReg || (["Yopal", "Aguazul", "Maní", "Tauramena"].includes(item.municipio) ? "Yopal" : "Paz de Ariporo");
          const notDef = notariaEsc || (item.municipio === "Yopal" ? "Primera del Círculo de Yopal" : `Única del Círculo de ${item.municipio}, Casanare`);
          return (
            <>
              <div className="sub text-center border-b border-slate-400 pb-3 space-y-1">
                <h2 className="text-base font-bold uppercase tracking-wide">CONTRATO DE PROMESA DE COMPRAVENTA DE BIEN INMUEBLE</h2>
                <p className="text-[11px] font-semibold">Artículo 1611 del Código Civil y Ley 1579 de 2012 · República de Colombia</p>
              </div>
              <p>Entre <strong>{nomD}</strong>, mayor de edad, identificado(a) con C.C. No. <strong>{ccD}</strong>, de estado civil <strong>{(duenoCivil || "Soltero(a)").toLowerCase()}</strong>, quien en adelante se denominará <strong>EL{" "}PROMETIENTE{" "}VENDEDOR</strong>, y <strong>{nomC}</strong>, mayor de edad, identificado(a) con C.C. No. <strong>{ccC}</strong>, de estado civil <strong>{(clienteCivil || "Soltero(a)").toLowerCase()}</strong>, quien en adelante se denominará <strong>EL{" "}PROMETIENTE{" "}COMPRADOR</strong>, celebramos el presente contrato de promesa de compraventa regido por las siguientes cláusulas:</p>
              <p><strong>PRIMERA - OBJETO:</strong> EL{" "}PROMETIENTE{" "}VENDEDOR se obliga a vender y transferir a título de compraventa real y efectiva a favor de EL{" "}PROMETIENTE{" "}COMPRADOR, quien a su vez se obliga a comprar, el derecho de dominio y la posesión plena que tiene y ejerce sobre el inmueble tipo <strong>{item.tipo_inmueble}</strong> ubicado en <strong>{dirExacta}, {item.barrio}, {item.municipio}, Casanare</strong>, identificado con Folio de Matrícula Inmobiliaria No. <strong>{matricula || "[NÚMERO DE MATRÍCULA]"}</strong> de la Oficina de Registro de Instrumentos Públicos de <strong>{regCiudad}</strong> y Cédula Catastral No. <strong>{catastral || "N/A"}</strong>, con un área aproximada de <strong>{areaFinal}</strong> `${item.hectareas} hectáreas` : "[ÁREA EN M² O HECTÁREAS]")}</strong>, comprendido dentro de los siguientes linderos: <strong>{linderos || "[DESCRIPCIÓN DE LINDEROS SEGÚN ESCRITURA O CERTIFICADO DE TRADICIÓN]"}</strong>.</p>
              <p><strong>SEGUNDA - TRADICIÓN Y SANEAMIENTO:</strong> EL{" "}PROMETIENTE{" "}VENDEDOR garantiza que adquirió el inmueble mediante Escritura Pública No. <strong>{escAntNum || "[NÚMERO ESCRITURA ANTERIOR]"}</strong> de fecha <strong>{fAnt}</strong>, otorgada en la Notaría <strong>{escAntNotaria || "[NÚMERO Y MUNICIPIO NOTARÍA ANTERIOR]"}</strong>, debidamente registrada. Declara que el bien es de su exclusiva propiedad, lo posee de manera quieta, pública y pacífica, y se obliga a entregarlo libre de embargos, hipotecas, demandas civiles, condiciones resolutorias, patrimonio de familia o afectación a vivienda familiar (o a cancelarlos antes de la escritura), y a paz y salvo por concepto de impuesto predial, valorización, administración y servicios públicos domiciliarios hasta la fecha de entrega. Asimismo, saldrá al saneamiento por evicción y vicios redhibitorios conforme a la ley.</p>
              <p><strong>TERCERA - PRECIO Y FORMA DE PAGO:</strong> El precio total acordado por la compraventa es la suma de <strong>{fmtPesos(totalNum)}</strong>, que EL{" "}PROMETIENTE{" "}COMPRADOR pagará a EL{" "}PROMETIENTE{" "}VENDEDOR de la siguiente manera:<br />
              1. Un primer pago (arras confirmatorias / abono inicial) por valor de <strong>{fmtPesos(abonoNum)}</strong> a la firma del presente contrato, mediante <strong>{(medioPago || "Efectivo / Transferencia").trim()}</strong>, suma que EL{" "}PROMETIENTE{" "}VENDEDOR declara recibir a satisfacción.<br />
              2. El saldo restante por valor de <strong>{fmtPesos(saldoNum)}</strong> el día del otorgamiento de la escritura pública de compraventa, mediante <strong>{(medioSaldo || "Transferencia bancaria / Cheque de gerencia").trim()}</strong>.</p>
              <p><strong>CUARTA - OTORGAMIENTO DE ESCRITURA PÚBLICA:</strong> La escritura pública que perfeccionará la compraventa se otorgará el día <strong>{fEsc.getDate()}</strong> de <strong>{fEsc.toLocaleDateString("es-CO", { month: "long" })}</strong> de <strong>{fEsc.getFullYear()}</strong>, a las <strong>{horaEsc || "10:00 A. M."}</strong>, en la Notaría <strong>{notDef}</strong>. Las partes podrán modificar de común acuerdo y por escrito la fecha, hora o notaría mediante otrosí.</p>
              <p><strong>QUINTA - ENTREGA MATERIAL:</strong> EL{" "}PROMETIENTE{" "}VENDEDOR realizará la entrega real y material del inmueble a EL{" "}PROMETIENTE{" "}COMPRADOR el día <strong>{fEnt}</strong>, en las mismas condiciones físicas en que fue inspeccionado, dejando constancia en el Acta de Entrega respectiva.</p>
              <p><strong>SEXTA - GASTOS NOTARIALES, IMPUESTOS Y REGISTRO:</strong> Los gastos notariales que ocasione el otorgamiento de la escritura pública de compraventa serán asumidos por partes iguales (50 % cada parte). La retención en la fuente por enajenación de activos fijos será asumida exclusivamente por EL{" "}PROMETIENTE{" "}VENDEDOR. El impuesto de beneficencia (boleta fiscal) y los derechos de registro ante la Oficina de Registro de Instrumentos Públicos correrán por cuenta exclusiva de EL{" "}PROMETIENTE{" "}COMPRADOR.</p>
              <p><strong>SÉPTIMA - CLÁUSULA PENAL Y MÉRITO EJECUTIVO:</strong> El incumplimiento total o parcial de cualquiera de las obligaciones aquí pactadas constituirá en mora a la parte incumplida y la obligará a pagar a la parte cumplida, a título de pena, una suma equivalente al <strong>{penalPct || "DIEZ POR CIENTO (10%)"}</strong> del valor total del negocio, sin necesidad de requerimiento judicial o privado previo y sin perjuicio de que la parte cumplida pueda exigir judicialmente el cumplimiento del contrato o su resolución junto con la indemnización de perjuicios (Arts. 1546 y 1594 C.C.). El presente documento presta pleno mérito ejecutivo para exigir las obligaciones dinerarias y de hacer aquí contenidas (Art. 422 C.G.P.).</p>
              <p style={{ textAlign: "left" }}><strong>OCTAVA - NOTIFICACIONES:</strong> Para todos los efectos legales y judiciales, las partes autorizan recibir notificaciones en las siguientes direcciones:<br />
              • <strong>EL{" "}PROMETIENTE{" "}VENDEDOR:</strong> Dirección {duenoDir || "[DIRECCIÓN]"} · Correo: {duenoEmail || "[EMAIL]"}<br />
              • <strong>EL{" "}PROMETIENTE{" "}COMPRADOR:</strong> Dirección {clienteDir || "[DIRECCIÓN]"} · Correo: {clienteEmail || "[EMAIL]"}</p>
              <p>Para constancia se firma en <strong>{item.municipio}, Casanare</strong>, a los <strong>{fHoy.getDate()}</strong> días del mes de <strong>{fHoy.toLocaleDateString("es-CO", { month: "long" })}</strong> de <strong>{fHoy.getFullYear()}</strong>, en dos (2) ejemplares del mismo tenor.</p>

              <div className="pt-8 text-[11px]">
                <div className="firma-v max-w-xs" style={{ marginTop: "75px" }}>
                  <div className="linea border-t border-slate-500 pt-1.5"><strong>{nomD}</strong><br />C.C. {ccD}<br />EL{" "}PROMETIENTE{" "}VENDEDOR · Huella</div>
                </div>
                <div className="firma-v max-w-xs" style={{ marginTop: "85px" }}>
                  <div className="linea border-t border-slate-500 pt-1.5"><strong>{nomC}</strong><br />C.C. {ccC}<br />EL{" "}PROMETIENTE{" "}COMPRADOR · Huella</div>
                </div>
              </div>
              <div className="pie text-right text-[10px] font-sans text-slate-400 pt-4">Formato generado en ArriendoYVendo.com</div>
            </>
          );
        })()}
      </div>

      <button type="button" onClick={descargarContratoPDF} className="w-full bg-[#059669] hover:bg-[#047857] text-white font-extrabold py-3.5 rounded-xl text-xs shadow-sm">
        📥 Descargar Contrato PDF (Listo para Notaría)
      </button>
    </div>
  );
}



  export function ReciboContable({ numRecibo, mes, valor, medio, pagador, pagadorCC, receptor, receptorCC, inmuebleTxt, fechaPago }) {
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

  const descargarReciboPDF = () => {
    const firmaImg = canvasRef.current ? canvasRef.current.toDataURL("image/png") : "";
    const w = window.open("", "_blank", "width=820,height=650");
    if (!w) return alert("Permite las ventanas emergentes en tu navegador para descargar el PDF.");
    w.document.write(`<!DOCTYPE html><html><head><title>Recibo_${numRecibo}</title>
      <style>
        @page { size: auto; margin: 0; }
        body { margin: 0; padding: 36px; font-family: Arial, sans-serif; color: #0f172a; background: #fff; }
        .box { border: 2px solid #cbd5e1; border-radius: 14px; padding: 28px; max-width: 720px; margin: 0 auto; }
        .top { display: flex; justify-content: space-between; border-bottom: 1px solid #cbd5e1; padding-bottom: 12px; margin-bottom: 16px; }
        .val { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
        p { font-size: 13px; margin: 8px 0; line-height: 1.5; }
        .firmas { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 28px; text-align: center; font-size: 12px; }
        .linea { border-top: 1px solid #64748b; padding-top: 6px; }
      </style></head><body>
      <div class="box">
        <div class="top">
          <div><strong style="font-size:16px;">COMPROBANTE DE PAGO DE ARRIENDO</strong><br><span style="font-size:11px;color:#64748b;">Soporte Contable · ArriendoYVendo.com</span></div>
          <div style="text-align:right;"><strong style="color:#047857;font-size:13px;">RECIBO N° ${numRecibo}</strong><br><span style="font-size:11px;color:#64748b;">Fecha: ${fechaHoy}</span></div>
        </div>
        <div class="val"><span style="font-weight:bold;color:#475569;font-size:12px;">VALOR RECIBIDO:</span><strong style="color:#047857;font-size:20px;">${fmtPesos(valor)}</strong></div>
        <p><strong>Recibí de (Arrendatario):</strong> ${(pagador || "[NOMBRE ARRENDATARIO]").toUpperCase()} · C.C. ${fmtCC(pagadorCC) || "[CÉDULA]"}</p>
        <p><strong>A favor de (Arrendador):</strong> ${(receptor || "[NOMBRE ARRENDADOR]").toUpperCase()} · C.C. ${fmtCC(receptorCC) || "[CÉDULA]"}</p>
        <p><strong>Por concepto de:</strong> Canon de arrendamiento correspondiente al mes de <strong>${mes || "[MES PAGADO]"}</strong> sobre el inmueble ubicado en <strong>${inmuebleTxt || "[DIRECCIÓN / INMUEBLE]"}</strong>.</p>
        <p><strong>Medio de pago:</strong> ${medio}</p>
        <div class="firmas">
          <div>
            ${firmaImg ? `<img src="${firmaImg}" style="height:56px;margin:0 auto 2px;display:block;" />` : `<div style="height:56px;"></div>`}
            <div class="linea"><strong>${(receptor || "FIRMA QUIEN RECIBE").toUpperCase()}</strong><br>C.C. ${fmtCC(receptorCC)}</div>
          </div>
          <div style="display:flex;flex-direction:column;justify-content:flex-end;">
            <div class="linea"><strong>${(pagador || "FIRMA QUIEN PAGA").toUpperCase()}</strong><br>C.C. ${fmtCC(pagadorCC)}</div>
          </div>
        </div>
      </div>
      <script>window.onload = function(){ window.print(); window.onafterprint = function(){ window.close(); }; };</script>
    </body></html>`);
    w.document.close();
  };

  return (
    <div className="space-y-3">
      <div className="bg-white text-slate-900 p-6 sm:p-8 rounded-xl border-2 border-slate-300 text-[12px] leading-relaxed space-y-3 font-sans">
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
            <div className="border-t border-slate-400 pt-1 mt-1"><strong>{(receptor || "FIRMA QUIEN RECIBE").toUpperCase()}</strong><br />C.C. {fmtCC(receptorCC)}</div>
          </div>
          <div className="flex flex-col justify-end">
            <div className="border-t border-slate-400 pt-1"><strong>{(pagador || "FIRMA QUIEN PAGA").toUpperCase()}</strong><br />C.C. {fmtCC(pagadorCC)}</div>
          </div>
        </div>
      </div>

      <button type="button" onClick={descargarReciboPDF} className="w-full bg-[#059669] hover:bg-[#047857] text-white font-extrabold py-3.5 rounded-xl text-xs shadow-sm">
        📥 Descargar Comprobante PDF
      </button>
    </div>
  );
}


