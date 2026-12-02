import { redirect } from "next/navigation";
import { supabase } from "../../lib/supabase";

export async function generateMetadata({ params }) {
  const { data } = await supabase.from("inmuebles").select("*").eq("id", params.id).single();
  if (!data) {
    return { title: "Arriendo y Vendo | Inmuebles directos en Casanare" };
  }
  const precio = "$" + Number(data.precio || 0).toLocaleString("es-CO");
  const accion = data.operacion === "Arriendo" ? "SE ARRIENDA" : "SE VENDE";
  const foto = data.fotos?.[0] || "https://unsplash.com";
  return {
    title: `${accion}: ${data.titulo} (${precio})`,
    description: data.descripcion,
    openGraph: {
      title: `${accion} en ${data.municipio} (${data.barrio}) · ${precio}`,
      description: data.descripcion,
      images: [{ url: foto, width: 1200, height: 750 }]
    }
  };
}

export default function CompartirPropiedad({ params }) {
  redirect(`/?p=${params.id}`);
}
