'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ic_chevron_left,
  ic_chevron_right,
  ic_info,
  ic_pause,
  ic_play_arrow,
  ic_skip_next,
  ic_skip_previous,
  ic_speed,
  ic_stop,
  ic_volume_up,
  ic_warning,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice } from '@/features/workspace/Feedback';
import { SelectSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { extractPageTexts } from '@/lib/pdf/render';
import { SentencePlayer, type PlayerState } from '@/lib/speech/player';
import { readingPlan, type ReadingPlan } from '@/lib/speech/sentences';
import { cn } from '@/lib/utils/cn';
import { pluralize } from '@/lib/utils/format';

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

const speechSupported = () =>
  typeof window !== 'undefined' && Boolean(window.speechSynthesis) && 'SpeechSynthesisUtterance' in window;

/** The browser's speech voices. They load asynchronously and may never arrive (no voices installed). */
function useVoices() {
  const supported = speechSupported();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const read = () => {
      const list = synth.getVoices();
      setVoices(list);
      if (list.length) setSettled(true);
    };
    read();
    synth.addEventListener?.('voiceschanged', read);
    // Some browsers never fire voiceschanged when they have no voices at all.
    const timer = setTimeout(() => setSettled(true), 2500);
    return () => {
      synth.removeEventListener?.('voiceschanged', read);
      clearTimeout(timer);
    };
  }, [supported]);
  return { supported, voices, settled };
}

const languageOf = (voice: SpeechSynthesisVoice) => voice.lang.split(/[-_]/)[0].toLowerCase() || 'und';

function languageName(code: string): string {
  try {
    return new Intl.DisplayNames(['en'], { type: 'language' }).of(code) ?? code;
  } catch {
    return code;
  }
}

/**
 * Read aloud: the text of the PDF is read sentence by sentence with the browser's own speech voices.
 * The document stays on this device; PDF NOVA has no speech service.
 */
export default function ReadAloudWorkspace({ slug, accept }: WorkspaceProps) {
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const problem = fileProblem(file);
  const { supported, voices, settled } = useVoices();

  const [loaded, setLoaded] = useState<{ source: File; plan: ReadingPlan } | null>(null);
  const [failedFor, setFailedFor] = useState<File | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [rate, setRate] = useState(1);
  const [chosenLang, setChosenLang] = useState<string | null>(null);
  const [chosenVoice, setChosenVoice] = useState<string | null>(null);
  const [state, setState] = useState<PlayerState>('idle');
  const [index, setIndex] = useState(0);
  const [engineError, setEngineError] = useState<string | null>(null);
  const textBox = useRef<HTMLDivElement>(null);
  // What was extracted belongs to the file it came from; another file starts from scratch.
  const plan = file && loaded?.source === file.file ? loaded.plan : null;
  const failed = Boolean(file) && failedFor === file?.file;

  // Extract the text once per file.
  useEffect(() => {
    if (!file || file.status !== 'ready') return;
    let cancelled = false;
    const source = file.file;
    extractPageTexts(source, (done, total) => !cancelled && setProgress({ done, total }))
      .then((pages) => !cancelled && setLoaded({ source, plan: readingPlan(pages) }))
      .catch(() => !cancelled && setFailedFor(source));
    return () => {
      cancelled = true;
    };
  }, [file]);

  // Voice choices: languages first, then the voices of that language (local voices before online ones).
  const languages = useMemo(
    () => [...new Set(voices.map(languageOf))].sort((a, b) => languageName(a).localeCompare(languageName(b))),
    [voices],
  );
  const browserLang =
    typeof navigator === 'undefined' ? 'en' : navigator.language.split(/[-_]/)[0].toLowerCase();
  const lang =
    chosenLang && languages.includes(chosenLang)
      ? chosenLang
      : languages.includes(browserLang)
        ? browserLang
        : (languages[0] ?? '');
  const langVoices = useMemo(
    () =>
      voices
        .filter((v) => languageOf(v) === lang)
        .sort(
          (a, b) => Number(b.localService) - Number(a.localService) || Number(b.default) - Number(a.default),
        ),
    [voices, lang],
  );
  const voice = langVoices.find((v) => v.voiceURI === chosenVoice) ?? langVoices[0] ?? null;

  // One player per reading plan. Building it does not touch the speech engine.
  const player = useMemo(
    () =>
      plan && speechSupported()
        ? new SentencePlayer(
            plan.sentences.map((s) => s.text),
            window.speechSynthesis,
            (text, speed, v) => {
              const utterance = new SpeechSynthesisUtterance(text);
              utterance.rate = speed;
              if (v) {
                utterance.voice = v;
                utterance.lang = v.lang;
              }
              return utterance;
            },
            (snapshot) => {
              setState(snapshot.state);
              setIndex(snapshot.index);
              if (snapshot.error) setEngineError(snapshot.error);
            },
          )
        : null,
    [plan],
  );
  // A new player starts from the top.
  const [watched, setWatched] = useState(player);
  if (watched !== player) {
    setWatched(player);
    setState('idle');
    setIndex(0);
    setEngineError(null);
  }
  useEffect(() => () => player?.dispose(), [player]);
  // A new speed or voice applies at once.
  useEffect(() => {
    player?.configure({ rate, voice });
  }, [player, rate, voice]);

  const sentences = useMemo(() => plan?.sentences ?? [], [plan]);
  const current = sentences[index];
  const currentPage = current?.page ?? 1;
  const pageCount = file?.pageCount ?? 0;
  const textPages = useMemo(() => [...new Set(sentences.map((s) => s.page))], [sentences]);
  const pageRange = useMemo(() => {
    const first = sentences.findIndex((s) => s.page === currentPage);
    let last = first;
    while (last + 1 < sentences.length && sentences[last + 1].page === currentPage) last++;
    return { first, last };
  }, [sentences, currentPage]);

  // Keep the sentence being read in view inside the text panel.
  useEffect(() => {
    const box = textBox.current;
    const el = box?.querySelector<HTMLElement>(`[data-sentence="${index}"]`);
    if (!box || !el) return;
    if (el.offsetTop < box.scrollTop || el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight)
      box.scrollTop = Math.max(0, el.offsetTop - box.clientHeight / 3);
  }, [index, currentPage]);

  function goToPage(page: number | undefined) {
    if (page === undefined || !plan) return;
    player?.jump(plan.pageStart[page - 1] ?? 0);
  }
  const pagePos = textPages.indexOf(currentPage);

  function reset() {
    player?.dispose();
    clear();
    setLoaded(null);
    setProgress(null);
    setFailedFor(null);
  }

  const noText = plan !== null && plan.sentences.length === 0;
  const noVoices = supported && settled && voices.length === 0;
  const canPlay = Boolean(plan?.sentences.length) && voices.length > 0;
  const onlineVoice = voice !== null && !voice.localService;

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 max-w-xl">
          <SourceFileCard file={file} onRemove={reset} />
        </div>
      )}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4 xl:col-span-3">
          <StudioPanel title="Voice and speed" icon={ic_volume_up}>
            {!supported ? (
              <ErrorNotice message="This browser cannot read text aloud. Try a current version of Chrome, Edge, Safari or Firefox." />
            ) : noVoices ? (
              <ErrorNotice message="No speech voices were found on this device. Install a text-to-speech voice in your system settings (or use a browser that includes one), then reload this page." />
            ) : (
              <>
                <SelectSetting
                  label="Language"
                  value={lang}
                  onChange={(v) => {
                    setChosenLang(v);
                    setChosenVoice(null);
                  }}
                  disabled={!languages.length}
                  options={languages.map((code) => ({ value: code, label: languageName(code) }))}
                />
                <SelectSetting
                  label="Voice"
                  value={voice?.voiceURI ?? ''}
                  onChange={setChosenVoice}
                  disabled={!langVoices.length}
                  options={langVoices.map((v) => ({
                    value: v.voiceURI,
                    label: `${v.name} (${v.lang})${v.localService ? '' : ' — online'}`,
                  }))}
                />
                {onlineVoice && (
                  <p className="flex items-start gap-1.5 text-body-sm text-amber-800">
                    <SvgIcon d={ic_warning} size={18} className="mt-0.5 shrink-0" />
                    <span>
                      This voice is provided online by your browser. The text of each sentence may be sent to
                      its provider to be spoken. Pick a voice without “online” to keep it on this device.
                    </span>
                  </p>
                )}
                <label className="flex flex-col gap-1">
                  <span className="flex items-center justify-between text-label-md text-on-surface">
                    <span className="flex items-center gap-1.5">
                      <SvgIcon d={ic_speed} size={18} className="text-primary" /> Speed
                    </span>
                    <span className="font-semibold text-primary">{rate}×</span>
                  </span>
                  <input
                    type="range"
                    aria-label="Speed"
                    min={0}
                    max={RATES.length - 1}
                    step={1}
                    value={RATES.indexOf(rate)}
                    onChange={(e) => setRate(RATES[Number(e.target.value)])}
                    className="accent-primary"
                  />
                </label>
              </>
            )}
          </StudioPanel>
          <div className="flex items-start gap-2 rounded-xl bg-surface-container-low p-3 text-body-sm text-on-surface-variant">
            <SvgIcon d={ic_info} size={18} className="mt-0.5 shrink-0 text-primary" />
            <p>
              The text is taken from the PDF in reading order and spoken by the voices built into your browser
              and device. PDF NOVA does not upload your document. Scanned pages have no text — run{' '}
              <Link href="/ocr-pdf" className="font-semibold text-primary underline">
                OCR PDF
              </Link>{' '}
              first. Resuming after a pause starts the current sentence again.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-8 xl:col-span-9">
          {!file ? (
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <AddFilesZone
                variant="hero"
                accept={accept}
                multiple={false}
                onFiles={add}
                label="Choose a PDF"
              />
              {rejected && (
                <div className="mt-3">
                  <ErrorNotice message={rejected} onDismiss={dismissRejected} />
                </div>
              )}
            </div>
          ) : problem ? (
            <ErrorNotice message={problem} />
          ) : failed ? (
            <ErrorNotice message="The text could not be extracted from this PDF." />
          ) : !plan ? (
            <ProcessingNotice
              step={progress ? `Reading page ${progress.done} of ${progress.total}…` : 'Opening PDF…'}
            />
          ) : noText ? (
            <div className="flex flex-col items-start gap-2 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
              <p className="text-title-sm text-on-surface">No text found</p>
              <p className="text-body-md text-on-surface-variant">
                This PDF looks like a scan — its pages are images, so there is nothing to read. Use OCR PDF to
                recognise the text first.
              </p>
              <Link
                href="/ocr-pdf"
                className="rounded-lg bg-surface-container-low px-3 py-1.5 text-label-md font-semibold text-primary"
              >
                Go to OCR PDF
              </Link>
            </div>
          ) : (
            <StudioPanel
              title="Reading"
              icon={ic_volume_up}
              badge={
                <span className="text-label-sm text-on-surface-variant" aria-live="polite">
                  Sentence {index + 1} of {sentences.length}
                </span>
              }
            >
              {engineError && <ErrorNotice message={engineError} onDismiss={() => setEngineError(null)} />}
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Playback">
                <ControlButton
                  label="Previous sentence"
                  icon={ic_skip_previous}
                  onClick={() => player?.previous()}
                  disabled={!canPlay || index === 0}
                />
                {state === 'playing' ? (
                  <ControlButton label="Pause" icon={ic_pause} primary onClick={() => player?.pause()}>
                    Pause
                  </ControlButton>
                ) : (
                  <ControlButton
                    label={state === 'paused' ? 'Resume' : 'Play'}
                    icon={ic_play_arrow}
                    primary
                    onClick={() => player?.play()}
                    disabled={!canPlay}
                  >
                    {state === 'paused' ? 'Resume' : 'Play'}
                  </ControlButton>
                )}
                <ControlButton
                  label="Stop"
                  icon={ic_stop}
                  onClick={() => {
                    player?.stop();
                    goToPage(currentPage);
                  }}
                  disabled={state === 'idle'}
                />
                <ControlButton
                  label="Next sentence"
                  icon={ic_skip_next}
                  onClick={() => player?.next()}
                  disabled={!canPlay || index >= sentences.length - 1}
                />
                <span className="mx-1 hidden h-6 w-px bg-hairline sm:block" aria-hidden="true" />
                <ControlButton
                  label="Previous page"
                  icon={ic_chevron_left}
                  onClick={() => goToPage(textPages[pagePos - 1])}
                  disabled={!canPlay || pagePos <= 0}
                />
                <span className="text-label-md text-on-surface" aria-live="polite">
                  Page {currentPage} of {pageCount || textPages.length}
                </span>
                <ControlButton
                  label="Next page"
                  icon={ic_chevron_right}
                  onClick={() => goToPage(textPages[pagePos + 1])}
                  disabled={!canPlay || pagePos >= textPages.length - 1}
                />
              </div>
              <div
                ref={textBox}
                dir="auto"
                aria-label={`Text of page ${currentPage}`}
                role="region"
                className="relative h-[480px] overflow-y-auto rounded-lg bg-surface-container-low p-4 text-body-lg leading-relaxed text-on-surface"
              >
                {sentences.slice(pageRange.first, pageRange.last + 1).map((s, k) => {
                  const i = pageRange.first + k;
                  return (
                    <span
                      key={i}
                      data-sentence={i}
                      aria-current={i === index ? 'true' : undefined}
                      onClick={() => player?.jump(i)}
                      className={cn(
                        'cursor-pointer rounded [box-decoration-break:clone] px-0.5',
                        i === index
                          ? 'bg-primary-container text-on-primary'
                          : 'hover:bg-surface-container-high',
                      )}
                    >
                      {s.text}{' '}
                    </span>
                  );
                })}
              </div>
              <p className="text-label-sm text-on-surface-variant">
                {pluralize(pageRange.last - pageRange.first + 1, 'sentence')} on this page. Select a sentence
                to continue from there.
              </p>
            </StudioPanel>
          )}
        </div>
      </div>
    </div>
  );
}

function ControlButton({
  label,
  icon,
  onClick,
  disabled,
  primary,
  children,
}: {
  label: string;
  icon: string;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-label-md font-semibold disabled:opacity-40',
        primary
          ? 'bg-primary-container text-on-primary shadow-sm hover:bg-primary'
          : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high',
      )}
    >
      <SvgIcon d={icon} size={20} />
      {children}
    </button>
  );
}
