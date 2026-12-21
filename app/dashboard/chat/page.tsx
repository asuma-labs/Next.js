'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CornerUpLeft,
  Flag,
  MessageCircle,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { apiFetch, getToken, isUnauthorized } from '@/lib/auth';

const display =
  'font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]';
const mono = 'font-[family-name:var(--font-jetbrains)]';
const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-solid)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]';

const MAX_LENGTH = 500;
const PAGE_SIZE = 50;

type ChatMessage = {
  id: number;
  username: string;
  displayName: string;
  vip?: boolean;
  body: string;
  replyTo?: number | null;
  createdAt: number | string;
  mine?: boolean;
};

type Presence = { online: number; connections: number };

function formatTime(value: number | string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const today = new Date();
  const sameDay =
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();
  const time = date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
  if (sameDay) return time;
  return `${date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
  })}, ${time}`;
}

function mergeMessages(current: ChatMessage[], incoming: ChatMessage[]) {
  const byId = new Map(current.map((m) => [m.id, m]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

export default function GlobalChatPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [presence, setPresence] = useState<Presence | null>(null);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasOlder, setHasOlder] = useState(false);
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [slowUntil, setSlowUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [confirmReportId, setConfirmReportId] = useState<number | null>(null);
  const [reportedIds, setReportedIds] = useState<Set<number>>(new Set());

  const wsRef = useRef<WebSocket | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const nearBottomRef = useRef(true);
  const firstLoadRef = useRef(true);
  const skipAutoScrollRef = useRef(false);
  const lastSentRef = useRef<{ body: string; replyTo: ChatMessage | null } | null>(
    null
  );

  const slowRemainingMs = Math.max(0, slowUntil - now);
  const slowSeconds = Math.ceil(slowRemainingMs / 1000);

  useEffect(() => {
    if (slowRemainingMs <= 0) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [slowRemainingMs > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  // Auto-scroll hanya bila user memang lagi di dekat bawah (atau muatan
  // pertama). Kalau lagi baca pesan lama, jangan ditarik paksa.
  useEffect(() => {
    if (skipAutoScrollRef.current) {
      skipAutoScrollRef.current = false;
      return;
    }
    if (firstLoadRef.current && messages.length > 0) {
      firstLoadRef.current = false;
      scrollToBottom('auto');
    } else if (nearBottomRef.current) {
      scrollToBottom();
    }
  }, [messages, scrollToBottom]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    nearBottomRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  };

  const loadHistory = useCallback(async () => {
    if (!getToken()) {
      router.push('/login');
      return;
    }
    setLoading(true);
    setLoadError(null);
    try {
      const res = await apiFetch(`/api/chat/global?limit=${PAGE_SIZE}`);
      if (!res?.success) {
        throw new Error(res?.message || res?.error || 'Gagal memuat chat.');
      }
      const list: ChatMessage[] = res.data?.messages || [];
      setMessages((prev) => mergeMessages(prev, list));
      setHasOlder(list.length >= PAGE_SIZE);
      if (res.data?.presence) setPresence(res.data.presence);
    } catch (error) {
      if (isUnauthorized(error)) {
        router.push('/login');
        return;
      }
      setLoadError(
        error instanceof Error
          ? error.message
          : 'Gagal memuat chat. Coba lagi sebentar lagi.'
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const loadOlder = async () => {
    const oldest = messages[0];
    if (!oldest || loadingOlder) return;
    setLoadingOlder(true);
    const el = scrollRef.current;
    const prevHeight = el?.scrollHeight || 0;
    const prevTop = el?.scrollTop || 0;
    try {
      const res = await apiFetch(
        `/api/chat/global?before=${oldest.id}&limit=${PAGE_SIZE}`
      );
      if (!res?.success) {
        throw new Error(res?.message || res?.error || 'Gagal memuat pesan lama.');
      }
      const list: ChatMessage[] = res.data?.messages || [];
      setHasOlder(list.length >= PAGE_SIZE);
      if (list.length > 0) {
        skipAutoScrollRef.current = true;
        setMessages((prev) => mergeMessages(prev, list));
        // Jaga posisi baca: geser scroll sebesar tinggi konten yang baru masuk.
        requestAnimationFrame(() => {
          const node = scrollRef.current;
          if (node) node.scrollTop = prevTop + (node.scrollHeight - prevHeight);
        });
      }
    } catch (error) {
      if (isUnauthorized(error)) {
        router.push('/login');
        return;
      }
      setNotice(
        error instanceof Error ? error.message : 'Gagal memuat pesan lama.'
      );
    } finally {
      setLoadingOlder(false);
    }
  };

  // WebSocket: pola reconnect backoff sama seperti halaman trading.
  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push('/login');
      return;
    }

    let cancelled = false;
    let attempt = 0;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let handshakeTimer: ReturnType<typeof setTimeout> | null = null;

    const scheduleReconnect = () => {
      if (cancelled) return;
      const delay = Math.min(3000 * 2 ** attempt, 30000);
      attempt += 1;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(connect, delay);
    };

    function connect() {
      if (cancelled) return;
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }

      const old = wsRef.current;
      if (
        old &&
        (old.readyState === WebSocket.CONNECTING ||
          old.readyState === WebSocket.OPEN)
      ) {
        old.onopen = null;
        old.onmessage = null;
        old.onclose = null;
        old.onerror = null;
        try {
          old.close();
        } catch {
          /* abaikan */
        }
      }
      wsRef.current = null;

      let ws: WebSocket;
      try {
        ws = new WebSocket(
          `wss://api.asuma.my.id/ws?token=${encodeURIComponent(token as string)}`
        );
      } catch {
        setConnected(false);
        scheduleReconnect();
        return;
      }
      wsRef.current = ws;
      let opened = false;
      let failureHandled = false;

      const handleFailure = () => {
        if (failureHandled) return;
        failureHandled = true;
        if (handshakeTimer) clearTimeout(handshakeTimer);
        if (wsRef.current === ws) wsRef.current = null;
        setConnected(false);
        scheduleReconnect();
      };

      handshakeTimer = setTimeout(() => {
        if (!opened) {
          ws.onopen = null;
          ws.onmessage = null;
          ws.onclose = null;
          ws.onerror = null;
          try {
            ws.close();
          } catch {
            /* abaikan */
          }
          handleFailure();
        }
      }, 6000);

      ws.onopen = () => {
        opened = true;
        attempt = 0;
        if (handshakeTimer) clearTimeout(handshakeTimer);
        setConnected(true);
      };

      ws.onmessage = (event) => {
        let data: any;
        try {
          data = JSON.parse(event.data);
        } catch {
          return;
        }
        // init trading dan event trading lain bukan urusan halaman ini.
        if (data.type === 'chat:message' && data.message) {
          setMessages((prev) => mergeMessages(prev, [data.message]));
          lastSentRef.current = null;
        } else if (data.type === 'chat:deleted' && data.id != null) {
          setMessages((prev) => prev.filter((m) => m.id !== data.id));
        } else if (data.type === 'chat:error') {
          const retry = Number(data.retryAfterMs || 0);
          if (retry > 0) {
            setSlowUntil(Date.now() + retry);
            setNow(Date.now());
          }
          setNotice(
            data.message ||
              data.error ||
              'Pesan gagal terkirim. Coba lagi sebentar lagi.'
          );
          // Kembalikan draft biar nggak hilang percuma.
          if (lastSentRef.current) {
            setDraft((prev) => prev || lastSentRef.current!.body);
            setReplyTo((prev) => prev || lastSentRef.current!.replyTo);
            lastSentRef.current = null;
          }
        } else if (data.type === 'presence') {
          setPresence({
            online: Number(data.online || 0),
            connections: Number(data.connections || 0),
          });
        }
      };

      ws.onclose = handleFailure;
      ws.onerror = () => {
        try {
          ws.close();
        } catch {
          handleFailure();
        }
      };
    }

    connect();

    return () => {
      cancelled = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (handshakeTimer) clearTimeout(handshakeTimer);
      const ws = wsRef.current;
      if (ws) {
        ws.onopen = null;
        ws.onmessage = null;
        ws.onclose = null;
        ws.onerror = null;
        try {
          ws.close();
        } catch {
          /* abaikan */
        }
        wsRef.current = null;
      }
    };
  }, [router]);

  const send = async () => {
    const body = draft.trim();
    if (!body || slowRemainingMs > 0) return;
    const payload: { body: string; replyTo?: number } = { body };
    if (replyTo) payload.replyTo = replyTo.id;

    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      lastSentRef.current = { body, replyTo };
      ws.send(JSON.stringify({ type: 'chat:send', ...payload }));
      setDraft('');
      setReplyTo(null);
      setNotice(null);
      nearBottomRef.current = true;
      return;
    }

    // WS putus: fallback REST, jujur kalau gagal juga.
    try {
      const res = await apiFetch('/api/chat/global', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (!res?.success) {
        const retry = Number(res?.retryAfterMs || 0);
        if (retry > 0) {
          setSlowUntil(Date.now() + retry);
          setNow(Date.now());
        }
        throw new Error(
          res?.message || res?.error || 'Pesan gagal terkirim.'
        );
      }
      if (res.data?.message) {
        setMessages((prev) => mergeMessages(prev, [res.data.message]));
      }
      setDraft('');
      setReplyTo(null);
      setNotice(null);
      nearBottomRef.current = true;
    } catch (error) {
      if (isUnauthorized(error)) {
        router.push('/login');
        return;
      }
      setNotice(
        error instanceof Error
          ? error.message
          : 'Pesan gagal terkirim. Coba lagi sebentar lagi.'
      );
    }
  };

  const deleteMessage = async (id: number) => {
    setConfirmDeleteId(null);
    try {
      const res = await apiFetch(`/api/chat/global/${id}`, {
        method: 'DELETE',
      });
      if (!res?.success) {
        throw new Error(res?.message || res?.error || 'Gagal menghapus pesan.');
      }
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (error) {
      if (isUnauthorized(error)) {
        router.push('/login');
        return;
      }
      setNotice(
        error instanceof Error ? error.message : 'Gagal menghapus pesan.'
      );
    }
  };

  const reportMessage = async (id: number) => {
    setConfirmReportId(null);
    try {
      const res = await apiFetch(`/api/chat/global/${id}/report`, {
        method: 'POST',
        body: JSON.stringify({}),
      });
      if (!res?.success) {
        throw new Error(res?.message || res?.error || 'Gagal melaporkan pesan.');
      }
      setReportedIds((prev) => new Set(prev).add(id));
      setNotice('Makasih, laporanmu sudah masuk. Nanti aku cek.');
    } catch (error) {
      if (isUnauthorized(error)) {
        router.push('/login');
        return;
      }
      setNotice(
        error instanceof Error ? error.message : 'Gagal melaporkan pesan.'
      );
    }
  };

  const byId = useMemo(
    () => new Map(messages.map((m) => [m.id, m])),
    [messages]
  );

  return (
    <div className="flex h-[calc(100dvh-9rem)] flex-col md:h-[calc(100dvh-5rem)]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <h1
            className={`${display} flex items-center gap-2.5 text-2xl text-[var(--text)] md:text-3xl`}
          >
            <MessageCircle className="h-6 w-6 shrink-0 text-[var(--accent-text)]" />
            Chat Global
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Satu ruangan buat semua user Asuma. Santai aja, tapi jangan spam.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold ${
              connected
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400'
            }`}
            role="status"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                connected ? 'bg-emerald-500' : 'animate-pulse bg-amber-500'
              }`}
            />
            {connected ? 'Terhubung' : 'Menyambung ulang'}
          </span>
          {presence && (
            <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold text-[var(--muted)]">
              {presence.online.toLocaleString('id-ID')} online
            </span>
          )}
        </div>
      </header>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto py-4"
        aria-label="Daftar pesan chat global"
      >
        {loading ? (
          <div className="space-y-4" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex gap-3">
                <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-[var(--surface-hover)]" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-32 animate-pulse rounded bg-[var(--surface-hover)]" />
                  <div className="h-3 w-2/3 animate-pulse rounded bg-[var(--surface-hover)]" />
                </div>
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
            <p className="text-sm text-[var(--muted)]">{loadError}</p>
            <button
              type="button"
              onClick={loadHistory}
              className={`mt-4 min-h-11 rounded-md bg-[var(--accent-solid)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-solid-hover)] ${focusRing}`}
            >
              Coba lagi
            </button>
          </div>
        ) : (
          <>
            {hasOlder && (
              <div className="pb-4 text-center">
                <button
                  type="button"
                  onClick={loadOlder}
                  disabled={loadingOlder}
                  className={`min-h-11 rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] disabled:opacity-50 ${focusRing}`}
                >
                  {loadingOlder ? 'Memuat…' : 'Muat pesan lebih lama'}
                </button>
              </div>
            )}

            {messages.length === 0 ? (
              <p className="py-10 text-center text-sm text-[var(--muted)]">
                Belum ada pesan. Jadi yang pertama nyapa, gih.
              </p>
            ) : (
              <ul className="space-y-4">
                {messages.map((message) => {
                  const replied = message.replyTo
                    ? byId.get(message.replyTo)
                    : undefined;
                  const initial = (message.displayName || message.username || '?')
                    .trim()
                    .charAt(0)
                    .toUpperCase();
                  return (
                    <li key={message.id} className="flex gap-3">
                      <div
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-sm font-bold text-[var(--accent-text)]"
                      >
                        {initial}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="text-sm font-semibold text-[var(--text)]">
                            {message.displayName || message.username}
                          </span>
                          <Link
                            href={`/${message.username}`}
                            className={`text-xs text-[var(--muted)] hover:text-[var(--accent-text)] hover:underline ${focusRing}`}
                          >
                            @{message.username}
                          </Link>
                          {message.vip && (
                            <span className="rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-px text-[10px] font-bold tracking-wide text-amber-700 dark:text-amber-400">
                              VIP
                            </span>
                          )}
                          <time className={`${mono} text-[11px] text-[var(--muted)]`}>
                            {formatTime(message.createdAt)}
                          </time>
                        </div>

                        {message.replyTo != null && (
                          <p className="mt-1 border-l-2 border-[var(--border)] pl-2 text-xs text-[var(--muted)]">
                            {replied
                              ? `Membalas @${replied.username}: ${replied.body.slice(0, 80)}${replied.body.length > 80 ? '…' : ''}`
                              : 'Membalas pesan sebelumnya'}
                          </p>
                        )}

                        <p className="mt-0.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--text)]">
                          {message.body}
                        </p>

                        <div className="mt-1 flex flex-wrap items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setReplyTo(message)}
                            className={`inline-flex min-h-8 items-center gap-1 rounded px-2 text-xs font-medium text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${focusRing}`}
                          >
                            <CornerUpLeft className="h-3.5 w-3.5" />
                            Balas
                          </button>

                          {message.mine ? (
                            confirmDeleteId === message.id ? (
                              <>
                                <span className="px-1 text-xs text-[var(--muted)]">
                                  Hapus pesan ini?
                                </span>
                                <button
                                  type="button"
                                  onClick={() => deleteMessage(message.id)}
                                  className={`inline-flex min-h-8 items-center rounded px-2 text-xs font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400 ${focusRing}`}
                                >
                                  Ya, hapus
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className={`inline-flex min-h-8 items-center rounded px-2 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface-hover)] ${focusRing}`}
                                >
                                  Batal
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(message.id)}
                                className={`inline-flex min-h-8 items-center gap-1 rounded px-2 text-xs font-medium text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-red-600 dark:hover:text-red-400 ${focusRing}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Hapus
                              </button>
                            )
                          ) : reportedIds.has(message.id) ? (
                            <span className="px-2 text-xs text-[var(--muted)]">
                              Sudah dilaporkan
                            </span>
                          ) : confirmReportId === message.id ? (
                            <>
                              <span className="px-1 text-xs text-[var(--muted)]">
                                Laporkan pesan ini?
                              </span>
                              <button
                                type="button"
                                onClick={() => reportMessage(message.id)}
                                className={`inline-flex min-h-8 items-center rounded px-2 text-xs font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400 ${focusRing}`}
                              >
                                Ya, laporkan
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmReportId(null)}
                                className={`inline-flex min-h-8 items-center rounded px-2 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface-hover)] ${focusRing}`}
                              >
                                Batal
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmReportId(message.id)}
                              className={`inline-flex min-h-8 items-center gap-1 rounded px-2 text-xs font-medium text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${focusRing}`}
                            >
                              <Flag className="h-3.5 w-3.5" />
                              Laporkan
                            </button>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>

      <div className="sticky bottom-0 border-t border-[var(--border)] bg-[var(--bg)] pb-[env(safe-area-inset-bottom)] pt-3">
        {notice && (
          <p
            role="alert"
            className="mb-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-300"
          >
            {notice}
          </p>
        )}

        {replyTo && (
          <div className="mb-2 flex items-start justify-between gap-3 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
            <p className="min-w-0 truncate text-xs text-[var(--muted)]">
              Membalas{' '}
              <span className="font-semibold text-[var(--text)]">
                @{replyTo.username}
              </span>
              : {replyTo.body}
            </p>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              aria-label="Batalkan balasan"
              className={`shrink-0 rounded p-1 text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${focusRing}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
          className="flex items-end gap-2"
        >
          <div className="flex-1">
            <label htmlFor="chat-input" className="sr-only">
              Tulis pesan chat global
            </label>
            <textarea
              id="chat-input"
              value={draft}
              onChange={(event) =>
                setDraft(event.target.value.slice(0, MAX_LENGTH))
              }
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  send();
                }
              }}
              rows={1}
              maxLength={MAX_LENGTH}
              placeholder={
                slowRemainingMs > 0
                  ? `Sabar, bisa kirim lagi dalam ${slowSeconds} detik…`
                  : 'Tulis pesan…'
              }
              className={`max-h-32 min-h-11 w-full resize-y rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted)] ${focusRing}`}
            />
          </div>
          <div className="flex flex-col items-end gap-1">
            <span
              className={`${mono} text-[11px] ${
                draft.length >= MAX_LENGTH
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-[var(--muted)]'
              }`}
              aria-live="polite"
            >
              {draft.length}/{MAX_LENGTH}
            </span>
            <button
              type="submit"
              disabled={!draft.trim() || slowRemainingMs > 0}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-md bg-[var(--accent-solid)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-solid-hover)] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
            >
              <Send className="h-4 w-4" />
              {slowRemainingMs > 0 ? `${slowSeconds}s` : 'Kirim'}
            </button>
          </div>
        </form>
        {!connected && (
          <p className="mt-2 text-xs text-[var(--muted)]" role="status">
            Koneksi real-time lagi putus, pesan tetap bisa dikirim lewat jalur
            biasa kok.
          </p>
        )}
      </div>
    </div>
  );
}
