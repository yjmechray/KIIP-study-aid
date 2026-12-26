// <!-- Created by YJU_Mech_RAY for the Greater Glory and Honor to GOD!!! -->
import { createFileRoute, useHydrated } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import { z } from 'zod';
import { ArrowLeft, ArrowRight, BookOpen, Check, CheckCheck, ChevronDown, ChevronRight, CircleHelp, GraduationCap, Layers, Lightbulb, Menu, Moon, PanelLeftClose, RotateCcw, Shuffle, Sparkles, Sun, Volume2, X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { flashcards, topics } from '@/lib/kiip-data';
import { filterCards, nextIndex, toggleMastered } from '@/lib/study';

export const Route = createFileRoute('/')({
  validateSearch: z.object({ topic: z.string().default('all').catch('all'), status: z.string().default('all').catch('all'), card: z.number().default(1).catch(1) }),
  head: () => ({ meta: [
    { title: 'MAIA KIIP study — Midterm Oral Practice' },
    { name: 'description', content: 'Build confidence for your KIIP midterm oral exam with 48 bilingual flashcards, Korean audio, and study notes.' },
    { property: 'og:title', content: 'MAIA KIIP study — Midterm Oral Practice' },
    { property: 'og:description', content: 'A little practice. A lot more confidence. Study 48 Korean oral exam questions.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Index,
});

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const hydrated = useHydrated();
  const [mastered, setMastered] = useState<number[]>([]);
  const [qFlipped, setQFlipped] = useState(false);
  const [aFlipped, setAFlipped] = useState(false);
  const [notes, setNotes] = useState(false);
  const [dark, setDark] = useState(false);
  const [sidebar, setSidebar] = useState(false);
  const [shuffleOrder, setShuffleOrder] = useState<number[]>([]);
  const [notice, setNotice] = useState('');
  const topic = topics.includes(search.topic) ? search.topic : 'all';
  const status = ['all', 'review', 'mastered'].includes(search.status) ? search.status : 'all';
  const deck = useMemo(() => {
    const cards = filterCards(topic, status, mastered);
    return shuffleOrder.length ? [...cards].sort((a, b) => shuffleOrder.indexOf(a.id) - shuffleOrder.indexOf(b.id)) : cards;
  }, [topic, status, mastered, shuffleOrder]);
  const index = Math.max(0, deck.findIndex(card => card.id === search.card));
  const current = deck[index];
  const progress = Math.round(mastered.length / flashcards.length * 100);

  function resetFlips() { setQFlipped(false); setAFlipped(false); }
  function selectTopic(value: string) {
    resetFlips(); setSidebar(false);
    void navigate({ search: prev => ({ ...prev, topic: value, card: 1 }) });
  }
  function selectStatus(value: string) {
    resetFlips();
    void navigate({ search: prev => ({ ...prev, status: value, card: 1 }) });
  }
  function go(direction: number) {
    const card = deck[nextIndex(index, direction, deck.length)];
    if (card) { resetFlips(); void navigate({ search: prev => ({ ...prev, card: card.id }) }); }
  }
  function flipBoth() { const flip = !(qFlipped && aFlipped); setQFlipped(flip); setAFlipped(flip); }
  function speak(text: string) {
    if (!('speechSynthesis' in window)) { setNotice('Korean audio is not supported in this browser.'); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR'; utterance.rate = 0.92;
    utterance.onerror = () => setNotice('Audio is unavailable. Please check your device’s Korean voice settings.');
    window.speechSynthesis.speak(utterance);
  }
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && sidebar) { setSidebar(false); return; }
      if ((event.target instanceof HTMLElement) && (event.target.closest('button, input, [role="combobox"], [role="option"]'))) return;
      if (event.key === 'ArrowRight') { event.preventDefault(); go(1); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1); }
      else if (event.key.toLowerCase() === 'q' || event.key === '1') setQFlipped(value => !value);
      else if (event.key.toLowerCase() === 'a' || event.key === '2') setAFlipped(value => !value);
      else if (event.code === 'Space') { event.preventDefault(); flipBoth(); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return <div className={`study-app ${dark ? 'dark' : ''} ${sidebar ? 'sidebar-expanded' : ''}`}>
    {sidebar && <button className="sidebar-scrim" aria-label="Dismiss topic menu" onClick={() => setSidebar(false)} />}
    <aside id="study-topics" aria-label="Topic sidebar" inert={!sidebar} className={`study-sidebar ${sidebar ? 'is-open' : ''}`}>
      <div className="brand"><span className="brand-mark">한</span><div><strong>MAIA KIIP <span>study</span></strong><p>Your next chapter starts here.</p></div><button className="sidebar-close icon-button" aria-label="Close topic menu" onClick={() => setSidebar(false)}><X size={18} /></button></div>
      <div className="sidebar-course"><span className="course-icon"><GraduationCap size={21} /></span><div><strong>Midterm oral exam</strong><p>Korea Immigration & Integration</p></div></div>
      <p className="sidebar-label">YOUR STUDY SPACE</p>
      <button className={`sidebar-all ${topic === 'all' ? 'selected' : ''}`} onClick={() => selectTopic('all')}><Layers size={18} /><span>All flashcards</span><span className="sidebar-count">48</span></button>
      <div className="topic-heading"><span>TOPICS</span><span>10</span></div>
      <nav aria-label="Study topics">{topics.map((item, i) => <button key={item} className={`topic-button ${topic === item ? 'selected' : ''}`} onClick={() => selectTopic(item)}><span className="topic-number">{String(i + 1).padStart(2, '0')}</span><span>{item}</span><span className="topic-total">{flashcards.filter(card => card.topic === item).length}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="encouragement"><Sparkles size={18} /><strong>Small steps, real progress.</strong><p>Every card brings you closer to a confident conversation.</p></div><span className="sidebar-footer"><BookOpen size={14} /> Made for your learning journey</span></div>
    </aside>
    <div className="main-shell">
      <header className="topbar"><div className="breadcrumbs"><button className="sidebar-toggle icon-button" aria-label={sidebar ? 'Collapse topic sidebar' : 'Open topic menu'} aria-expanded={sidebar} aria-controls="study-topics" onClick={() => setSidebar(value => !value)}>{sidebar ? <PanelLeftClose size={19} /> : <Menu size={19} />}</button><strong>MAIA KIIP <span>study</span></strong><span className="breadcrumb-divider"><ChevronRight size={14} /></span><span className="breadcrumb-page">Flashcards</span></div><div className="topbar-actions"><span className="exam-pill"><span /> KIIP midterm preparation</span><button className="icon-button" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setDark(value => !value)}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button></div></header>
      <main className="study-main">
        <div className="intro"><div className="eyebrow"><span /> LEARN. PRACTICE. FEEL READY.</div><h1>Your daily dose of confidence.</h1><p>Prepare for your KIIP oral exam, one conversation at a time.</p></div>
        <section className="progress-panel" aria-label="Session study progress"><div className="progress-heading"><div className="progress-title"><span className="progress-icon"><CheckCheck size={20} /></span><div><strong>Your study progress</strong><p>Keep going. You’re building something good.</p></div></div><div className="progress-numbers"><strong>{mastered.length}<span> / 48</span></strong><p>cards mastered this session</p></div></div><div className="progress-track"><div style={{ width: `${progress}%` }} /></div><div className="progress-caption"><span>{48 - mastered.length} cards left to explore</span><strong>{progress}% complete</strong></div></section>
        <section className="study-toolbar" aria-label="Flashcard controls"><div className="status-tabs">{[['all', 'All cards'], ['review', 'Needs review'], ['mastered', 'Mastered']].map(([value, label]) => <button key={value} className={status === value ? 'active' : ''} onClick={() => selectStatus(value ?? 'all')}>{label}{value === 'mastered' && <span>{mastered.length}</span>}</button>)}</div><button className={`shuffle-button ${shuffleOrder.length ? 'active' : ''}`} aria-pressed={shuffleOrder.length > 0} onClick={() => { const ids = flashcards.map(card => card.id); if (shuffleOrder.length) setShuffleOrder([]); else { for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const a = ids[i]; const b = ids[j]; if (a !== undefined && b !== undefined) { ids[i] = b; ids[j] = a; } } setShuffleOrder(ids); } resetFlips(); }}><Shuffle size={16} />{shuffleOrder.length ? 'Shuffled' : 'Shuffle'}</button></section>
        <div className="deck-heading"><div><span className="topic-dot" />{topic === 'all' ? (current?.topic ?? 'All topics') : topic}</div><div className="jump-control"><span>Question</span><Select value={String(current?.id ?? '')} onValueChange={value => { resetFlips(); void navigate({ search: prev => ({ ...prev, card: Number(value) }) }); }} disabled={!current}><SelectTrigger className="question-select" aria-label="Jump to question"><SelectValue placeholder="—" /></SelectTrigger><SelectContent>{deck.map(card => <SelectItem key={card.id} value={String(card.id)}>Q{card.id}</SelectItem>)}</SelectContent></Select><span>of {deck.length}</span></div></div>
        {current ? <>
          <div className="cards-stage" key={current.id} onTouchStart={event => { const touch = event.touches[0]; if (touch) { event.currentTarget.dataset['x'] = String(touch.clientX); event.currentTarget.dataset['y'] = String(touch.clientY); } }} onTouchEnd={event => { const touch = event.changedTouches[0]; const startX = Number(event.currentTarget.dataset['x']); const startY = Number(event.currentTarget.dataset['y']); if (touch) { const dx = touch.clientX - startX; const dy = touch.clientY - startY; if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1); } }}>
            <StudyCard kind="question" id={current.id} flipped={qFlipped} onFlip={() => setQFlipped(value => !value)} lines={[qFlipped ? current.qEn : current.qKo]} onSpeak={() => speak(current.qKo)} />
            <div className="cards-connector"><span /><span className="connector-label">a conversation starts here</span><span /></div>
            <StudyCard kind="answer" id={current.id} flipped={aFlipped} onFlip={() => setAFlipped(value => !value)} lines={aFlipped ? current.aEn : current.aKo} onSpeak={() => speak(current.aKo.join(' '))} />
          </div>
          <div className="study-navigation"><button className="previous-button" onClick={() => go(-1)}><ArrowLeft size={17} /><span>Previous</span></button><button className="flip-both" onClick={flipBoth}><RotateCcw size={16} />Flip both cards</button><button className="next-button" onClick={() => go(1)}><span>Next card</span><ArrowRight size={17} /></button></div>
          <button className={`master-button ${mastered.includes(current.id) ? 'is-mastered' : ''}`} onClick={() => setMastered(ids => toggleMastered(ids, current.id))}>{mastered.includes(current.id) ? <CheckCheck size={18} /> : <Check size={18} />}{mastered.includes(current.id) ? 'Mastered — click to review again' : 'I’ve got this! Mark as mastered'}</button>
          <section className={`notes-section ${notes ? 'notes-open' : ''}`}><button className="notes-toggle" aria-expanded={notes} onClick={() => setNotes(value => !value)}><span className="notes-title"><BookOpen size={18} /><strong>A closer look</strong><span>Vocabulary & grammar</span></span><ChevronDown size={17} className={notes ? 'rotate-180' : ''} /></button>{notes && <div className="notes-content"><div><h3>KEY VOCABULARY</h3><p>{current.vocab}</p></div><div><h3>GRAMMAR PATTERNS</h3><p>{current.grammar}</p></div></div>}</section>
        </> : <section className="empty-state"><CheckCheck size={34} /><h2>{status === 'mastered' ? 'Your first win is waiting.' : 'You’re all caught up!'}</h2><p>{status === 'mastered' ? 'Mark a card as mastered and you’ll find it here.' : 'There are no cards to review in this topic.'}</p><button className="next-button" onClick={() => { selectStatus('all'); }}>Show all cards</button></section>}
        <div className="study-tip"><Lightbulb size={16} /><p><strong>A little study tip:</strong> Try saying your answer out loud before checking the card.</p></div>
        <footer className="study-footer"><span>천천히, 꾸준히. <span>Slowly, steadily.</span></span><div><CircleHelp size={14} /><span><kbd>←</kbd><kbd>→</kbd> navigate <kbd>space</kbd> flip both</span></div></footer>
        <p className="maia-attribution">YJU - Global Engineering Masters Powered By MAIA v3</p>
        {hydrated && <span className="sr-only" data-testid="study-ready">Study controls ready</span>}
        {notice && <div role="status" className="audio-notice">{notice}<button aria-label="Dismiss audio message" onClick={() => setNotice('')}><X size={16} /></button></div>}
      </main>
    </div>
  </div>;
}

function StudyCard({ kind, id, flipped, onFlip, lines, onSpeak }: { kind: 'question' | 'answer'; id: number; flipped: boolean; onFlip: () => void; lines: string[]; onSpeak: () => void }) {
  const question = kind === 'question';
  return <article className={`flashcard ${kind} ${flipped ? 'translated' : ''}`}>
    <div className="card-topline"><div className="card-label"><span className="card-symbol">{question ? 'Q' : 'A'}</span><strong>{question ? 'QUESTION' : 'SAMPLE ANSWER'}</strong><span className="korean-label">{question ? '질문' : '답변'}</span></div><button className="listen-button" aria-label={question ? 'Listen to Korean question' : 'Listen to Korean answer'} onClick={onSpeak}><Volume2 size={16} /><span>Listen</span></button></div>
    <button className="card-flip-area" aria-label={`Flip ${kind} to ${flipped ? 'Korean' : 'English'}`} onClick={onFlip}><div className="card-text" lang={flipped ? 'en' : 'ko'}>{lines.map((line, i) => <p key={i}>{!question && lines.length > 1 && <span className="answer-number">{i + 1}</span>}<span>{line}</span></p>)}</div><div className="card-bottomline"><span>{flipped ? 'ENGLISH TRANSLATION' : '한국어 · KOREAN'}</span><span><RotateCcw size={13} />{flipped ? 'Flip to Korean' : 'Tap to see English'}</span></div></button>
    <span className="card-watermark" aria-hidden="true">{String(id).padStart(2, '0')}</span>
  </article>;
}
