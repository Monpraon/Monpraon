import { useMemo, useState } from "react";
import { computeChart, ELEMENTS, type Chart, type Element } from "./bazi";
import { CITIES, type City } from "./cities";
import {
  answerCustom,
  answerFor,
  DAY_MASTERS,
  ELEMENT_INFO,
  POPULAR_QUESTIONS,
  type Answer,
  type Theme,
} from "./interpret";

type Stage = "hero" | "form" | "chart" | "choose" | "popular" | "ask" | "answer";

export default function App() {
  const [stage, setStage] = useState<Stage>("hero");
  const [chart, setChart] = useState<Chart | null>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);

  return (
    <div className="app">
      <header className="brand">
        <img src="/compass.svg" alt="" />
        <span>Bazi Compass</span>
        <small style={{ marginLeft: "auto" }}>八字</small>
      </header>

      {stage === "hero" && <Hero onStart={() => setStage("form")} />}

      {stage === "form" && (
        <BirthForm
          onBack={() => setStage("hero")}
          onDone={(c) => {
            setChart(c);
            setStage("chart");
          }}
        />
      )}

      {stage === "chart" && chart && (
        <ChartView chart={chart} onContinue={() => setStage("choose")} onRedo={() => setStage("form")} />
      )}

      {stage === "choose" && (
        <Choose
          onBack={() => setStage("chart")}
          onPopular={() => setStage("popular")}
          onAsk={() => setStage("ask")}
        />
      )}

      {stage === "popular" && chart && (
        <PopularView
          onBack={() => setStage("choose")}
          onPick={(theme) => {
            setAnswer(answerFor(theme, chart));
            setStage("answer");
          }}
        />
      )}

      {stage === "ask" && chart && (
        <AskView
          onBack={() => setStage("choose")}
          onAsk={(text) => {
            setAnswer(answerCustom(text, chart));
            setStage("answer");
          }}
        />
      )}

      {stage === "answer" && answer && (
        <AnswerView
          answer={answer}
          onAnother={() => setStage("choose")}
          onRestart={() => setStage("hero")}
        />
      )}

      <Footer />
    </div>
  );
}

/* ----------------------------- Hero ----------------------------- */
function Hero({ onStart }: { onStart: () => void }) {
  return (
    <section className="hero fade-in">
      <div className="eyebrow">Ancient Chinese astrology · made for now</div>
      <div className="orbit">
        <div className="ring" />
        <div className="ring r2" />
        <div className="core">🧭</div>
      </div>
      <h1>
        Your <em>Four Pillars</em>,<br />decoded for real life.
      </h1>
      <p>
        Bazi is a 2,000-year-old map of who you are, read from your exact moment of birth. No vague
        sun-sign vibes — just a grounded mirror for the things you're actually unsure about.
      </p>
      <button className="btn" onClick={onStart}>
        Read my chart →
      </button>
      <div className="trust">
        <span>🔒 Stays on your device</span>
        <span>⚡ Takes 30 seconds</span>
        <span>🌍 Any city, any timezone</span>
      </div>
    </section>
  );
}

/* ----------------------------- Birth form ----------------------------- */
function BirthForm({ onBack, onDone }: { onBack: () => void; onDone: (c: Chart) => void }) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [unknownTime, setUnknownTime] = useState(false);
  const [city, setCity] = useState<City | null>(null);
  const [solar, setSolar] = useState(true);
  const [error, setError] = useState("");

  const submit = () => {
    setError("");
    if (!date) return setError("Pick your birth date to continue.");
    if (!city) return setError("Choose your birth city so we can read the sky correctly.");
    const [y, m, d] = date.split("-").map(Number);
    let hour = 12;
    let minute = 0;
    if (!unknownTime) {
      if (!time) return setError("Add your birth time, or tick \"I don't know my time\".");
      [hour, minute] = time.split(":").map(Number);
    }
    try {
      const c = computeChart({
        year: y,
        month: m,
        day: d,
        hour,
        minute,
        longitude: city.lon,
        timezoneOffset: city.tz,
        applySolarCorrection: solar && !unknownTime,
      });
      onDone(c);
    } catch {
      setError("Something went off with that date — double-check and try again.");
    }
  };

  return (
    <section className="fade-in">
      <button className="back" onClick={onBack}>
        ← back
      </button>
      <div className="panel">
        <h2 className="section-title">When & where you began</h2>
        <p className="section-sub">
          Bazi is precise — the hour and the city genuinely change your chart. Use local clock time at
          your birthplace.
        </p>

        <div className="field">
          <label>Birth date</label>
          <input
            type="date"
            value={date}
            min="1920-01-01"
            max="2025-12-31"
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="field">
          <label>Birth time</label>
          <input
            type="time"
            value={time}
            disabled={unknownTime}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>

        <label className="toggle">
          <input
            type="checkbox"
            checked={unknownTime}
            onChange={(e) => setUnknownTime(e.target.checked)}
          />
          <span>
            <span className="t-title">I don't know my exact time</span>
            <br />
            <span className="t-sub">
              We'll read your chart at noon. Everything except the Hour Pillar stays accurate.
            </span>
          </span>
        </label>

        <div className="field">
          <label>Birth city</label>
          <CitySelect value={city} onChange={setCity} />
        </div>

        <label className="toggle">
          <input
            type="checkbox"
            checked={solar}
            disabled={unknownTime}
            onChange={(e) => setSolar(e.target.checked)}
          />
          <span>
            <span className="t-title">Use true solar time (recommended)</span>
            <br />
            <span className="t-sub">
              Adjusts for your city's longitude so the Hour Pillar matches the real sun, not the clock.
            </span>
          </span>
        </label>

        {error && <p className="error">{error}</p>}

        <button className="btn block" onClick={submit} style={{ marginTop: 6 }}>
          Reveal my Four Pillars
        </button>
        <p className="note">
          🔒 Nothing is uploaded or saved — your chart is calculated right here in your browser.
        </p>
      </div>
    </section>
  );
}

function CitySelect({ value, onChange }: { value: City | null; onChange: (c: City) => void }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CITIES.slice(0, 8);
    return CITIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q),
    ).slice(0, 8);
  }, [query]);

  return (
    <div className="combo">
      <input
        type="text"
        placeholder="Search a city — e.g. London, Tokyo, São Paulo"
        value={open ? query : value ? `${value.name}, ${value.country}` : query}
        onFocus={() => {
          setOpen(true);
          setQuery("");
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {open && matches.length > 0 && (
        <div className="combo-list">
          {matches.map((c) => (
            <button
              key={`${c.name}-${c.country}`}
              className={value === c ? "active" : ""}
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(c);
                setOpen(false);
              }}
            >
              <span>{c.name}</span>
              <small>{c.country}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ----------------------------- Chart view ----------------------------- */
function ElementTag({ el }: { el: Element }) {
  const info = ELEMENT_INFO[el];
  return (
    <span
      className="el-tag"
      style={{ background: `${info.color}22`, color: info.color, border: `1px solid ${info.color}55` }}
    >
      {info.emoji} {el}
    </span>
  );
}

function ChartView({
  chart,
  onContinue,
  onRedo,
}: {
  chart: Chart;
  onContinue: () => void;
  onRedo: () => void;
}) {
  const dm = DAY_MASTERS[chart.dayMaster.cn];
  const total = ELEMENTS.reduce((s, e) => s + chart.elementCounts[e], 0) || 1;

  return (
    <section className="fade-in">
      <button className="back" onClick={onRedo}>
        ← edit birth details
      </button>

      <div className="panel">
        <div className="chart-head">
          <div className="zodiac-emoji">{chart.zodiacEmoji}</div>
          <h2>
            {dm.archetype} {dm.emoji}
          </h2>
          <div className="dm-vibe">{dm.vibe}</div>
          <div className="dm-meta">
            Year of the {chart.zodiac} · Day Master {chart.dayMaster.cn} {chart.dayMaster.pinyin}
            {chart.correctionMinutes !== 0 && (
              <>
                {" "}
                · solar-time adjusted {chart.correctionMinutes > 0 ? "+" : ""}
                {chart.correctionMinutes} min
              </>
            )}
          </div>
        </div>

        <div className="pillars">
          {chart.pillars.map((p) => (
            <div key={p.label} className={`pillar ${p.label === "Day" ? "day" : ""}`}>
              <div className="p-label">{p.label}</div>
              <div className="glyph">
                {p.stem.cn}
                {p.branch.cn}
                <span className="py">
                  {p.stem.pinyin} {p.branch.pinyin}
                </span>
              </div>
              <ElementTag el={p.stem.element} />
            </div>
          ))}
        </div>
        <p className="note" style={{ textAlign: "center" }}>
          The <b style={{ color: "var(--gold)" }}>Day Pillar</b> is you. The others are your roots,
          your stage, and your timing.
        </p>

        <div className="dm-card">
          <div className="dm-archetype">
            You are {dm.archetype} {dm.emoji}
          </div>
          <p>{dm.energy}</p>
          <div className="tags">
            {dm.strengths.map((s) => (
              <span key={s} className="tag">
                ✦ {s}
              </span>
            ))}
          </div>
        </div>

        <div className="balance">
          <h3 className="section-title" style={{ fontSize: "1.15rem", marginTop: 20 }}>
            Your Five Elements
          </h3>
          <p className="section-sub" style={{ marginBottom: 14 }}>
            Strongest: <b style={{ color: ELEMENT_INFO[chart.dominant].color }}>{chart.dominant}</b> ·
            lightest: <b style={{ color: ELEMENT_INFO[chart.weakest].color }}>{chart.weakest}</b>
            {chart.missing.length > 0 && <> · missing: {chart.missing.join(", ")}</>}
          </p>
          {ELEMENTS.map((e) => {
            const info = ELEMENT_INFO[e];
            const pct = Math.round((chart.elementCounts[e] / total) * 100);
            return (
              <div className="bar-row" key={e}>
                <span className="bar-label">
                  {info.emoji} {e}
                </span>
                <span className="bar-track">
                  <span
                    className="bar-fill"
                    style={{ width: `${Math.max(pct, 3)}%`, background: info.color }}
                  />
                </span>
                <span className="bar-val">{pct}%</span>
              </div>
            );
          })}
        </div>

        <button className="btn block" style={{ marginTop: 22 }} onClick={onContinue}>
          What do you want to know? →
        </button>
      </div>
    </section>
  );
}

/* ----------------------------- Choose ----------------------------- */
function Choose({
  onBack,
  onPopular,
  onAsk,
}: {
  onBack: () => void;
  onPopular: () => void;
  onAsk: () => void;
}) {
  return (
    <section className="fade-in">
      <button className="back" onClick={onBack}>
        ← back to my chart
      </button>
      <div className="panel">
        <h2 className="section-title">Where should we look?</h2>
        <p className="section-sub">
          Your chart can speak to almost anything. Start with what most people ask, or go straight to
          what's on your mind.
        </p>
        <div className="choice-grid">
          <button className="choice-card" onClick={onPopular}>
            <div className="ic">✨</div>
            <h3>Popular questions</h3>
            <p>The big ones — career, love, money, belonging, feeling behind.</p>
          </button>
          <button className="choice-card" onClick={onAsk}>
            <div className="ic">💬</div>
            <h3>Ask your own</h3>
            <p>Type whatever's actually keeping you up at night.</p>
          </button>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- Popular ----------------------------- */
function PopularView({ onBack, onPick }: { onBack: () => void; onPick: (t: Theme) => void }) {
  return (
    <section className="fade-in">
      <button className="back" onClick={onBack}>
        ← back
      </button>
      <div className="panel">
        <h2 className="section-title">What people ask most</h2>
        <p className="section-sub">Tap a theme — your answer is read straight from your chart.</p>
        <div className="q-grid">
          {POPULAR_QUESTIONS.map((q) => (
            <button key={q.id} className="q-card" onClick={() => onPick(q.id)}>
              <div className="ic">{q.emoji}</div>
              <div className="q-label">{q.label}</div>
              <div className="q-prompt">{q.prompt}</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- Ask your own ----------------------------- */
const SUGGESTIONS = [
  "Should I move back home or stay?",
  "Why do I feel so behind everyone?",
  "Is this relationship right for me?",
  "What career actually fits me?",
  "How do I stop feeling so anxious?",
];

function AskView({ onBack, onAsk }: { onBack: () => void; onAsk: (t: string) => void }) {
  const [text, setText] = useState("");
  return (
    <section className="fade-in">
      <button className="back" onClick={onBack}>
        ← back
      </button>
      <div className="panel">
        <h2 className="section-title">Ask your chart anything</h2>
        <p className="section-sub">
          Write it like you'd text a wise friend. We'll read it through your Four Pillars.
        </p>
        <div className="ask-box">
          <textarea
            value={text}
            placeholder="e.g. I just moved to a new city for work and I feel completely lost. What should I focus on?"
            onChange={(e) => setText(e.target.value)}
          />
          <div className="chips">
            {SUGGESTIONS.map((s) => (
              <button key={s} className="chip" onClick={() => setText(s)}>
                {s}
              </button>
            ))}
          </div>
          <button className="btn block" disabled={text.trim().length < 3} onClick={() => onAsk(text)}>
            Read my chart on this →
          </button>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- Answer ----------------------------- */
function AnswerView({
  answer,
  onAnother,
  onRestart,
}: {
  answer: Answer;
  onAnother: () => void;
  onRestart: () => void;
}) {
  return (
    <section className="fade-in">
      <button className="back" onClick={onAnother}>
        ← ask something else
      </button>
      <div className="panel">
        <h2 className="answer-headline">{answer.headline}</h2>
        {answer.sections.map((s) => (
          <div className="ans-section" key={s.heading}>
            <h4>{s.heading}</h4>
            <p>{s.body}</p>
          </div>
        ))}
        <div className="remedy">
          <div className="r-label">Your small next move</div>
          <p>{answer.remedy}</p>
        </div>
        <div className="actions">
          <button className="btn" onClick={onAnother}>
            Ask another question
          </button>
          <button className="btn ghost" onClick={onRestart}>
            Start over
          </button>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- Footer ----------------------------- */
function Footer() {
  return (
    <p className="footer">
      Bazi Compass reads the classical Four Pillars (八字) from your birth moment. It's for
      reflection and self-understanding — not medical, legal, or financial advice.
      <br />
      Made with care for everyone building a life far from where they started. 🌙
    </p>
  );
}
