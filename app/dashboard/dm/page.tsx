'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Ban,
  Check,
  CheckCheck,
  Flag,
  Mail,
  MoreVertical,
  Send,
} from 'lucide-react';
import { apiFetch, getToken, isUnauthorized } from '@/lib/auth';

const display =
  'font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]';
const mono = 'font-[family-name:var(--font-jetbrains)]';
const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-solid)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]';

const MAX_LENGTH = 1000;
const PAGE_SIZE = 50;
const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

type Peer = { username: string; displayName: string; vip?: boolean };
type ConvState = 'active' | 'request_in' | 'request_out';
type Conversation = {
  id: number;
  peer: Peer;
  lastMessage: { body: string; createdAt: number | string; mine?: boolean } | null;
  unread: number;
  state: ConvState;
  updatedAt: number | string;
};
type DmMessage = {
  id: number;
  body: string;
  createdAt: number | string;
  mine?: boolean;
  readAt?: number | string | null;
};
type Selection =
  | { kind: 'conv'; id: number }
  | { kind: 'new'; username: string }
  | null;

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

function mergeMessages(current: DmMessage[], incoming: DmMessage[]) {
  const byId = new Map(current.map((m) => [m.id, m]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

function Avatar({ peer, size = 'h-10 w-10' }: { peer: Peer; size?: string }) {
  const initial = (peer.displayName || peer.username || '?')
    .trim()
    .charAt(0)
    .toUpperCase();
  return (
    <div
      aria-hidden="true"
      className={`flex ${size} shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-sm font-bold text-[var(--accent-text)]`}
    >
      {initial}
    </div>
  );
}

export default function DmPage() {
  const router = useRouter();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [totalUnread, setTotalUnread] = useState(0);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [selection, setSelection] = useState<Selection>(null);
  const [mobileThread, setMobileThread] = useState(false);

  const [peer, setPeer] = useState<Peer | null>(null);
  const [threadState, setThreadState] = useState<ConvState>('active');
  const [messages, setMessages] = useState<DmMessage[]>([]);
  const [loadingThread, setLoadingThread] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasOlder, setHasOlder] = useState(false);
  const [draft, setDraft] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [slowUntil, setSlowUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [newUsername, setNewUsername] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [confirmReportId, setConfirmReportId] = useState<number | null>(null);
  const [reportedIds, setReportedIds] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const nearBottomRef = useRef(true);
  const skipAutoScrollRef = useRef(false);
  const selectionRef = useRef<Selection>(null);
  const lastSentRef = useRef<string | null>(null);
  selectionRef.current = selection;

  const slowRemainingMs = Math.max(0, slowUntil - now);
  const slowSeconds = Math.ceil(slowRemainingMs / 1000);
  const selectedConv =
    selection?.kind === 'conv'
      ? conversations.find((c) => c.id === selection.id)
      : undefined;
  const mineCount = messages.filter((m) => m.mine).length;
  const inputLocked =
    blocked || (threadState === 'request_out' && mineCount >= 1);

  useEffect(() => {
    if (slowRemainingMs <= 0) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [slowRemainingMs > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  // Badge sidebar mengikuti total unread halaman ini.
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('asuma:dm-unread', { detail: totalUnread })
    );
  }, [totalUnread]);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  useEffect(() => {
    if (skipAutoScrollRef.current) {
      skipAutoScrollRef.current = false;
      return;
    }
    if (nearBottomRef.current) scrollToBottom();
  }, [messages, scrollToBottom]);

  const loadConversations = useCallback(async (): Promise<Conversation[]> => {
    const res = await apiFetch('/api/dm/conversations');
    if (!res?.success) {
      throw new Error(res?.message || res?.error || 'Gagal memuat pesan.');
    }
    const list: Conversation[] = res.data?.conversations || [];
    setConversations(list);
    setTotalUnread(
      Number(
        res.data?.totalUnread ??
          list.reduce((sum, c) => sum + Number(c.unread || 0), 0)
      )
    );
    return list;
  }, []);

  const openConversation = useCallback(
    async (conv: Conversation) => {
      setSelection({ kind: 'conv', id: conv.id });
      setMobileThread(true);
      setPeer(conv.peer);
      setThreadState(conv.state);
      setMessages([]);
      setHasOlder(false);
      setNotice(null);
      setMenuOpen(false);
      setConfirmBlock(false);
      setLoadingThread(true);
      nearBottomRef.current = true;
      // Tandai terbaca lokal; server menandai saat history dimuat.
      if (conv.unread > 0) {
        setConversations((prev) =>
          prev.map((c) => (c.id === conv.id ? { ...c, unread: 0 } : c))
        );
        setTotalUnread((prev) => Math.max(0, prev - conv.unread));
      }
      try {
        const [res, blocksRes] = await Promise.all([
          apiFetch(
            `/api/dm/conversations/${conv.id}/messages?limit=${PAGE_SIZE}`
          ),
          apiFetch('/api/dm/blocks').catch(() => null),
        ]);
        if (!res?.success) {
          throw new Error(
            res?.message || res?.error || 'Gagal memuat percakapan.'
          );
        }
        const list: DmMessage[] = res.data?.messages || [];
        setMessages(list);
        setHasOlder(list.length >= PAGE_SIZE);
        if (res.data?.peer) setPeer(res.data.peer);
        if (res.data?.state) setThreadState(res.data.state);
        const blocks: any[] = blocksRes?.data?.blocks || blocksRes?.data || [];
        setBlocked(
          Array.isArray(blocks) &&
            blocks.some(
              (b) =>
                (typeof b === 'string' ? b : b?.username) ===
                conv.peer.username
            )
        );
        requestAnimationFrame(() => scrollToBottom('auto'));
      } catch (error) {
        if (isUnauthorized(error)) {
          router.push('/login');
          return;
        }
        setNotice(
          error instanceof Error ? error.message : 'Gagal memuat percakapan.'
        );
      } finally {
        setLoadingThread(false);
      }
    },
    [router, scrollToBottom]
  );

  const openNewThread = useCallback((username: string) => {
    const clean = username.trim().toLowerCase().replace(/^@/, '');
    if (!USERNAME_RE.test(clean)) {
      setNotice('Username 3–20 karakter, huruf kecil, angka, atau underscore.');
      return;
    }
    setSelection({ kind: 'new', username: clean });
    setMobileThread(true);
    setPeer({ username: clean, displayName: clean });
    setThreadState('active');
    setMessages([]);
    setHasOlder(false);
    setBlocked(false);
    setNotice(null);
    setMenuOpen(false);
  }, []);

  // Muat daftar + tangani ?to=username.
  useEffect(() => {
    if (!getToken()) {
      router.push('/login');
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const list = await loadConversations();
        if (cancelled) return;
        const to = new URLSearchParams(window.location.search)
          .get('to')
          ?.trim()
          .toLowerCase()
          .replace(/^@/, '');
        if (to && USERNAME_RE.test(to)) {
          const existing = list.find((c) => c.peer.username === to);
          if (existing) openConversation(existing);
          else openNewThread(to);
        }
      } catch (error) {
        if (cancelled) return;
        if (isUnauthorized(error)) {
          router.push('/login');
          return;
        }
        setListError(
          error instanceof Error ? error.message : 'Gagal memuat pesan.'
        );
      } finally {
        if (!cancelled) setLoadingList(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadConversations, openConversation, openNewThread, router]);

  // WebSocket pola yang sama dengan chat global/trading.
  useEffect(() => {
    const token = getToken();
    if (!token) return;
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
      if (reconnectTimer) clearTimeout(reconnectTimer);
      const old = wsRef.current;
      if (
        old &&
        (old.readyState === WebSocket.CONNECTING ||
          old.readyState === WebSocket.OPEN)
      ) {
        old.onopen = old.onmessage = old.onclose = old.onerror = null;
        try {
          old.close();
        } catch {
          /* abaikan */
        }
      }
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
          ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null;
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
        const sel = selectionRef.current;
        if (data.type === 'dm:message' && data.message) {
          const convId = Number(data.conversationId);
          const isOpen = sel?.kind === 'conv' && sel.id === convId;
          if (isOpen) {
            setMessages((prev) => mergeMessages(prev, [data.message]));
            lastSentRef.current = null;
          }
          setConversations((prev) => {
            const existing = prev.find((c) => c.id === convId);
            if (!existing) {
              // Percakapan baru dari orang lain: muat ulang daftar.
              loadConversations().catch(() => {});
              return prev;
            }
            const updated: Conversation = {
              ...existing,
              peer: data.peer || existing.peer,
              lastMessage: {
                body: data.message.body,
                createdAt: data.message.createdAt,
                mine: data.message.mine,
              },
              unread:
                isOpen || data.message.mine
                  ? existing.unread
                  : existing.unread + 1,
              updatedAt: data.message.createdAt,
            };
            return [updated, ...prev.filter((c) => c.id !== convId)];
          });
          if (!isOpen && !data.message.mine) {
            setTotalUnread((prev) => prev + 1);
          }
        } else if (data.type === 'dm:read') {
          if (sel?.kind === 'conv' && sel.id === Number(data.conversationId)) {
            setMessages((prev) =>
              prev.map((m) =>
                m.mine && !m.readAt ? { ...m, readAt: data.readAt } : m
              )
            );
          }
        } else if (data.type === 'dm:error') {
          const retry = Number(data.retryAfterMs || 0);
          if (retry > 0) {
            setSlowUntil(Date.now() + retry);
            setNow(Date.now());
          }
          setNotice(
            data.message || data.error || 'Pesan gagal terkirim.'
          );
          if (lastSentRef.current) {
            setDraft((prev) => prev || lastSentRef.current!);
            lastSentRef.current = null;
          }
        }
        // Event trading/chat global bukan urusan halaman ini.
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
        ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null;
        try {
          ws.close();
        } catch {
          /* abaikan */
        }
        wsRef.current = null;
      }
    };
  }, [loadConversations]);

  const loadOlder = async () => {
    if (selection?.kind !== 'conv' || loadingOlder) return;
    const oldest = messages[0];
    if (!oldest) return;
    setLoadingOlder(true);
    const el = scrollRef.current;
    const prevHeight = el?.scrollHeight || 0;
    const prevTop = el?.scrollTop || 0;
    try {
      const res = await apiFetch(
        `/api/dm/conversations/${selection.id}/messages?before=${oldest.id}&limit=${PAGE_SIZE}`
      );
      if (!res?.success) {
        throw new Error(res?.message || res?.error || 'Gagal memuat pesan lama.');
      }
      const list: DmMessage[] = res.data?.messages || [];
      setHasOlder(list.length >= PAGE_SIZE);
      if (list.length > 0) {
        skipAutoScrollRef.current = true;
        setMessages((prev) => mergeMessages(prev, list));
        requestAnimationFrame(() => {
          const node = scrollRef.current;
          if (node) node.scrollTop = prevTop + (node.scrollHeight - prevHeight);
        });
      }
    } catch (error) {
      if (isUnauthorized(error)) router.push('/login');
      else
        setNotice(
          error instanceof Error ? error.message : 'Gagal memuat pesan lama.'
        );
    } finally {
      setLoadingOlder(false);
    }
  };

  const send = async () => {
    const body = draft.trim();
    if (!body || slowRemainingMs > 0 || inputLocked || busy || !selection)
      return;
    setNotice(null);
    nearBottomRef.current = true;

    // Thread baru: pesan pertama lewat POST /with/:username.
    if (selection.kind === 'new') {
      setBusy(true);
      try {
        const res = await apiFetch(`/api/dm/with/${selection.username}`, {
          method: 'POST',
          body: JSON.stringify({ body }),
        });
        if (!res?.success) {
          const retry = Number(res?.retryAfterMs || 0);
          if (retry > 0) {
            setSlowUntil(Date.now() + retry);
            setNow(Date.now());
          }
          throw new Error(res?.message || res?.error || 'Pesan gagal terkirim.');
        }
        setDraft('');
        const list = await loadConversations();
        const conv =
          list.find((c) => c.id === Number(res.data?.conversation?.id ?? res.data?.conversationId)) ||
          list.find((c) => c.peer.username === selection.username);
        if (conv) openConversation(conv);
        else if (res.data?.message) {
          setMessages([res.data.message]);
          setThreadState('request_out');
        }
      } catch (error) {
        if (isUnauthorized(error)) router.push('/login');
        else
          setNotice(
            error instanceof Error ? error.message : 'Pesan gagal terkirim.'
          );
      } finally {
        setBusy(false);
      }
      return;
    }

    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      lastSentRef.current = body;
      ws.send(
        JSON.stringify({
          type: 'dm:send',
          conversationId: selection.id,
          body,
        })
      );
      setDraft('');
      return;
    }

    setBusy(true);
    try {
      const res = await apiFetch(
        `/api/dm/conversations/${selection.id}/messages`,
        { method: 'POST', body: JSON.stringify({ body }) }
      );
      if (!res?.success) {
        const retry = Number(res?.retryAfterMs || 0);
        if (retry > 0) {
          setSlowUntil(Date.now() + retry);
          setNow(Date.now());
        }
        throw new Error(res?.message || res?.error || 'Pesan gagal terkirim.');
      }
      if (res.data?.message) {
        setMessages((prev) => mergeMessages(prev, [res.data.message]));
      }
      setDraft('');
      loadConversations().catch(() => {});
    } catch (error) {
      if (isUnauthorized(error)) router.push('/login');
      else
        setNotice(
          error instanceof Error ? error.message : 'Pesan gagal terkirim.'
        );
    } finally {
      setBusy(false);
    }
  };

  const respondRequest = async (action: 'accept' | 'decline') => {
    if (selection?.kind !== 'conv' || busy) return;
    setBusy(true);
    try {
      const res = await apiFetch(
        `/api/dm/conversations/${selection.id}/${action}`,
        { method: 'POST', body: JSON.stringify({}) }
      );
      if (!res?.success) {
        throw new Error(res?.message || res?.error || 'Gagal memproses permintaan.');
      }
      if (action === 'accept') {
        setThreadState('active');
        setConversations((prev) =>
          prev.map((c) =>
            c.id === selection.id ? { ...c, state: 'active' } : c
          )
        );
        setNotice('Permintaan diterima. Sekarang kalian bisa ngobrol bebas.');
      } else {
        setConversations((prev) => prev.filter((c) => c.id !== selection.id));
        setSelection(null);
        setMobileThread(false);
        setPeer(null);
        setMessages([]);
      }
    } catch (error) {
      if (isUnauthorized(error)) router.push('/login');
      else
        setNotice(
          error instanceof Error ? error.message : 'Gagal memproses permintaan.'
        );
    } finally {
      setBusy(false);
    }
  };

  const toggleBlock = async () => {
    if (!peer || busy) return;
    setBusy(true);
    setConfirmBlock(false);
    try {
      const res = await apiFetch(`/api/dm/users/${peer.username}/block`, {
        method: blocked ? 'DELETE' : 'POST',
        body: JSON.stringify({}),
      });
      if (!res?.success) {
        throw new Error(res?.message || res?.error || 'Gagal mengubah blokir.');
      }
      setBlocked(!blocked);
      setMenuOpen(false);
      setNotice(
        blocked
          ? `Blokir @${peer.username} dibuka.`
          : `@${peer.username} diblokir. Dia nggak bisa kirim pesan ke kamu lagi.`
      );
    } catch (error) {
      if (isUnauthorized(error)) router.push('/login');
      else
        setNotice(
          error instanceof Error ? error.message : 'Gagal mengubah blokir.'
        );
    } finally {
      setBusy(false);
    }
  };

  const reportMessage = async (id: number) => {
    setConfirmReportId(null);
    try {
      const res = await apiFetch(`/api/dm/messages/${id}/report`, {
        method: 'POST',
        body: JSON.stringify({}),
      });
      if (!res?.success) {
        throw new Error(res?.message || res?.error || 'Gagal melaporkan pesan.');
      }
      setReportedIds((prev) => new Set(prev).add(id));
      setNotice('Makasih, laporanmu sudah masuk. Nanti aku cek.');
    } catch (error) {
      if (isUnauthorized(error)) router.push('/login');
      else
        setNotice(
          error instanceof Error ? error.message : 'Gagal melaporkan pesan.'
        );
    }
  };

  const startNew = () => {
    const clean = newUsername.trim().toLowerCase().replace(/^@/, '');
    if (!USERNAME_RE.test(clean)) {
      setNotice('Username 3–20 karakter, huruf kecil, angka, atau underscore.');
      return;
    }
    const existing = conversations.find((c) => c.peer.username === clean);
    setNewUsername('');
    if (existing) openConversation(existing);
    else openNewThread(clean);
  };

  return (
    <div className="flex h-[calc(100dvh-9rem)] flex-col md:h-[calc(100dvh-5rem)]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <h1
            className={`${display} flex items-center gap-2.5 text-2xl text-[var(--text)] md:text-3xl`}
          >
            <Mail className="h-6 w-6 shrink-0 text-[var(--accent-text)]" />
            Pesan
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Ngobrol berdua sama user Asuma lain. Yang belum saling kenal masuk
            sebagai permintaan dulu.
          </p>
        </div>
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
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Daftar percakapan */}
        <section
          aria-label="Daftar percakapan"
          className={`w-full flex-col border-[var(--border)] md:flex md:w-80 md:shrink-0 md:border-r ${
            mobileThread ? 'hidden' : 'flex'
          }`}
        >
          <form
            className="flex gap-2 border-b border-[var(--border)] py-3 pr-0 md:pr-3"
            onSubmit={(e) => {
              e.preventDefault();
              startNew();
            }}
          >
            <div className="flex-1">
              <label htmlFor="dm-new-username" className="sr-only">
                Username tujuan pesan baru
              </label>
              <input
                id="dm-new-username"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Username tujuan, mis. didiw"
                autoComplete="off"
                className={`min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--muted)] ${focusRing}`}
              />
            </div>
            <button
              type="submit"
              className={`min-h-11 shrink-0 rounded-md bg-[var(--accent-solid)] px-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-solid-hover)] ${focusRing}`}
            >
              Mulai
            </button>
          </form>

          <div className="min-h-0 flex-1 overflow-y-auto py-2 md:pr-2">
            {loadingList ? (
              <div className="space-y-3 py-2" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex gap-3">
                    <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-[var(--surface-hover)]" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-28 animate-pulse rounded bg-[var(--surface-hover)]" />
                      <div className="h-3 w-2/3 animate-pulse rounded bg-[var(--surface-hover)]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : listError ? (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-center">
                <p className="text-sm text-[var(--muted)]">{listError}</p>
                <button
                  type="button"
                  onClick={() => {
                    setLoadingList(true);
                    setListError(null);
                    loadConversations()
                      .catch((e) =>
                        setListError(
                          e instanceof Error ? e.message : 'Gagal memuat pesan.'
                        )
                      )
                      .finally(() => setLoadingList(false));
                  }}
                  className={`mt-3 min-h-11 rounded-md bg-[var(--accent-solid)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-solid-hover)] ${focusRing}`}
                >
                  Coba lagi
                </button>
              </div>
            ) : conversations.length === 0 ? (
              <p className="py-10 text-center text-sm text-[var(--muted)]">
                Belum ada percakapan. Tulis username di atas buat mulai.
              </p>
            ) : (
              <ul className="space-y-1">
                {conversations.map((conv) => {
                  const active =
                    selection?.kind === 'conv' && selection.id === conv.id;
                  return (
                    <li key={conv.id}>
                      <button
                        type="button"
                        onClick={() => openConversation(conv)}
                        aria-current={active ? 'true' : undefined}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${focusRing} ${
                          active
                            ? 'bg-[var(--surface-hover)]'
                            : 'hover:bg-[var(--surface)]'
                        }`}
                      >
                        <Avatar peer={conv.peer} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-[var(--text)]">
                              {conv.peer.displayName || conv.peer.username}
                            </span>
                            {conv.peer.vip && (
                              <span className="shrink-0 rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-px text-[10px] font-bold tracking-wide text-amber-700 dark:text-amber-400">
                                VIP
                              </span>
                            )}
                            {conv.state === 'request_in' && (
                              <span className="shrink-0 rounded border border-[var(--border)] bg-[var(--surface-hover)] px-1.5 py-px text-[10px] font-bold tracking-wide text-[var(--accent-text)]">
                                Permintaan
                              </span>
                            )}
                          </span>
                          <span className="block truncate text-xs text-[var(--muted)]">
                            {conv.lastMessage
                              ? `${conv.lastMessage.mine ? 'Kamu: ' : ''}${conv.lastMessage.body}`
                              : `@${conv.peer.username}`}
                          </span>
                        </span>
                        <span className="flex shrink-0 flex-col items-end gap-1">
                          <time className={`${mono} text-[11px] text-[var(--muted)]`}>
                            {formatTime(
                              conv.lastMessage?.createdAt ?? conv.updatedAt
                            )}
                          </time>
                          {conv.unread > 0 && (
                            <span
                              className="inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent-solid)] px-1.5 text-[11px] font-bold text-white"
                              aria-label={`${conv.unread} pesan belum dibaca`}
                            >
                              {conv.unread > 99 ? '99+' : conv.unread}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Thread */}
        <section
          aria-label="Isi percakapan"
          className={`min-w-0 flex-1 flex-col md:flex ${
            mobileThread ? 'flex' : 'hidden'
          }`}
        >
          {!selection || !peer ? (
            <div className="flex flex-1 items-center justify-center p-6 text-center">
              <p className="text-sm text-[var(--muted)]">
                Pilih percakapan di kiri, atau mulai yang baru pakai username.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-[var(--border)] py-3 md:pl-4">
                <button
                  type="button"
                  onClick={() => setMobileThread(false)}
                  aria-label="Kembali ke daftar percakapan"
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] md:hidden ${focusRing}`}
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <Avatar peer={peer} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 truncate text-sm font-semibold text-[var(--text)]">
                    {peer.displayName || peer.username}
                    {peer.vip && (
                      <span className="shrink-0 rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-px text-[10px] font-bold tracking-wide text-amber-700 dark:text-amber-400">
                        VIP
                      </span>
                    )}
                  </p>
                  <Link
                    href={`/${peer.username}`}
                    className={`text-xs text-[var(--muted)] hover:text-[var(--accent-text)] hover:underline ${focusRing}`}
                  >
                    @{peer.username}
                  </Link>
                </div>
                <div className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen((v) => !v);
                      setConfirmBlock(false);
                    }}
                    aria-label="Menu percakapan"
                    aria-expanded={menuOpen}
                    className={`flex h-11 w-11 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${focusRing}`}
                  >
                    <MoreVertical className="h-5 w-5" />
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 z-20 mt-1 w-56 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-lg">
                      {confirmBlock ? (
                        <div className="px-2 py-1">
                          <p className="text-xs text-[var(--muted)]">
                            {blocked
                              ? `Buka blokir @${peer.username}?`
                              : `Blokir @${peer.username}? Dia nggak bisa kirim pesan lagi.`}
                          </p>
                          <div className="mt-2 flex gap-2">
                            <button
                              type="button"
                              onClick={toggleBlock}
                              disabled={busy}
                              className={`min-h-9 flex-1 rounded-md bg-red-600 px-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50 ${focusRing}`}
                            >
                              Ya
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmBlock(false)}
                              className={`min-h-9 flex-1 rounded-md border border-[var(--border)] px-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)] ${focusRing}`}
                            >
                              Batal
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmBlock(true)}
                          className={`flex min-h-11 w-full items-center gap-2 rounded-md px-2 text-left text-sm font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400 ${focusRing}`}
                        >
                          <Ban className="h-4 w-4" />
                          {blocked ? 'Buka blokir' : 'Blokir pengguna'}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {threadState === 'request_in' && (
                <div className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 md:ml-4 md:mt-3 md:rounded-xl md:border">
                  <p className="text-sm text-[var(--text)]">
                    <span className="font-semibold">
                      {peer.displayName || peer.username}
                    </span>{' '}
                    mau ngobrol sama kamu. Terima dulu baru bisa balas bebas.
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => respondRequest('accept')}
                      disabled={busy}
                      className={`min-h-11 rounded-md bg-[var(--accent-solid)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-solid-hover)] disabled:opacity-50 ${focusRing}`}
                    >
                      Terima
                    </button>
                    <button
                      type="button"
                      onClick={() => respondRequest('decline')}
                      disabled={busy}
                      className={`min-h-11 rounded-md border border-[var(--border)] px-4 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-hover)] disabled:opacity-50 ${focusRing}`}
                    >
                      Tolak
                    </button>
                  </div>
                </div>
              )}
              {threadState === 'request_out' && (
                <p
                  role="status"
                  className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted)] md:ml-4 md:mt-3 md:rounded-xl md:border"
                >
                  Permintaanmu lagi menunggu diterima{' '}
                  <span className="font-semibold text-[var(--text)]">
                    @{peer.username}
                  </span>
                  . Sementara cuma bisa kirim satu pesan pembuka.
                </p>
              )}
              {blocked && (
                <p
                  role="status"
                  className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted)] md:ml-4 md:mt-3 md:rounded-xl md:border"
                >
                  Kamu memblokir @{peer.username}. Buka blokir dari menu kalau
                  mau ngobrol lagi.
                </p>
              )}

              <div
                ref={scrollRef}
                onScroll={() => {
                  const el = scrollRef.current;
                  if (el)
                    nearBottomRef.current =
                      el.scrollHeight - el.scrollTop - el.clientHeight < 120;
                }}
                className="min-h-0 flex-1 overflow-y-auto py-4 md:pl-4"
                aria-label={`Pesan dengan ${peer.displayName || peer.username}`}
              >
                {loadingThread ? (
                  <div className="space-y-3" aria-busy="true">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className={`h-10 w-2/3 animate-pulse rounded-xl bg-[var(--surface-hover)] ${
                          i % 2 ? 'ml-auto' : ''
                        }`}
                      />
                    ))}
                  </div>
                ) : (
                  <>
                    {hasOlder && (
                      <div className="pb-4 text-center">
                        <button
                          type="button"
                          onClick={loadOlder}
                          disabled={loadingOlder}
                          className={`min-h-11 rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-hover)] disabled:opacity-50 ${focusRing}`}
                        >
                          {loadingOlder ? 'Memuat…' : 'Muat pesan lebih lama'}
                        </button>
                      </div>
                    )}
                    {messages.length === 0 ? (
                      <p className="py-10 text-center text-sm text-[var(--muted)]">
                        Belum ada pesan. Sapa @{peer.username} duluan, gih.
                      </p>
                    ) : (
                      <ul className="space-y-3">
                        {messages.map((message) => (
                          <li
                            key={message.id}
                            className={`flex ${message.mine ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[85%] rounded-xl px-3.5 py-2.5 sm:max-w-[75%] ${
                                message.mine
                                  ? 'bg-[var(--accent-solid)] text-white'
                                  : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
                              }`}
                            >
                              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                                {message.body}
                              </p>
                              <p
                                className={`mt-1 flex items-center justify-end gap-1 text-[11px] ${
                                  message.mine ? 'text-white/80' : 'text-[var(--muted)]'
                                }`}
                              >
                                <time className={mono}>
                                  {formatTime(message.createdAt)}
                                </time>
                                {message.mine &&
                                  (message.readAt ? (
                                    <span
                                      className="inline-flex items-center gap-0.5"
                                      aria-label="Sudah dibaca"
                                      title="Sudah dibaca"
                                    >
                                      <CheckCheck className="h-3.5 w-3.5" />
                                    </span>
                                  ) : (
                                    <span
                                      className="inline-flex items-center"
                                      aria-label="Terkirim"
                                      title="Terkirim"
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                    </span>
                                  ))}
                              </p>
                              {!message.mine &&
                                (reportedIds.has(message.id) ? (
                                  <p className="mt-1 text-[11px] text-[var(--muted)]">
                                    Sudah dilaporkan
                                  </p>
                                ) : confirmReportId === message.id ? (
                                  <span className="mt-1 flex items-center gap-1 text-[11px] text-[var(--muted)]">
                                    Laporkan pesan ini?
                                    <button
                                      type="button"
                                      onClick={() => reportMessage(message.id)}
                                      className={`inline-flex min-h-7 items-center rounded px-1.5 font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400 ${focusRing}`}
                                    >
                                      Ya
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmReportId(null)}
                                      className={`inline-flex min-h-7 items-center rounded px-1.5 font-medium hover:bg-[var(--surface-hover)] ${focusRing}`}
                                    >
                                      Batal
                                    </button>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmReportId(message.id)}
                                    className={`mt-0.5 inline-flex min-h-7 items-center gap-1 rounded px-1.5 text-[11px] font-medium text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${focusRing}`}
                                  >
                                    <Flag className="h-3 w-3" />
                                    Laporkan
                                  </button>
                                ))}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                )}
              </div>

              <div className="sticky bottom-0 border-t border-[var(--border)] bg-[var(--bg)] pb-[env(safe-area-inset-bottom)] pt-3 md:pl-4">
                {notice && (
                  <p
                    role="alert"
                    className="mb-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-300"
                  >
                    {notice}
                  </p>
                )}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    send();
                  }}
                  className="flex items-end gap-2"
                >
                  <div className="flex-1">
                    <label htmlFor="dm-input" className="sr-only">
                      Tulis pesan untuk {peer.displayName || peer.username}
                    </label>
                    <textarea
                      id="dm-input"
                      value={draft}
                      onChange={(e) =>
                        setDraft(e.target.value.slice(0, MAX_LENGTH))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          send();
                        }
                      }}
                      rows={1}
                      maxLength={MAX_LENGTH}
                      disabled={inputLocked}
                      placeholder={
                        blocked
                          ? 'Pengguna ini kamu blokir'
                          : threadState === 'request_out' && mineCount >= 1
                            ? 'Menunggu permintaan diterima…'
                            : slowRemainingMs > 0
                              ? `Sabar, bisa kirim lagi dalam ${slowSeconds} detik…`
                              : `Pesan untuk @${peer.username}…`
                      }
                      className={`max-h-32 min-h-11 w-full resize-y rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted)] disabled:opacity-60 ${focusRing}`}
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
                      disabled={
                        !draft.trim() || slowRemainingMs > 0 || inputLocked || busy
                      }
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-md bg-[var(--accent-solid)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-solid-hover)] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
                    >
                      <Send className="h-4 w-4" />
                      {slowRemainingMs > 0 ? `${slowSeconds}s` : 'Kirim'}
                    </button>
                  </div>
                </form>
                {!connected && (
                  <p className="mt-2 text-xs text-[var(--muted)]" role="status">
                    Koneksi real-time lagi putus, pesan tetap bisa dikirim lewat
                    jalur biasa kok.
                  </p>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
