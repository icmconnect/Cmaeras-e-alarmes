"use client";

import { useEffect, useRef, useState } from "react";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export default function FloredoPage() {
  const [status, setStatus] = useState("Toque e fale comigo.");
  const [heard, setHeard] = useState("");
  const [reply, setReply] = useState("");
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [wakeMode, setWakeMode] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null);
  const recognitionRef = useRef<Recognition | null>(null);
  const wakeRef = useRef(false);
  const busyRef = useRef(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => undefined);
    }
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPrompt);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      wakeRef.current = false;
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  function speak(value: string) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(value);
    utterance.lang = "pt-BR";
    utterance.rate = 1.05;
    window.speechSynthesis.speak(utterance);
  }

  async function ask(message: string) {
    const clean = message.replace(/^\s*(ei\s+)?floredo[,.!?\s]*/i, "").trim() || "Oi";
    setHeard(clean);
    setReply("");
    setStatus("Pensando...");
    busyRef.current = true;
    try {
      const response = await fetch("/api/floredo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean }),
      });
      const data = await response.json().catch(() => ({}));
      const answer = data.reply || data.error || "Não consegui responder agora.";
      setReply(answer);
      setStatus(response.ok ? "Pronto. Toque para falar de novo." : "Falta ligar o cérebro.");
      speak(answer);
    } catch {
      const answer = "Sem conexão com o servidor do Floredo.";
      setReply(answer);
      setStatus(answer);
      speak(answer);
    } finally {
      busyRef.current = false;
    }
  }

  function recognition(): Recognition | null {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setStatus("Este navegador não reconhece voz. Use o Chrome ou escreva abaixo.");
      return null;
    }
    const instance: Recognition = new SpeechRecognition();
    instance.lang = "pt-BR";
    instance.interimResults = false;
    instance.continuous = false;
    return instance;
  }

  function listenOnce() {
    if (busyRef.current) return;
    const instance = recognition();
    if (!instance) return;
    recognitionRef.current = instance;
    setListening(true);
    setStatus("Ouvindo... fale agora.");
    instance.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) void ask(transcript);
    };
    instance.onerror = () => setStatus("Não ouvi direito. Toque e tente de novo.");
    instance.onend = () => setListening(false);
    instance.start();
  }

  function listenForWakeWord() {
    if (!wakeRef.current || busyRef.current) return;
    const instance = recognition();
    if (!instance) {
      wakeRef.current = false;
      setWakeMode(false);
      return;
    }
    recognitionRef.current = instance;
    setListening(true);
    setStatus('Ouvindo "Floredo"... mantenha esta tela aberta.');
    instance.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim() || "";
      if (/floredo/i.test(transcript)) {
        wakeRef.current = false;
        setWakeMode(false);
        void ask(transcript);
      }
    };
    instance.onerror = () => undefined;
    instance.onend = () => {
      setListening(false);
      if (wakeRef.current) window.setTimeout(listenForWakeWord, 350);
    };
    try {
      instance.start();
    } catch {
      if (wakeRef.current) window.setTimeout(listenForWakeWord, 700);
    }
  }

  function toggleWakeMode() {
    if (wakeMode) {
      wakeRef.current = false;
      setWakeMode(false);
      recognitionRef.current?.stop();
      setStatus("Escuta desligada.");
      return;
    }
    wakeRef.current = true;
    setWakeMode(true);
    listenForWakeWord();
  }

  async function install() {
    if (!installPrompt) {
      setStatus("No Chrome: menu ⋮ → Instalar app / Adicionar à tela inicial.");
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") setInstallPrompt(null);
  }

  return (
    <main className="min-h-dvh bg-[#071426] px-5 py-8 text-white">
      <section className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-md flex-col items-center justify-center text-center">
        <img src="/floredo-icon.svg" alt="Floredo" className="mb-6 h-24 w-24 rounded-[28px] shadow-2xl" />
        <h1 className="text-5xl font-black tracking-tight">Floredo</h1>
        <p className="mt-3 min-h-6 text-base text-blue-100">{status}</p>

        <button
          type="button"
          onClick={listenOnce}
          disabled={listening || wakeMode}
          className="mt-9 flex h-36 w-36 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-600 text-6xl shadow-[0_0_55px_rgba(255,107,53,.45)] transition active:scale-95 disabled:opacity-60"
          aria-label="Chamar Floredo por voz"
        >
          🎙️
        </button>
        <p className="mt-4 font-bold">Chamar Floredo</p>

        <button
          type="button"
          onClick={toggleWakeMode}
          className="mt-6 rounded-full border border-white/25 px-5 py-3 font-bold"
        >
          {wakeMode ? "Parar de ouvir" : 'Ouvir "Floredo" nesta tela'}
        </button>
        <button type="button" onClick={install} className="mt-3 rounded-full bg-white px-5 py-3 font-bold text-[#071426]">
          Instalar no celular
        </button>

        {heard && <p className="mt-8 w-full rounded-2xl bg-white/10 p-4 text-left"><b>Você:</b> {heard}</p>}
        {reply && <p className="mt-3 w-full rounded-2xl bg-blue-500/20 p-4 text-left"><b>Floredo:</b> {reply}</p>}

        <form
          className="mt-8 flex w-full gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (text.trim()) {
              void ask(text);
              setText("");
            }
          }}
        >
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Ou escreva aqui"
            className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3 outline-none placeholder:text-blue-200"
          />
          <button className="rounded-full bg-orange-500 px-5 py-3 font-bold" type="submit">Enviar</button>
        </form>
        <p className="mt-5 text-xs text-blue-200">Acesso protegido pelo login do Floredo.</p>
      </section>
    </main>
  );
}
