
import { useState, useRef, useEffect, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  AudioLines,
  Bot,
  BrainCircuit,
  Command,
  Cpu,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Mic,
  Plus,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Zap,
  Volume2,
  Pause,
  Play
} from "lucide-react";
import "./App.css";

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
};
type RecognitionEvent = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

type BrowserRecognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type RecognitionConstructor = new () => BrowserRecognition;

type SpeechWindow = Window & {
  SpeechRecognition?: RecognitionConstructor;
  webkitSpeechRecognition?: RecognitionConstructor;
};
const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Assistant", icon: MessageSquare },
  { label: "Knowledge", icon: BrainCircuit },
  { label: "Documents", icon: FileText },
];

function App() {
  const [activePage, setActivePage] = useState("Assistant");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | number | null>(null);
const [isSpeechPaused, setIsSpeechPaused] = useState(false);

const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
const speechRequestRef = useRef(0);
  const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState("");
  const [voiceLanguage, setVoiceLanguage] = useState("tr-TR");
const [isListening, setIsListening] = useState(false);
const recognitionRef = useRef<BrowserRecognition | null>(null);

const chatMessagesRef = useRef<HTMLDivElement | null>(null);
useEffect(() => {
  const chatContainer = chatMessagesRef.current;

  if (!chatContainer) return;

  chatContainer.scrollTo({
    top: chatContainer.scrollHeight,
    behavior: "smooth",
  });
}, [messages, isLoading]);


 
async function handleSend(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const text = input.trim();

  if (!text || isLoading) return;

  const userMessage: ChatMessage = {
    id: Date.now(),
    role: "user",
    text,
  };

  // Show the user's message immediately.
  setMessages((current) => [...current, userMessage]);
  setInput("");
  setError("");
  setIsLoading(true);

  try {
    const conversation = [...messages, userMessage]
      .slice(-20)
      .map((message) => ({
        role: message.role,
        content: message.text,
      }));

    const response = await fetch("http://127.0.0.1:8000/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: conversation,
      }),
    });

    const data: {
      reply?: string;
      detail?: string;
    } = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "AI request failed.");
    }

    if (!data.reply) {
      throw new Error("NOVA returned an empty response.");
    }

    setMessages((current) => [
      ...current,
      {
        id: Date.now(),
        role: "assistant",
        text: data.reply!,
      },
    ]);
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Could not connect to NOVA AI."
    );
  } finally {
    setIsLoading(false);
  }
}

function startListening() {
  if (isListening) {
    recognitionRef.current?.stop();
    return;
  }

  const speechWindow = window as SpeechWindow;
  const Recognition =
    speechWindow.SpeechRecognition ||
    speechWindow.webkitSpeechRecognition;

  if (!Recognition) {
    setError("Ses tanıma desteklenmiyor. Chrome veya Edge ile dene.");
    return;
  }

  setError("");

  const recognition = new Recognition();

  recognition.lang = voiceLanguage;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const transcript = event.results[0]?.[0]?.transcript?.trim();

    if (transcript) {
      setInput((current) =>
        current ? `${current} ${transcript}` : transcript
      );
    }
  };

  recognition.onerror = (event) => {
    const errorMessages: Record<string, string> = {
      "not-allowed": "Mikrofon izni verilmedi. Tarayıcı ayarlarını kontrol et.",
      "no-speech": "Ses algılanamadı. Tekrar deneyebilirsin.",
      "network": "Ses tanıma servisine bağlanılamadı.",
      "audio-capture": "Mikrofon bulunamadı veya kullanılamıyor.",
    };

    setError(
      errorMessages[event.error] ||
      `Ses tanıma hatası: ${event.error}`
    );

    setIsListening(false);
  };

  recognition.onend = () => {
    setIsListening(false);
  };

  recognitionRef.current = recognition;
  setIsListening(true);

  try {
    recognition.start();
  } catch {
    setIsListening(false);
    setError("Mikrofon başlatılamadı. Tekrar deneyebilirsin.");
  }
}




async function speakText(text: string) {
  if (!("speechSynthesis" in window)) {
    setError("This browser does not support speech.");
    return;
  }

  setError("");

  const cleanText = text
    .replace(/https?:\/\/\S+/g, " ")
    .replace(
      /[\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F\u200D\u20E3\u{1F1E6}-\u{1F1FF}]/gu,
      " "
    )
    .replace(/[*_~`#>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleanText) {
    setError("There is no readable text to speak.");
    return;
  }

  const hasTurkishCharacters = /[çğıöşüİÇĞÖŞÜ]/.test(cleanText);
  const language = hasTurkishCharacters ? "tr-TR" : voiceLanguage;

  const synth = window.speechSynthesis;

  // Wait for Chrome to load its available voices.
  const voices = await new Promise<SpeechSynthesisVoice[]>((resolve) => {
    let finished = false;
    let timeoutId: number;

    const cleanup = () => {
      synth.removeEventListener("voiceschanged", checkVoices);
      window.clearTimeout(timeoutId);
    };

    const checkVoices = () => {
      const availableVoices = synth.getVoices();

      if (availableVoices.length > 0 && !finished) {
        finished = true;
        cleanup();
        resolve(availableVoices);
      }
    };

    synth.addEventListener("voiceschanged", checkVoices);

    timeoutId = window.setTimeout(() => {
      if (!finished) {
        finished = true;
        cleanup();
        resolve(synth.getVoices());
      }
    }, 5000);

    checkVoices();
  });

  const languageCode = language.split("-")[0].toLowerCase();

  const matchingVoice =
    voices.find(
      (voice) => voice.lang.toLowerCase() === language.toLowerCase()
    ) ||
    voices.find(
      (voice) => voice.lang.toLowerCase().startsWith(languageCode)
    );

  if (!matchingVoice) {
    setError(
      `No installed voice found for ${language}. Check browser voice settings.`
    );
    return;
  }

  const utterance = new SpeechSynthesisUtterance(cleanText);

  utterance.lang = matchingVoice.lang;
  utterance.voice = matchingVoice;
  utterance.rate = 1;
  utterance.pitch = 1;

  synth.cancel();
  synth.speak(utterance);
}
const toggleSpeak = async (
  text: string,
  messageId: string | number
) => {
  const synth = window.speechSynthesis;

  if (!synth) {
    console.error("Tarayıcı sesli okumayı desteklemiyor.");
    return;
  }

  // Aynı mesaj okunuyorsa duraklat veya devam ettir
 if (speakingMessageId === messageId) {
  if (isSpeechPaused) {
    synth.resume();

    window.setTimeout(() => {
      if (synth.speaking && !synth.paused) {
        setIsSpeechPaused(false);
      }
    }, 100);

  } else if (synth.speaking) {
    synth.pause();
    setIsSpeechPaused(true);
  }

  return;
}

  // Önceki sesli okumayı durdur
  speechRequestRef.current += 1;
  const currentRequest = speechRequestRef.current;

  synth.cancel();

  utteranceRef.current = null;
  setSpeakingMessageId(null);
  setIsSpeechPaused(false);

  // Boş metni okuma
  const cleanText = text
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*_`#]/g, "")
    .trim();

  if (!cleanText) return;

  // Tarayıcı seslerini yükle
  let voices = synth.getVoices();

  if (voices.length === 0) {
    await new Promise<void>((resolve) => {
      const timeout = window.setTimeout(resolve, 3000);

      const handleVoicesChanged = () => {
        window.clearTimeout(timeout);
        synth.removeEventListener("voiceschanged", handleVoicesChanged);
        resolve();
      };

      synth.addEventListener("voiceschanged", handleVoicesChanged);
    });

    voices = synth.getVoices();
  }

  // Bekleme sırasında başka mesaja basılmışsa eski isteği iptal et
  if (currentRequest !== speechRequestRef.current) return;

  const turkishWords =
  /\b(ve|bir|bu|şu|için|nasıl|merhaba|evet|hayır|ben|sen|ile|çok|değil|var|yok|nedir|teşekkürler)\b/i;

const hasTurkishCharacters = /[çğıöşüÇĞİÖŞÜ]/.test(cleanText);

const isTurkish = hasTurkishCharacters || turkishWords.test(cleanText);

const language = isTurkish ? "tr-TR" : "en-US";
  const selectedVoice =
    voices.find((voice) => voice.lang.toLowerCase() === language.toLowerCase()) ||
    voices.find((voice) =>
      voice.lang.toLowerCase().startsWith(language.slice(0, 2).toLowerCase())
    );

  const utterance = new SpeechSynthesisUtterance(cleanText);

  utterance.lang = language;
  utterance.rate = 1;
  utterance.pitch = 1;

  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  utterance.onend = () => {
    if (utteranceRef.current === utterance) {
      utteranceRef.current = null;
      setSpeakingMessageId(null);
      setIsSpeechPaused(false);
    }
  };

  utterance.onerror = () => {
    if (utteranceRef.current === utterance) {
      utteranceRef.current = null;
      setSpeakingMessageId(null);
      setIsSpeechPaused(false);
    }
  };

  utteranceRef.current = utterance;

  setSpeakingMessageId(messageId);
  setIsSpeechPaused(false);

  synth.speak(utterance);
};


  return (
    <div className="app-shell">
      {/* LEFT SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Sparkles size={22} />
          </div>
          <div>
            <h1>NOVA<span>AI</span></h1>
            <p>PERSONAL INTELLIGENCE</p>
          </div>
        </div>

        <button
          className="new-chat-button"
          onClick={() => setMessages([])}
        >
          <Plus size={17} />
          New conversation
          <Command size={14} className="command-icon" />
        </button>

        <p className="nav-heading">WORKSPACE</p>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`nav-item ${
                  activePage === item.label ? "active" : ""
                }`}
                onClick={() => setActivePage(item.label)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {activePage === item.label && (
                  <span className="active-dot" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="connection-card">
            <div className="connection-title">
              <span className="status-dot" />
              SYSTEM STATUS
            </div>
            <strong>Interface online</strong>
            <p>NOVA core is ready for setup.</p>
          </div>

          <button className="profile-button">
            <div className="profile-avatar">N</div>
            <div className="profile-info">
              <strong>NOVA Workspace</strong>
              <span>Personal edition</span>
            </div>
            <Settings2 size={17} />
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            WORKSPACE <span>/</span>
            <strong>{activePage.toUpperCase()}</strong>
          </div>

          <div className="topbar-right">
            <div className="local-badge">
              <span className="status-dot" />
              LOCAL ENVIRONMENT
            </div>
            <button className="icon-button" aria-label="Settings">
              <Settings2 size={19} />
            </button>
          </div>
        </header>

        <section className="main-stage">
          <div className="welcome-section">
            <motion.div
              className="eyebrow"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Sparkles size={14} />
              YOUR PERSONAL AI ASSISTANT
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              Intelligence, <span>reimagined.</span>
            </motion.h2>

            <p className="welcome-description">
              A new way to interact with your digital world.
              <br />
              Welcome to NOVA AI.
            </p>
          </div>

          {/* HOLOGRAPHIC CORE */}
          <motion.div
            className="core-container"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <div className="core-orbit orbit-one" />
            <div className="core-orbit orbit-two" />
            <div className="core-orbit orbit-three" />

            <motion.div
              className="core-glow"
              animate={{
                scale: [1, 1.08, 1],
                opacity: [0.65, 1, 0.65],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            <motion.div
              className="core-sphere"
              animate={{ rotate: 360 }}
              transition={{
                duration: 35,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <div className="sphere-line sphere-line-one" />
              <div className="sphere-line sphere-line-two" />
              <div className="sphere-line sphere-line-three" />
            </motion.div>

            <div className="core-center">
              <Sparkles size={34} />
            </div>

            <div className="core-label">
              <span className="status-dot" />
              NOVA CORE
            </div>
          </motion.div>

          <div className="core-caption">
            <AudioLines size={16} />
            <span>AWAITING YOUR INSTRUCTIONS</span>
          </div>

          {/* CHAT MESSAGES */}
          {messages.length > 0 && (
            <div className="chat-messages" ref={chatMessagesRef}>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`message ${
                    message.role === "user" ? "user-message" : "ai-message"
                  }`}
                >
                  <div className="message-header">
  <strong>
    {message.role === "user" ? "YOU" : "NOVA"}
  </strong>

  {message.role === "assistant" && (
    <button
  type="button"
  className="speak-button"
  onClick={() => toggleSpeak(message.text, message.id)}
  aria-label={
    speakingMessageId === message.id
      ? isSpeechPaused
        ? "Continue reading"
        : "Pause reading"
      : "Read aloud"
  }
  title={
    speakingMessageId === message.id
      ? isSpeechPaused
        ? "Continue"
        : "Pause"
      : "Read aloud"
  }
>
  {speakingMessageId === message.id ? (
    isSpeechPaused ? (
      <Play size={15} />
    ) : (
      <Pause size={15} />
    )
  ) : (
    <Volume2 size={15} />
  )}
</button>
  )}
</div>

<p dir="auto">{message.text}</p>
                </div>
              ))}
              {isLoading && (
  <div className="message ai-message">
    <strong>NOVA</strong>
    <p>Thinking...</p>
  </div>
)}
            </div>
          )}
          {error && (
  <div className="chat-error" role="alert">
    {error}
  </div>
)}

          {/* QUICK PROMPTS */}
          <div className="quick-prompts">
            <button onClick={() => setInput("What can you do?")}>
              <Zap size={15} /> Explore capabilities
            </button>
            <button onClick={() => setInput("Help me organize my day.")}>
              <LayoutDashboard size={15} /> Organize my day
            </button>
            <button onClick={() => setInput("Analyze a document.")}>
              <FileText size={15} /> Analyze a document
            </button>
          </div>
          <div className="voice-controls">

  {isListening && (
    <span className="listening-label">Listening...</span>
  )}
</div>
          {/* CHAT INPUT */}
          <form className="chat-input-container" onSubmit={handleSend}>
            <input
            dir="auto"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Message NOVA AI..."
              aria-label="Message NOVA AI"
            />

            <button
  type="button"
  className={`input-icon-button ${isListening ? "listening" : ""}`}
  aria-label={isListening ? "Stop listening" : "Start voice input"}
  aria-pressed={isListening}
  title={isListening ? "Stop listening" : "Speak to NOVA"}
  onClick={startListening}
>
  <Mic size={19} />
</button>

            <button
  type="submit"
  className="send-button"
  aria-label="Send message"
  disabled={isLoading}
>
              <Send size={18} />
            </button>
          </form>

          <p className="input-disclaimer">
            <ShieldCheck size={13} />
            NOVA AI is currently running in interface preview mode.
          </p>
        </section>

        <footer className="main-footer">
          <span>NOVA AI <span className="footer-divider">/</span> VERSION 0.1.0</span>
          <span>BUILT FOR THE FUTURE <ArrowUpRight size={13} /></span>
        </footer>
      </main>

      {/* RIGHT PANEL */}
      <aside className="insights-panel">
        <div className="panel-heading">
          <div>
            <p>CONTROL CENTER</p>
            <h3>System overview</h3>
          </div>
          <Activity size={19} />
        </div>

        <div className="system-card">
          <div className="system-card-top">
            <span>CORE STATUS</span>
            <span className="status-pill">READY</span>
          </div>
          <div className="system-card-icon">
            <Bot size={25} />
          </div>
          <h4>NOVA Interface</h4>
          <p>Visual interface is running successfully.</p>
          <div className="progress-track">
            <div className="progress-fill" />
          </div>
          <span className="progress-caption">UI INITIALIZED</span>
        </div>

        <div className="panel-section">
          <div className="section-heading">
            <h4>Components</h4>
            <span>03</span>
          </div>

          <div className="component-row">
            <div className="component-icon"><Cpu size={17} /></div>
            <div>
              <strong>Frontend</strong>
              <span>React + TypeScript</span>
            </div>
            <span className="tiny-status" />
          </div>

          <div className="component-row">
            <div className="component-icon"><BrainCircuit size={17} /></div>
            <div>
              <strong>AI Engine</strong>
              <span>Not connected</span>
            </div>
            <span className="tiny-status offline" />
          </div>

          <div className="component-row">
            <div className="component-icon"><AudioLines size={17} /></div>
            <div>
              <strong>Voice system</strong>
              <span>Coming soon</span>
            </div>
            <span className="tiny-status offline" />
          </div>
        </div>

        <div className="panel-section next-step-card">
          <div className="next-step-icon">
            <Sparkles size={18} />
          </div>
          <span>UP NEXT</span>
          <h4>Connect the intelligence.</h4>
          <p>Prepare the local AI engine and bring NOVA to life.</p>
          <ArrowUpRight size={17} className="next-arrow" />
        </div>

        <div className="privacy-note">
          <ShieldCheck size={17} />
          <div>
            <strong>Privacy first</strong>
            <p>Local-first architecture planned.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default App;
