"use client";

import IconoAccion from "@/components/IconoAccion";
import PreferenciasBotones from "./PreferenciasBotones";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "convex/_generated/api";
import TemaProvider, {
  useTema,
  type ConfiguracionVisual,
} from "@/components/TemaProvider";

// GM-37 · «Mis colores» (HU-07): el alumno elige su paleta y su tamaño de letra,
// como en Figma. Solo si el tutor le ha dado el permiso «Cambiar sus colores»
// (GM-48); si no, se le explica que se lo pida. Al pulsar Guardar se llama a
// configuracionesVisuales.actualizarMisColores y el TemaProvider (GM-35) aplica
// el cambio a toda su app sin recargar.

type Paleta = ConfiguracionVisual["paletaColor"];
type Letra = ConfiguracionVisual["escalaLetra"];

const PALETAS: { id: Paleta; nombre: string; detalle: string }[] = [
  { id: "crema", nombre: "Crema", detalle: "La de siempre" },
  {
    id: "alto_contraste",
    nombre: "Alto contraste",
    detalle: "Negro y amarillo",
  },
  { id: "azul_calma", nombre: "Azul calma", detalle: "Azules suaves" },
  { id: "noche", nombre: "Noche", detalle: "Fondo oscuro, menos brillo" },
];

const LETRAS: {
  id: Letra;
  nombre: string;
  porcentaje: string;
  muestra: string;
}[] = [
  { id: "pequena", nombre: "Pequeño", porcentaje: "87,5 %", muestra: "text-xl" },
  { id: "normal", nombre: "Normal", porcentaje: "100 %", muestra: "text-2xl" },
  { id: "grande", nombre: "Grande", porcentaje: "125 %", muestra: "text-3xl" },
];

export default function MisColores() {
  const tema = useTema();
  const guardarEnServidor = useMutation(
    api.configuracionesVisuales.actualizarMisColores,
  );

  const actualizarCuenta = useMutation(api.configuracionesVisuales.actualizarMiCuentaAtras);
  const [relojPendiente, setRelojPendiente] = useState(false);
  const [mensajeReloj, setMensajeReloj] = useState("");
  async function cambiarReloj(activado: boolean) {
    setRelojPendiente(true);
    setMensajeReloj("");
    try {
      await actualizarCuenta({ mostrarCuentaAtras: activado });
      setMensajeReloj("Cuenta atrás guardada.");
    } catch {
      setMensajeReloj("No se pudo guardar la cuenta atrás.");
    } finally {
      setRelojPendiente(false);
    }
  }

  const [paleta, setPaleta] = useState<Paleta>(tema.paletaColor);
  const [letra, setLetra] = useState<Letra>(tema.escalaLetra);
  const [estado, setEstado] = useState<"" | "guardando" | "guardado" | "error">(
    "",
  );

  // Cuando llega la configuración del servidor (o el tutor la cambia), se
  // parte de ella.
  useEffect(() => {
    setPaleta(tema.paletaColor);
    setLetra(tema.escalaLetra);
  }, [tema.paletaColor, tema.escalaLetra]);

  if (tema.cargando) {
    return <p className="text-xl text-alumno-texto-suave">Cargando…</p>;
  }

  const hayCambios = paleta !== tema.paletaColor || letra !== tema.escalaLetra;

  async function guardar() {
    setEstado("guardando");
    try {
      await guardarEnServidor({ paletaColor: paleta, escalaLetra: letra });
      setEstado("guardado");
    } catch {
      setEstado("error");
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <header className="flex flex-col gap-3">
        <Link
          href="/hoy"
          className="inline-flex min-h-16 w-fit items-center gap-2 rounded-xl border-2 border-alumno-primario px-4 text-xl font-bold text-alumno-primario focus-visible:outline-2 focus-visible:outline-alumno-primario"
        >
          <IconoAccion nombre="volver" /> Volver a hoy
        </Link>
        <h1 className="text-4xl font-bold text-alumno-texto">Preferencias</h1>

      </header>

      <div className="grid w-full max-w-2xl items-start gap-4">
        {tema.permiteCambiarColores && <>
        <section aria-labelledby="preferencias-colores" className="flex flex-col gap-3">
          <h2 id="preferencias-colores" className="flex items-center gap-2 text-2xl font-bold text-alumno-texto">
            <IconoAccion nombre="imagen" /> Colores
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {PALETAS.map((p) => {
              const elegida = paleta === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={elegida}
                  disabled={estado === "guardando"}
                  onClick={() => {
                    setPaleta(p.id);
                    setEstado("");
                  }}
                  className={`flex min-h-52 min-w-0 flex-col gap-3 rounded-2xl border-4 p-4 text-left text-lg transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-alumno-primario ${
                    elegida
                      ? "border-alumno-primario bg-alumno-primario text-alumno-sobre-primario"
                      : "border-alumno-borde-campo bg-alumno-superficie text-alumno-texto hover:bg-alumno-superficie-hecha"
                  }`}
                >
                  {/* Muestra de la paleta con sus propios colores */}
                  <TemaProvider
                    configuracion={{ paletaColor: p.id }}
                    soloVistaPrevia
                  >
                    <span className="flex items-center gap-3 rounded-xl bg-alumno-fondo p-3">
                      <span className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border-2 border-alumno-primario bg-alumno-superficie px-2 py-2">
                        <span
                          aria-hidden="true"
                          className="h-5 w-5 shrink-0 rounded-md bg-alumno-lateral"
                        />
                        <span className="min-w-0 flex-1 break-words font-bold text-alumno-texto">
                          Agenda
                        </span>
                        <span className="rounded-md bg-alumno-primario px-2 text-alumno-sobre-primario">
                          ▶
                        </span>
                      </span>
                    </span>
                  </TemaProvider>
                  <span className="text-xl font-bold">
                    {p.nombre}
                  </span>
                  <span className={elegida ? "" : "text-alumno-texto-suave"}>{p.detalle}</span>
                  {elegida && (
                    <span className="font-bold">✓ Seleccionado</span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="preferencias-letra" className="flex flex-col gap-3">
          <h2 id="preferencias-letra" className="flex items-center gap-2 text-2xl font-bold text-alumno-texto">
            <IconoAccion nombre="texto" /> Tamaño de letra
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {LETRAS.map((l) => {
              const elegida = letra === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  aria-pressed={elegida}
                  disabled={estado === "guardando"}
                  onClick={() => {
                    setLetra(l.id);
                    setEstado("");
                  }}
                  className={`flex min-h-32 min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border-4 p-4 text-lg transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-alumno-primario ${
                    elegida
                      ? "border-alumno-primario bg-alumno-primario text-alumno-sobre-primario"
                      : "border-alumno-borde-campo bg-alumno-superficie text-alumno-texto hover:bg-alumno-superficie-hecha"
                  }`}
                >
                  <span className={`${l.muestra} font-bold`}>
                    Aa
                  </span>
                  <span className="break-words text-lg font-bold">
                    {l.nombre}
                  </span>
                  <span className={elegida ? "" : "text-alumno-texto-suave"}>
                    {l.porcentaje}
                  </span>
                  {elegida && (
                    <span className="font-bold">✓ Seleccionado</span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        </>}
        <PreferenciasBotones />
        {/* GM-91 · Cuenta atrás con dos botones grandes a la vista (Sí / No),
            como las tarjetas de colores y letra, en lugar de una casilla. */}
        <section aria-labelledby="preferencias-reloj" className="flex flex-col gap-3">
          <h2 id="preferencias-reloj" className="flex items-center gap-2 text-2xl font-bold text-alumno-texto">
            <IconoAccion nombre="reloj" /> Cuenta atrás
          </h2>
          <p className="text-lg text-alumno-texto-suave">
            ¿Quieres ver cuánto tiempo te queda en cada actividad?
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {([
              { valor: true, nombre: "Sí, quiero verla" },
              { valor: false, nombre: "No, sin cuenta atrás" },
            ] as const).map((opcion) => {
              const elegida = tema.mostrarCuentaAtras === opcion.valor;
              return (
                <button
                  key={String(opcion.valor)}
                  type="button"
                  aria-pressed={elegida}
                  disabled={relojPendiente}
                  onClick={() => {
                    if (!elegida) void cambiarReloj(opcion.valor);
                  }}
                  className={`flex min-h-32 min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border-4 p-4 text-xl font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-alumno-primario disabled:cursor-wait ${
                    elegida
                      ? "border-alumno-primario bg-alumno-primario text-alumno-sobre-primario"
                      : "border-alumno-borde-campo bg-alumno-superficie text-alumno-texto hover:bg-alumno-superficie-hecha"
                  }`}
                >
                  <IconoAccion nombre={opcion.valor ? "reloj" : "cerrar"} />
                  <span>{opcion.nombre}</span>
                  {elegida && <span>✓ Seleccionado</span>}
                </button>
              );
            })}
          </div>
          <p role="status" aria-live="polite" className="text-lg font-bold text-alumno-texto">
            {mensajeReloj}
          </p>
        </section>
      </div>

      {tema.permiteCambiarColores && <div className="flex flex-wrap items-center justify-end gap-3">
        <p role="status" aria-live="polite" className="text-lg font-bold">
          {estado === "guardado" && (
            <span className="text-alumno-primario">✓ Guardado</span>
          )}
          {estado === "error" && (
            <span className="text-alumno-texto">
              No se ha podido guardar. Inténtalo otra vez.
            </span>
          )}
        </p>
        <button
          type="button"
          onClick={guardar}
          disabled={!hayCambios || estado === "guardando"}
          className="flex min-h-16 items-center gap-3 rounded-2xl bg-alumno-primario px-6 text-xl font-bold text-alumno-sobre-primario hover:bg-alumno-primario-hover disabled:cursor-not-allowed disabled:opacity-50 sm:px-8"
        >
          <IconoAccion nombre="guardar" />
          {estado === "guardando" ? "Guardando…" : "Guardar"}
        </button>
      </div>}
    </div>
  );
}
