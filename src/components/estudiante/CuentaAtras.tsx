"use client";

import { useEffect, useState } from "react";
import IconoAccion from "@/components/IconoAccion";

export default function CuentaAtras({ fin }: { fin: number }) {
  const [ahora, setAhora] = useState<number>();
  useEffect(() => {
    function actualizar() {
      setAhora(Date.now());
    }
    actualizar();
    const intervalo = window.setInterval(actualizar, 1000);
    return () => window.clearInterval(intervalo);
  }, []);

  if (ahora === undefined) return null;
  const segundos = Math.max(0, Math.ceil((fin - ahora) / 1000));
  const horas = Math.floor(segundos / 3600);
  const minutos = Math.floor((segundos % 3600) / 60);
  const restoSegundos = segundos % 60;
  const tiempo =
    horas > 0
      ? `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}:${String(restoSegundos).padStart(2, "0")}`
      : `${String(minutos).padStart(2, "0")}:${String(restoSegundos).padStart(2, "0")}`;
  return (
    <p className="inline-flex items-center gap-2 font-bold text-alumno-texto" role="timer">
      <IconoAccion nombre="reloj" />
      {segundos === 0 ? "Tiempo previsto cumplido" : `Quedan ${tiempo}`}
    </p>
  );
}
