"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import {
  ArrowLeft,
  ExternalLink,
  Mail,
  Phone,
  Ticket as TicketIcon,
} from "lucide-react";
import { Stella5Punte } from "@/components/decorative/Stella5Punte";
import { cn } from "@/lib/cn";
import { urlFor } from "@/../sanity/lib/image";

export type ModalitaPrenotazione =
  | "linkEsterno"
  | "emailTelefono"
  | "ingressoLibero"
  | "botteghino"
  | "richiestaContatto";

type SanityImage = { asset?: { _ref?: string }; alt?: string };

export type OpzionePrenotazione = {
  tipo: "telefono" | "email" | "link" | "botteghino";
  valore?: string;
  label?: string;
};

export type BigliettoSpettacoloData = {
  titolo: string;
  sottotitolo?: string;
  categoria?: "prosa" | "fuoco" | "strada";
  annoCreazione?: number;
  annoProduzione?: number;
  durataMinuti?: number;
  postiLimitati?: boolean;
  numeroPostiLimitati?: number;
  slug?: string;
  opzioniPrenotazione?: OpzionePrenotazione[];
  prenotazione?: {
    modalita?: ModalitaPrenotazione;
    urlBiglietti?: string;
    qrCode?: SanityImage;
    etichettaCustom?: string;
    noteAggiuntive?: string;
  };
  contatti?: {
    telefono?: string;
    email?: string;
  };
  /** Prossima replica in calendario: etichette già formattate lato server
   *  (fuso italiano), così server e client mostrano lo stesso testo. */
  prossimaData?: {
    dataLabel: string;
    luogoLabel?: string;
    modalitaAccesso?: "linkEsterno" | "prenotazione" | "ingressoLibero" | "botteghino";
    urlBiglietti?: string;
  };
};

const MODALITA_DA_EVENTO: Record<
  NonNullable<NonNullable<BigliettoSpettacoloData["prossimaData"]>["modalitaAccesso"]>,
  ModalitaPrenotazione
> = {
  linkEsterno: "linkEsterno",
  prenotazione: "emailTelefono",
  ingressoLibero: "ingressoLibero",
  botteghino: "botteghino",
};

const CATEGORIA_LABEL: Record<NonNullable<BigliettoSpettacoloData["categoria"]>, string> = {
  prosa: "Prosa",
  fuoco: "Teatro di fuoco",
  strada: "Teatro di strada",
};

function pulisciTel(tel?: string) {
  return tel ? tel.replace(/\s+/g, "") : "";
}

function defaultCtaLabel(modalita: ModalitaPrenotazione): string {
  switch (modalita) {
    case "linkEsterno":
      return "Vai al sito ufficiale";
    case "emailTelefono":
      return "Clicca per la prenotazione";
    case "ingressoLibero":
      return "Clicca per maggiori informazioni";
    case "botteghino":
      return "Acquista biglietto";
    default:
      return "Clicca per maggiori informazioni";
  }
}

/** Biglietto teatrale vintage con watermark CARAVAL, badges produzione/durata/posti,
 *  stella centrale + linea perforata, e CTA condizionale per modalità Sanity.
 *
 *  Stati: chiuso → click CTA → reveal animato con contenuto modalità-specifico. */
export function BigliettoSpettacolo({ data }: { data: BigliettoSpettacoloData }) {
  const [revealed, setRevealed] = useState(false);
  const prossima = data.prossimaData;
  // Con una data in calendario comanda la modalità dell'evento, non quella
  // generica dello spettacolo.
  const modalita: ModalitaPrenotazione = prossima?.modalitaAccesso
    ? MODALITA_DA_EVENTO[prossima.modalitaAccesso]
    : data.prenotazione?.modalita ?? "richiestaContatto";
  const linkBiglietti =
    prossima?.modalitaAccesso === "linkEsterno" ? prossima.urlBiglietti : undefined;
  const ctaLabel = linkBiglietti
    ? "Acquista il biglietto"
    : prossima
      ? defaultCtaLabel(modalita)
      : data.prenotazione?.etichettaCustom ?? defaultCtaLabel(modalita);
  const annoProd = data.annoProduzione ?? data.annoCreazione;
  const categoriaLabel = data.categoria
    ? CATEGORIA_LABEL[data.categoria]
    : null;

  const reveal = () => setRevealed(true);
  const reset = () => setRevealed(false);

  const handleKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      reveal();
    }
  };

  return (
    <article
      className="biglietto-vintage relative mx-auto w-full max-w-[340px] flex flex-col text-nero-base border-[1.5px] border-rosso-base rounded-xl"
      style={{
        aspectRatio: "5 / 8",
        minHeight: "560px",
      }}
      aria-label={`Biglietto — ${data.titolo}`}
    >
      {/* Watermark CARAVAL diagonale, sotto al contenuto */}
      <div
        aria-hidden
        className="biglietto-watermark pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <span
          className="font-stonehead text-rosso-base"
          style={{
            fontSize: "clamp(3.5rem, 9vw, 5rem)",
            opacity: 0.08,
            transform: "rotate(-15deg)",
            letterSpacing: "0.1em",
            whiteSpace: "nowrap",
          }}
        >
          CARAVAL
        </span>
      </div>

      {/* Stelle decorative angoli (sopra watermark, sotto contenuto) */}
      <span
        aria-hidden
        className="absolute top-3 right-3 opacity-30 pointer-events-none z-[1]"
      >
        <Stella5Punte size={14} className="text-rosso-base" />
      </span>
      <span
        aria-hidden
        className="absolute bottom-3 left-3 opacity-30 pointer-events-none z-[1]"
      >
        <Stella5Punte size={14} className="text-rosso-base" />
      </span>

      {/* Perforazioni superiore + inferiore */}
      <PerforazioniOrizzontali position="top" />
      <PerforazioniOrizzontali position="bottom" />

      {/* Contenuto sopra al watermark */}
      <div className="relative z-[2] flex flex-col flex-1 px-7 pt-8 pb-6">
        {/* Header — TicketIcon + "BIGLIETTO" */}
        <div className="flex items-center gap-2 text-rosso-base">
          <TicketIcon className="h-4 w-4" aria-hidden />
          <span className="uppercase-tracked text-caption tracking-[0.2em] font-semibold">
            Biglietto
          </span>
        </div>

        {/* Titolo Cinzel */}
        <h3
          className="mt-4 font-display text-nero-base leading-[1.1] text-balance line-clamp-3"
          style={{
            fontSize: "clamp(1.5rem, 2.6vw, 1.8rem)",
            letterSpacing: "0.01em",
          }}
        >
          {data.titolo}
        </h3>

        {/* Meta produzione */}
        {annoProd && (
          <p className="mt-2 text-[0.7rem] uppercase tracking-[0.15em] text-rosso-base font-semibold">
            Produzione {annoProd}
          </p>
        )}

        {/* Badges inline: categoria · durata · posti */}
        {(categoriaLabel || data.durataMinuti || data.postiLimitati || data.numeroPostiLimitati) && (
          <p className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-body-s text-nero-base">
            {categoriaLabel && <span>{categoriaLabel}</span>}
            {data.durataMinuti && (
              <>
                {categoriaLabel && (
                  <span className="text-rosso-base font-bold">·</span>
                )}
                <span>{data.durataMinuti} min</span>
              </>
            )}
            {(data.numeroPostiLimitati || data.postiLimitati) && (
              <>
                {(categoriaLabel || data.durataMinuti) && (
                  <span className="text-rosso-base font-bold">·</span>
                )}
                <span className="italic text-rosso-base">
                  {data.numeroPostiLimitati
                    ? `Solo ${data.numeroPostiLimitati} posti`
                    : "Posti limitati"}
                </span>
              </>
            )}
          </p>
        )}

        {/* Prossima data in calendario */}
        {prossima && (
          <div className="mt-4 border-l-2 border-rosso-base pl-3 text-left">
            <p className="text-[0.7rem] uppercase tracking-[0.15em] text-rosso-base font-semibold">
              Prossima data
            </p>
            <p className="mt-0.5 text-body-s font-semibold text-nero-base leading-snug">
              {prossima.dataLabel}
            </p>
            {prossima.luogoLabel && (
              <p className="text-body-s text-nero-base/75 leading-snug">
                {prossima.luogoLabel}
              </p>
            )}
          </div>
        )}

        {/* Sottotitolo opzionale (nascosto se c'è la data, per stare nel biglietto) */}
        {data.sottotitolo && !prossima && (
          <p className="mt-3 text-body-s text-nero-base/70 italic line-clamp-2">
            {data.sottotitolo}
          </p>
        )}

        {/* Spacer flessibile */}
        <div className="flex-grow" />

        {/* Stella decorativa centrale */}
        <div className="flex justify-center mt-2 mb-2">
          <Stella5Punte size={14} className="text-rosso-base" />
        </div>

        {/* Linea perforata */}
        <div
          aria-hidden
          className="border-t border-dashed border-rosso-base/50 mb-3"
        />

        {/* Categoria bottom (sotto la perforata) */}
        {categoriaLabel && (
          <p className="text-[0.7rem] uppercase tracking-[0.15em] text-rosso-base font-semibold mb-3">
            {categoriaLabel.toUpperCase()}
            {data.durataMinuti && (
              <span className="ml-2">· Durata {data.durataMinuti}&apos;</span>
            )}
          </p>
        )}

        {/* CTA con reveal */}
        <div className="min-h-[110px] flex flex-col">
          {linkBiglietti ? (
            <a
              href={linkBiglietti}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "biglietto-cta inline-flex items-center justify-center gap-2 w-full h-12 px-4",
                "bg-rosso-base text-crema-base font-semibold uppercase-tracked text-body-s rounded-md",
                "transition-all duration-base hover:bg-rosso-hover hover:-translate-y-0.5",
                "focus-visible:outline-2 focus-visible:outline-rosso-hover focus-visible:outline-offset-2"
              )}
              aria-label={`Acquista il biglietto per ${data.titolo} (si apre in una nuova scheda)`}
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              <span>{ctaLabel}</span>
            </a>
          ) : !revealed ? (
            <button
              type="button"
              onClick={reveal}
              onKeyDown={handleKey}
              className={cn(
                "biglietto-cta inline-flex items-center justify-center w-full h-12 px-4",
                "bg-rosso-base text-crema-base font-semibold uppercase-tracked text-body-s rounded-md",
                "transition-all duration-base hover:bg-rosso-hover hover:-translate-y-0.5",
                "focus-visible:outline-2 focus-visible:outline-rosso-hover focus-visible:outline-offset-2"
              )}
              aria-expanded={false}
              aria-label={`${ctaLabel} per ${data.titolo}`}
            >
              {ctaLabel} →
            </button>
          ) : (
            <div className="biglietto-cta-reveal animate-biglietto-reveal">
              <BigliettoCtaContent
                modalita={modalita}
                data={data}
                onClose={reset}
              />
            </div>
          )}
        </div>

        {data.prenotazione?.noteAggiuntive && (
          <p className="mt-3 text-caption text-nero-base/65 text-center leading-snug italic">
            {data.prenotazione.noteAggiuntive}
          </p>
        )}
      </div>
    </article>
  );
}

function BigliettoCtaContent({
  modalita,
  data,
  onClose,
}: {
  modalita: ModalitaPrenotazione;
  data: BigliettoSpettacoloData;
  onClose: () => void;
}) {
  const tel = data.contatti?.telefono;
  const email = data.contatti?.email;
  const subject = encodeURIComponent(`Prenotazione ${data.titolo}`);
  const qrCodeUrl =
    data.prenotazione?.qrCode?.asset?._ref &&
    urlFor(data.prenotazione.qrCode as Parameters<typeof urlFor>[0])
      .width(360)
      .height(360)
      .fit("max")
      .url();

  const backBtn = (
    <button
      type="button"
      onClick={onClose}
      className="mt-3 inline-flex items-center justify-center gap-1.5 text-caption uppercase-tracked text-nero-base/55 hover:text-rosso-base transition-colors w-full"
      aria-label="Torna al fronte del biglietto"
    >
      <ArrowLeft className="h-3 w-3" aria-hidden />
      <span>Indietro</span>
    </button>
  );

  const opzioni = (data.opzioniPrenotazione ?? []).filter(
    (o) => o && o.tipo && (o.tipo === "botteghino" || o.valore)
  );

  if (opzioni.length > 0) {
    return (
      <>
        <div className="flex flex-col gap-2">
          {opzioni.map((opt, i) => {
            const tipo = opt.tipo;
            if (tipo === "telefono") {
              return (
                <a
                  key={i}
                  href={`tel:${pulisciTel(opt.valore)}`}
                  className="inline-flex items-center justify-center gap-2 w-full h-11 px-4 bg-rosso-base text-crema-base font-semibold uppercase-tracked text-body-s rounded-md hover:bg-rosso-hover transition-colors"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden />
                  <span>{opt.label || opt.valore || "Chiama"}</span>
                </a>
              );
            }
            if (tipo === "email") {
              return (
                <a
                  key={i}
                  href={`mailto:${opt.valore}?subject=${subject}`}
                  className="inline-flex items-center justify-center gap-2 w-full h-11 px-4 bg-transparent border border-rosso-base text-rosso-base font-semibold uppercase-tracked text-body-s rounded-md hover:bg-rosso-muted transition-colors"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden />
                  <span>{opt.label || "Scrivi"}</span>
                </a>
              );
            }
            if (tipo === "link") {
              return (
                <a
                  key={i}
                  href={opt.valore}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center justify-center gap-2 w-full h-11 px-4 bg-nero-base text-crema-base font-semibold uppercase-tracked text-body-s rounded-md hover:bg-rosso-base transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                  <span>{opt.label || "Acquista online"}</span>
                </a>
              );
            }
            // botteghino — informativo
            return (
              <div
                key={i}
                className="inline-flex items-center justify-center gap-2 w-full h-11 px-4 bg-transparent border border-dashed border-rosso-base/60 text-nero-base font-semibold uppercase-tracked text-body-s rounded-md"
              >
                <TicketIcon className="h-3.5 w-3.5 text-rosso-base" aria-hidden />
                <span>{opt.label || "Botteghino del teatro"}</span>
              </div>
            );
          })}
        </div>
        {backBtn}
      </>
    );
  }

  if (qrCodeUrl) {
    return (
      <>
        <div className="flex flex-col items-center">
          <div className="relative w-[110px] h-[110px] bg-white rounded-md p-1.5 shadow-sm">
            <Image
              src={qrCodeUrl}
              alt={`QR code biglietto ${data.titolo}`}
              fill
              sizes="110px"
              className="object-contain"
            />
          </div>
          <p className="mt-2 text-caption text-nero-base/65 text-center">
            Scansiona per acquistare
          </p>
        </div>
        {backBtn}
      </>
    );
  }

  if (modalita === "linkEsterno" && data.prenotazione?.urlBiglietti) {
    return (
      <>
        <a
          href={data.prenotazione.urlBiglietti}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center justify-center gap-2 w-full h-12 px-4 bg-nero-base text-crema-base font-semibold uppercase-tracked text-body-s rounded-md hover:bg-rosso-base transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          <span>Apri biglietteria</span>
        </a>
        {backBtn}
      </>
    );
  }

  if (modalita === "emailTelefono") {
    return (
      <>
        <div className="flex flex-col gap-2">
          {tel && (
            <a
              href={`tel:${pulisciTel(tel)}`}
              className="inline-flex items-center justify-center gap-2 w-full h-11 px-4 bg-rosso-base text-crema-base font-semibold uppercase-tracked text-body-s rounded-md hover:bg-rosso-hover transition-colors"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden />
              <span>{tel}</span>
            </a>
          )}
          {email && (
            <a
              href={`mailto:${email}?subject=${subject}`}
              className="inline-flex items-center justify-center gap-2 w-full h-11 px-4 bg-transparent border border-rosso-base text-rosso-base font-semibold uppercase-tracked text-body-s rounded-md hover:bg-rosso-muted transition-colors"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden />
              <span>Scrivi</span>
            </a>
          )}
          {!tel && !email && (
            <Link
              href="/contatti"
              className="inline-flex items-center justify-center w-full h-11 px-4 bg-rosso-base text-crema-base font-semibold uppercase-tracked text-body-s rounded-md hover:bg-rosso-hover transition-colors"
            >
              Vai ai contatti
            </Link>
          )}
        </div>
        {backBtn}
      </>
    );
  }

  if (modalita === "ingressoLibero") {
    return (
      <>
        <div className="flex flex-col items-center text-center px-2">
          <p className="font-display text-h4 text-rosso-base leading-tight">
            Ingresso libero
          </p>
          <p className="mt-2 text-caption text-nero-base/65">
            Presentati direttamente al luogo dello spettacolo.
          </p>
        </div>
        {backBtn}
      </>
    );
  }

  if (modalita === "botteghino") {
    return (
      <>
        <div className="flex flex-col items-center text-center px-2">
          <p className="font-display text-h4 text-nero-base leading-tight">
            Biglietto al teatro
          </p>
          <p className="mt-2 text-caption text-nero-base/65">
            Acquista il biglietto direttamente al botteghino del teatro.
          </p>
        </div>
        {backBtn}
      </>
    );
  }

  return (
    <>
      <Link
        href="/contatti"
        className="inline-flex items-center justify-center gap-2 w-full h-12 px-4 bg-rosso-base text-crema-base font-semibold uppercase-tracked text-body-s rounded-md hover:bg-rosso-hover transition-colors"
      >
        <Mail className="h-3.5 w-3.5" aria-hidden />
        <span>Scrivici</span>
      </Link>
      <p className="mt-3 text-caption text-nero-base/65 text-center leading-snug">
        Le modalità di prenotazione cambiano in base al teatro ospitante.
      </p>
      {backBtn}
    </>
  );
}

function PerforazioniOrizzontali({ position }: { position: "top" | "bottom" }) {
  return (
    <div
      aria-hidden
      className={cn(
        "absolute left-5 right-5 flex justify-between items-center pointer-events-none z-[2]",
        position === "top" ? "top-2.5" : "bottom-2.5"
      )}
    >
      {Array.from({ length: 14 }).map((_, i) => (
        <span
          key={i}
          className="w-1 h-1 rounded-full bg-rosso-base/30"
        />
      ))}
    </div>
  );
}

export default BigliettoSpettacolo;
