'use client';

import Link from 'next/link';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Ban,
  Check,
  CheckCheck,
  CornerUpLeft,
  Eye,
  Flag,
  LayoutDashboard,
  LogOut,
  MoreVertical,
  Plus,
  Search,
  Send,
  Settings,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { apiFetch, getToken, isUnauthorized, removeToken } from '@/lib/auth';

const display =
  'font-[family-name:var(--font-archivo)] font-extrabold tracking-tight [font-stretch:112%]';
const mono = 'font-[family-name:var(--font-jetbrains)]';
const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-solid)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]';

const ROOM_MAX = 500;
const DM_MAX = 1000;
const PAGE_SIZE = 50;
const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

type Presence = { online: number; connections: number };
type RoomMessage = {
  id: number;
  username: string;
  displayName: string;
  vip?: boolean;
  views?: number;
  role?: 'owner' | 'admin' | null;
  body: string;
  replyTo?: number | null;
  createdAt: number | string;
  mine?: boolean;
};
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
  | { kind: 'room' }
  | { kind: 'conv'; id: number }
  | { kind: 'new'; username: string };

function formatListTime(value: number | string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const today = new Date();
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOf(today) - startOf(date)) / 86400000);
  if (diffDays === 0)
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  if (diffDays === 1) return 'Kemarin';
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

function formatTime(value: number | string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const today = new Date();
  const sameDay =
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();
  const time = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  if (sameDay) return time;
  return `${date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}, ${time}`;
}

function dayKey(value: number | string) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function formatDayLabel(value: number | string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOf(new Date()) - startOf(date)) / 86400000);
  if (diffDays === 0) return 'Hari ini';
  if (diffDays === 1) return 'Kemarin';
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function DateSeparator({ value }: { value: number | string }) {
  return (
    <li aria-hidden="true" className="flex justify-center py-1">
      <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[11px] font-medium text-[var(--muted)]">
        {formatDayLabel(value)}
      </span>
    </li>
  );
}

function RoleBadge({ role }: { role?: 'owner' | 'admin' | null }) {
  if (!role) return null;
  return role === 'owner' ? (
    <span className="shrink-0 rounded bg-[var(--accent-solid)] px-1.5 py-px text-[10px] font-bold tracking-wide text-white">
      OWNER
    </span>
  ) : (
    <span className="shrink-0 rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-px text-[10px] font-bold tracking-wide text-amber-700 dark:text-amber-400">
      ADMIN
    </span>
  );
}

function mergeById<T extends { id: number }>(current: T[], incoming: T[]) {
  const byId = new Map(current.map((m) => [m.id, m]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

function Avatar({
  name,
  size = 'h-12 w-12 text-base',
}: {
  name: string;
  size?: string;
}) {
  const initial = (name || '?').trim().charAt(0).toUpperCase();
  return (
    <div
      aria-hidden="true"
      className={`flex ${size} shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-hover)] font-bold text-[var(--accent-text)]`}
    >
      {initial}
    </div>
  );
}

function VipBadge() {
  return (
    <span className="shrink-0 rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-px text-[10px] font-bold tracking-wide text-amber-700 dark:text-amber-400">
      VIP
    </span>
  );
}

export default function MessagesApp() {
  const router = useRouter();

  const [selection, setSelection] = useState<Selection>({ kind: 'room' });
  const [mobileThread, setMobileThread] = useState(false);
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [connected, setConnected] = useState(false);
  const [presence, setPresence] = useState<Presence | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  // Room Chat (global)
  const [roomMessages, setRoomMessages] = useState<RoomMessage[]>([]);
  const [roomLast, setRoomLast] = useState<RoomMessage | null>(null);
  const [roomLoading, setRoomLoading] = useState(true);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [roomOlder, setRoomOlder] = useState(false);
  const [roomHasOlder, setRoomHasOlder] = useState(false);
  const [roomDraft, setRoomDraft] = useState('');
  const [replyTo, setReplyTo] = useState<RoomMessage | null>(null);
  const [roomSlowUntil, setRoomSlowUntil] = useState(0);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [confirmRoomReportId, setConfirmRoomReportId] = useState<number | null>(null);
  const [reportedRoomIds, setReportedRoomIds] = useState<Set<number>>(new Set());

  // DM
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [totalUnread, setTotalUnread] = useState(0);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [peer, setPeer] = useState<Peer | null>(null);
  const [threadState, setThreadState] = useState<ConvState>('active');
  const [dmMessages, setDmMessages] = useState<DmMessage[]>([]);
  const [dmLoading, setDmLoading] = useState(false);
  const [dmOlder, setDmOlder] = useState(false);
  const [dmHasOlder, setDmHasOlder] = useState(false);
  const [dmDraft, setDmDraft] = useState('');
  const [dmSlowUntil, setDmSlowUntil] = useState(0);
  const [threadMenuOpen, setThreadMenuOpen] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [confirmDmReportId, setConfirmDmReportId] = useState<number | null>(null);
  const [reportedDmIds, setReportedDmIds] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const [roomTyping, setRoomTyping] = useState<
    Record<string, { displayName: string; expiresAt: number }>
  >({});
  const [dmTyping, setDmTyping] = useState<
    Record<number, { username: string; expiresAt: number }>
  >({});

  const wsRef = useRef<WebSocket | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const nearBottomRef = useRef(true);
  const skipAutoScrollRef = useRef(false);
  const selectionRef = useRef<Selection>(selection);
  selectionRef.current = selection;
  const lastRoomSentRef = useRef<{ body: string; replyTo: RoomMessage | null } | null>(null);
  const lastDmSentRef = useRef<string | null>(null);
  const reportedViewsRef = useRef<Set<number>>(new Set());
  const pendingViewsRef = useRef<Set<number>>(new Set());
  const viewFlushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingSentRef = useRef<Record<string, number>>({});

  // Menu titik tiga: Escape menutup, sama seperti tombolnya.
  useEffect(() => {
    if (!menuOpen && !threadMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      setThreadMenuOpen(false);
      setConfirmBlock(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen, threadMenuOpen]);

  const roomSlowMs = Math.max(0, roomSlowUntil - now);
  const dmSlowMs = Math.max(0, dmSlowUntil - now);
  const mineDmCount = dmMessages.filter((m) => m.mine).length;
  const dmInputLocked = blocked || (threadState === 'request_out' && mineDmCount >= 1);

  useEffect(() => {
    if (roomSlowMs <= 0 && dmSlowMs <= 0) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [roomSlowMs > 0, dmSlowMs > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('asuma:dm-unread', { detail: totalUnread }));
  }, [totalUnread]);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  const activeCount =
    selection.kind === 'room' ? roomMessages.length : dmMessages.length;
  useEffect(() => {
    if (skipAutoScrollRef.current) {
      skipAutoScrollRef.current = false;
      return;
    }
    if (nearBottomRef.current) scrollToBottom();
  }, [activeCount, selection, scrollToBottom]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    nearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  };

  // Indikator mengetik hilang sendiri 3 detik setelah event terakhir.
  useEffect(() => {
    if (!Object.keys(roomTyping).length && !Object.keys(dmTyping).length) return;
    const timer = setInterval(() => {
      const t = Date.now();
      setRoomTyping((prev) =>
        Object.fromEntries(Object.entries(prev).filter(([, v]) => v.expiresAt > t))
      );
      setDmTyping((prev) =>
        Object.fromEntries(
          Object.entries(prev).filter(([, v]) => v.expiresAt > t)
        ) as typeof prev
      );
    }, 500);
    return () => clearInterval(timer);
  }, [roomTyping, dmTyping]);

  const flushViews = useCallback(() => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN || pendingViewsRef.current.size === 0) return;
    const ids = [...pendingViewsRef.current];
    pendingViewsRef.current.clear();
    ids.forEach((id) => reportedViewsRef.current.add(id));
    ws.send(JSON.stringify({ type: 'chat:view', ids }));
  }, []);

  const queueView = useCallback(
    (id: number) => {
      if (reportedViewsRef.current.has(id) || pendingViewsRef.current.has(id)) return;
      pendingViewsRef.current.add(id);
      if (viewFlushTimerRef.current) clearTimeout(viewFlushTimerRef.current);
      viewFlushTimerRef.current = setTimeout(flushViews, 500);
    },
    [flushViews]
  );

  // Laporkan pesan Room Chat yang benar-benar masuk layar (batch + dedupe).
  useEffect(() => {
    if (selection.kind !== 'room') return;
    const root = scrollRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = Number((entry.target as HTMLElement).dataset.msgId);
          if (id) queueView(id);
        }
      },
      { root, threshold: 0.5 }
    );
    root.querySelectorAll('[data-msg-id]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [selection, roomMessages, queueView]);

  const sendTyping = useCallback((key: string, payload: Record<string, unknown>) => {
    const t = Date.now();
    if (t - (lastTypingSentRef.current[key] || 0) < 2000) return;
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    lastTypingSentRef.current[key] = t;
    ws.send(JSON.stringify(payload));
  }, []);

  const fail = useCallback(
    (error: unknown, fallback: string) => {
      if (isUnauthorized(error)) {
        router.push('/login');
        return;
      }
      setNotice(error instanceof Error ? error.message : fallback);
    },
    [router]
  );

  /* ------------------------------ muat data ------------------------------ */

  const loadConversations = useCallback(async (): Promise<Conversation[]> => {
    const res = await apiFetch('/api/dm/conversations');
    if (!res?.success) throw new Error(res?.message || res?.error || 'Gagal memuat obrolan.');
    const list: Conversation[] = res.data?.conversations || [];
    setConversations(list);
    setTotalUnread(
      Number(res.data?.totalUnread ?? list.reduce((s, c) => s + Number(c.unread || 0), 0))
    );
    return list;
  }, []);

  const loadRoom = useCallback(async () => {
    setRoomLoading(true);
    setRoomError(null);
    try {
      const res = await apiFetch(`/api/chat/global?limit=${PAGE_SIZE}`);
      if (!res?.success) throw new Error(res?.message || res?.error || 'Gagal memuat Room Chat.');
      const list: RoomMessage[] = res.data?.messages || [];
      setRoomMessages((prev) => mergeById(prev, list));
      setRoomHasOlder(list.length >= PAGE_SIZE);
      if (list.length) setRoomLast(list[list.length - 1]);
      if (res.data?.presence) setPresence(res.data.presence);
      nearBottomRef.current = true;
      requestAnimationFrame(() => scrollToBottom('auto'));
    } catch (error) {
      if (isUnauthorized(error)) router.push('/login');
      else setRoomError(error instanceof Error ? error.message : 'Gagal memuat Room Chat.');
    } finally {
      setRoomLoading(false);
    }
  }, [router, scrollToBottom]);

  const openConversation = useCallback(
    async (conv: Conversation) => {
      setSelection({ kind: 'conv', id: conv.id });
      setMobileThread(true);
      setPeer(conv.peer);
      setThreadState(conv.state);
      setDmMessages([]);
      setDmHasOlder(false);
      setNotice(null);
      setThreadMenuOpen(false);
      setConfirmBlock(false);
      setDmLoading(true);
      nearBottomRef.current = true;
      if (conv.unread > 0) {
        setConversations((prev) =>
          prev.map((c) => (c.id === conv.id ? { ...c, unread: 0 } : c))
        );
        setTotalUnread((prev) => Math.max(0, prev - conv.unread));
      }
      try {
        const [res, blocksRes] = await Promise.all([
          apiFetch(`/api/dm/conversations/${conv.id}/messages?limit=${PAGE_SIZE}`),
          apiFetch('/api/dm/blocks').catch(() => null),
        ]);
        if (!res?.success)
          throw new Error(res?.message || res?.error || 'Gagal memuat percakapan.');
        const list: DmMessage[] = res.data?.messages || [];
        setDmMessages(list);
        setDmHasOlder(list.length >= PAGE_SIZE);
        if (res.data?.peer) setPeer(res.data.peer);
        if (res.data?.state) setThreadState(res.data.state);
        const blocks: any[] = blocksRes?.data?.blocks || blocksRes?.data || [];
        setBlocked(
          Array.isArray(blocks) &&
            blocks.some(
              (b) => (typeof b === 'string' ? b : b?.username) === conv.peer.username
            )
        );
        requestAnimationFrame(() => scrollToBottom('auto'));
      } catch (error) {
        fail(error, 'Gagal memuat percakapan.');
      } finally {
        setDmLoading(false);
      }
    },
    [fail, scrollToBottom]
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
    setDmMessages([]);
    setDmHasOlder(false);
    setBlocked(false);
    setNotice(null);
    setThreadMenuOpen(false);
    setNewOpen(false);
  }, []);

  const openRoom = useCallback(() => {
    setSelection({ kind: 'room' });
    setMobileThread(true);
    setNotice(null);
    nearBottomRef.current = true;
    requestAnimationFrame(() => scrollToBottom('auto'));
  }, [scrollToBottom]);

  useEffect(() => {
    if (!getToken()) {
      router.push('/login');
      return;
    }
    let cancelled = false;
    loadRoom();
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
        if (isUnauthorized(error)) router.push('/login');
        else setListError(error instanceof Error ? error.message : 'Gagal memuat obrolan.');
      } finally {
        if (!cancelled) setListLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadRoom, loadConversations, openConversation, openNewThread, router]);

  /* ------------------------------ WebSocket ------------------------------ */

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
      if (old && (old.readyState === WebSocket.CONNECTING || old.readyState === WebSocket.OPEN)) {
        old.onopen = old.onmessage = old.onclose = old.onerror = null;
        try { old.close(); } catch { /* abaikan */ }
      }
      let ws: WebSocket;
      try {
        ws = new WebSocket(`wss://api.asuma.my.id/ws?token=${encodeURIComponent(token as string)}`);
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
          try { ws.close(); } catch { /* abaikan */ }
          handleFailure();
        }
      }, 6000);

      ws.onopen = () => {
        opened = true;
        attempt = 0;
        if (handshakeTimer) clearTimeout(handshakeTimer);
        setConnected(true);
        flushViews();
      };

      ws.onmessage = (event) => {
        let data: any;
        try { data = JSON.parse(event.data); } catch { return; }
        const sel = selectionRef.current;

        if (data.type === 'presence') {
          setPresence({ online: Number(data.online || 0), connections: Number(data.connections || 0) });
        } else if (data.type === 'chat:message' && data.message) {
          setRoomMessages((prev) => mergeById(prev, [data.message]));
          setRoomLast(data.message);
          lastRoomSentRef.current = null;
          if (data.message.username) {
            setRoomTyping((prev) => {
              const next = { ...prev };
              delete next[data.message.username];
              return next;
            });
          }
        } else if (data.type === 'chat:views' && Array.isArray(data.views)) {
          const byId = new Map<number, number>(
            data.views.map((v: any) => [Number(v.id), Number(v.views || 0)])
          );
          setRoomMessages((prev) =>
            prev.map((m) => (byId.has(m.id) ? { ...m, views: byId.get(m.id) } : m))
          );
          setRoomLast((prev) =>
            prev && byId.has(prev.id) ? { ...prev, views: byId.get(prev.id) } : prev
          );
        } else if (data.type === 'chat:typing' && data.username) {
          setRoomTyping((prev) => ({
            ...prev,
            [data.username]: {
              displayName: data.displayName || data.username,
              expiresAt: Date.now() + 3000,
            },
          }));
        } else if (data.type === 'chat:deleted' && data.id != null) {
          setRoomMessages((prev) => prev.filter((m) => m.id !== data.id));
        } else if (data.type === 'chat:error') {
          const retry = Number(data.retryAfterMs || 0);
          if (retry > 0) { setRoomSlowUntil(Date.now() + retry); setNow(Date.now()); }
          setNotice(data.message || data.error || 'Pesan gagal terkirim.');
          if (lastRoomSentRef.current) {
            setRoomDraft((prev) => prev || lastRoomSentRef.current!.body);
            setReplyTo((prev) => prev || lastRoomSentRef.current!.replyTo);
            lastRoomSentRef.current = null;
          }
        } else if (data.type === 'dm:message' && data.message) {
          const convId = Number(data.conversationId);
          const isOpen = sel.kind === 'conv' && sel.id === convId;
          if (isOpen) {
            setDmMessages((prev) => mergeById(prev, [data.message]));
            lastDmSentRef.current = null;
          }
          setConversations((prev) => {
            const existing = prev.find((c) => c.id === convId);
            if (!existing) {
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
              unread: isOpen || data.message.mine ? existing.unread : existing.unread + 1,
              updatedAt: data.message.createdAt,
            };
            return [updated, ...prev.filter((c) => c.id !== convId)];
          });
          if (!isOpen && !data.message.mine) setTotalUnread((prev) => prev + 1);
          setDmTyping((prev) => {
            const next = { ...prev };
            delete next[convId];
            return next;
          });
        } else if (data.type === 'dm:typing' && data.conversationId != null) {
          setDmTyping((prev) => ({
            ...prev,
            [Number(data.conversationId)]: {
              username: data.username || '',
              expiresAt: Date.now() + 3000,
            },
          }));
        } else if (data.type === 'dm:read') {
          if (sel.kind === 'conv' && sel.id === Number(data.conversationId)) {
            setDmMessages((prev) =>
              prev.map((m) => (m.mine && !m.readAt ? { ...m, readAt: data.readAt } : m))
            );
          }
        } else if (data.type === 'dm:error') {
          const retry = Number(data.retryAfterMs || 0);
          if (retry > 0) { setDmSlowUntil(Date.now() + retry); setNow(Date.now()); }
          setNotice(data.message || data.error || 'Pesan gagal terkirim.');
          if (lastDmSentRef.current) {
            setDmDraft((prev) => prev || lastDmSentRef.current!);
            lastDmSentRef.current = null;
          }
        }
        // init/event trading bukan urusan halaman ini.
      };

      ws.onclose = handleFailure;
      ws.onerror = () => {
        try { ws.close(); } catch { handleFailure(); }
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
        try { ws.close(); } catch { /* abaikan */ }
        wsRef.current = null;
      }
    };
  }, [loadConversations, flushViews]);

  /* ------------------------------ aksi Room ------------------------------ */

  const loadRoomOlder = async () => {
    const oldest = roomMessages[0];
    if (!oldest || roomOlder) return;
    setRoomOlder(true);
    const el = scrollRef.current;
    const prevHeight = el?.scrollHeight || 0;
    const prevTop = el?.scrollTop || 0;
    try {
      const res = await apiFetch(`/api/chat/global?before=${oldest.id}&limit=${PAGE_SIZE}`);
      if (!res?.success) throw new Error(res?.message || res?.error || 'Gagal memuat pesan lama.');
      const list: RoomMessage[] = res.data?.messages || [];
      setRoomHasOlder(list.length >= PAGE_SIZE);
      if (list.length) {
        skipAutoScrollRef.current = true;
        setRoomMessages((prev) => mergeById(prev, list));
        requestAnimationFrame(() => {
          const node = scrollRef.current;
          if (node) node.scrollTop = prevTop + (node.scrollHeight - prevHeight);
        });
      }
    } catch (error) {
      fail(error, 'Gagal memuat pesan lama.');
    } finally {
      setRoomOlder(false);
    }
  };

  const sendRoom = async () => {
    const body = roomDraft.trim();
    if (!body || roomSlowMs > 0) return;
    const payload: { body: string; replyTo?: number } = { body };
    if (replyTo) payload.replyTo = replyTo.id;
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      lastRoomSentRef.current = { body, replyTo };
      ws.send(JSON.stringify({ type: 'chat:send', ...payload }));
      setRoomDraft('');
      setReplyTo(null);
      setNotice(null);
      nearBottomRef.current = true;
      return;
    }
    try {
      const res = await apiFetch('/api/chat/global', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (!res?.success) {
        const retry = Number(res?.retryAfterMs || 0);
        if (retry > 0) { setRoomSlowUntil(Date.now() + retry); setNow(Date.now()); }
        throw new Error(res?.message || res?.error || 'Pesan gagal terkirim.');
      }
      if (res.data?.message) {
        setRoomMessages((prev) => mergeById(prev, [res.data.message]));
        setRoomLast(res.data.message);
      }
      setRoomDraft('');
      setReplyTo(null);
      setNotice(null);
      nearBottomRef.current = true;
    } catch (error) {
      fail(error, 'Pesan gagal terkirim.');
    }
  };

  const deleteRoomMessage = async (id: number) => {
    setConfirmDeleteId(null);
    try {
      const res = await apiFetch(`/api/chat/global/${id}`, { method: 'DELETE' });
      if (!res?.success) throw new Error(res?.message || res?.error || 'Gagal menghapus pesan.');
      setRoomMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (error) {
      fail(error, 'Gagal menghapus pesan.');
    }
  };

  const reportRoomMessage = async (id: number) => {
    setConfirmRoomReportId(null);
    try {
      const res = await apiFetch(`/api/chat/global/${id}/report`, {
        method: 'POST',
        body: JSON.stringify({}),
      });
      if (!res?.success) throw new Error(res?.message || res?.error || 'Gagal melaporkan pesan.');
      setReportedRoomIds((prev) => new Set(prev).add(id));
      setNotice('Laporan terkirim.');
    } catch (error) {
      fail(error, 'Gagal melaporkan pesan.');
    }
  };

  /* ------------------------------ aksi DM ------------------------------ */

  const loadDmOlder = async () => {
    if (selection.kind !== 'conv' || dmOlder) return;
    const oldest = dmMessages[0];
    if (!oldest) return;
    setDmOlder(true);
    const el = scrollRef.current;
    const prevHeight = el?.scrollHeight || 0;
    const prevTop = el?.scrollTop || 0;
    try {
      const res = await apiFetch(
        `/api/dm/conversations/${selection.id}/messages?before=${oldest.id}&limit=${PAGE_SIZE}`
      );
      if (!res?.success) throw new Error(res?.message || res?.error || 'Gagal memuat pesan lama.');
      const list: DmMessage[] = res.data?.messages || [];
      setDmHasOlder(list.length >= PAGE_SIZE);
      if (list.length) {
        skipAutoScrollRef.current = true;
        setDmMessages((prev) => mergeById(prev, list));
        requestAnimationFrame(() => {
          const node = scrollRef.current;
          if (node) node.scrollTop = prevTop + (node.scrollHeight - prevHeight);
        });
      }
    } catch (error) {
      fail(error, 'Gagal memuat pesan lama.');
    } finally {
      setDmOlder(false);
    }
  };

  const sendDm = async () => {
    const body = dmDraft.trim();
    if (!body || dmSlowMs > 0 || dmInputLocked || busy || selection.kind === 'room') return;
    setNotice(null);
    nearBottomRef.current = true;

    if (selection.kind === 'new') {
      setBusy(true);
      try {
        const res = await apiFetch(`/api/dm/with/${selection.username}`, {
          method: 'POST',
          body: JSON.stringify({ body }),
        });
        if (!res?.success) {
          const retry = Number(res?.retryAfterMs || 0);
          if (retry > 0) { setDmSlowUntil(Date.now() + retry); setNow(Date.now()); }
          throw new Error(res?.message || res?.error || 'Pesan gagal terkirim.');
        }
        setDmDraft('');
        const list = await loadConversations();
        const conv =
          list.find((c) => c.id === Number(res.data?.conversation?.id ?? res.data?.conversationId)) ||
          list.find((c) => c.peer.username === selection.username);
        if (conv) openConversation(conv);
        else if (res.data?.message) {
          setDmMessages([res.data.message]);
          setThreadState('request_out');
        }
      } catch (error) {
        fail(error, 'Pesan gagal terkirim.');
      } finally {
        setBusy(false);
      }
      return;
    }

    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      lastDmSentRef.current = body;
      ws.send(JSON.stringify({ type: 'dm:send', conversationId: selection.id, body }));
      setDmDraft('');
      return;
    }
    setBusy(true);
    try {
      const res = await apiFetch(`/api/dm/conversations/${selection.id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ body }),
      });
      if (!res?.success) {
        const retry = Number(res?.retryAfterMs || 0);
        if (retry > 0) { setDmSlowUntil(Date.now() + retry); setNow(Date.now()); }
        throw new Error(res?.message || res?.error || 'Pesan gagal terkirim.');
      }
      if (res.data?.message) setDmMessages((prev) => mergeById(prev, [res.data.message]));
      setDmDraft('');
      loadConversations().catch(() => {});
    } catch (error) {
      fail(error, 'Pesan gagal terkirim.');
    } finally {
      setBusy(false);
    }
  };

  const respondRequest = async (action: 'accept' | 'decline') => {
    if (selection.kind !== 'conv' || busy) return;
    setBusy(true);
    try {
      const res = await apiFetch(`/api/dm/conversations/${selection.id}/${action}`, {
        method: 'POST',
        body: JSON.stringify({}),
      });
      if (!res?.success) throw new Error(res?.message || res?.error || 'Gagal memproses permintaan.');
      if (action === 'accept') {
        setThreadState('active');
        setConversations((prev) =>
          prev.map((c) => (c.id === selection.id ? { ...c, state: 'active' } : c))
        );
      } else {
        setConversations((prev) => prev.filter((c) => c.id !== selection.id));
        setSelection({ kind: 'room' });
        setMobileThread(false);
        setPeer(null);
        setDmMessages([]);
      }
    } catch (error) {
      fail(error, 'Gagal memproses permintaan.');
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
      if (!res?.success) throw new Error(res?.message || res?.error || 'Gagal mengubah blokir.');
      setBlocked(!blocked);
      setThreadMenuOpen(false);
      setNotice(blocked ? `Blokir @${peer.username} dibuka.` : `@${peer.username} diblokir.`);
    } catch (error) {
      fail(error, 'Gagal mengubah blokir.');
    } finally {
      setBusy(false);
    }
  };

  const reportDmMessage = async (id: number) => {
    setConfirmDmReportId(null);
    try {
      const res = await apiFetch(`/api/dm/messages/${id}/report`, {
        method: 'POST',
        body: JSON.stringify({}),
      });
      if (!res?.success) throw new Error(res?.message || res?.error || 'Gagal melaporkan pesan.');
      setReportedDmIds((prev) => new Set(prev).add(id));
      setNotice('Laporan terkirim.');
    } catch (error) {
      fail(error, 'Gagal melaporkan pesan.');
    }
  };

  const markAllRead = async () => {
    setMenuOpen(false);
    const unreadConvs = conversations.filter((c) => c.unread > 0);
    if (!unreadConvs.length) return;
    // Membuka thread menandai terbaca di server; pakai jalur yang sama.
    await Promise.all(
      unreadConvs.map((c) =>
        apiFetch(`/api/dm/conversations/${c.id}/messages?limit=1`).catch(() => null)
      )
    );
    setConversations((prev) => prev.map((c) => ({ ...c, unread: 0 })));
    setTotalUnread(0);
  };

  const startNew = () => {
    const clean = newUsername.trim().toLowerCase().replace(/^@/, '');
    if (!USERNAME_RE.test(clean)) {
      setNotice('Username 3–20 karakter, huruf kecil, angka, atau underscore.');
      return;
    }
    const existing = conversations.find((c) => c.peer.username === clean);
    setNewUsername('');
    setNewOpen(false);
    if (existing) openConversation(existing);
    else openNewThread(clean);
  };

  const roomById = useMemo(() => new Map(roomMessages.map((m) => [m.id, m])), [roomMessages]);
  const q = query.trim().toLowerCase();
  const roomMatches =
    !q ||
    'room chat'.includes(q) ||
    (roomLast?.body || '').toLowerCase().includes(q) ||
    (roomLast?.username || '').toLowerCase().includes(q);
  const filteredConvs = conversations.filter(
    (c) =>
      !q ||
      c.peer.displayName.toLowerCase().includes(q) ||
      c.peer.username.toLowerCase().includes(q) ||
      (c.lastMessage?.body || '').toLowerCase().includes(q)
  );

  /* ------------------------------ render ------------------------------ */

  const roomTypingNames = Object.values(roomTyping).map((v) => v.displayName);
  const roomTypingLabel = roomTypingNames.length
    ? roomTypingNames.length === 1
      ? `${roomTypingNames[0]} sedang mengetik…`
      : `${roomTypingNames[0]} dan ${roomTypingNames.length - 1} lainnya sedang mengetik…`
    : null;
  const dmTypingLabel =
    selection.kind === 'conv' && dmTyping[selection.id]
      ? `${peer?.displayName || peer?.username || 'Dia'} sedang mengetik…`
      : null;

  const rowBase =
    'flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition-colors';
  const isRoom = selection.kind === 'room';

  return (
    <div className="flex h-full w-full overflow-hidden bg-[var(--bg)]">
      {/* ---------- daftar obrolan ---------- */}
      <section
        aria-label="Daftar obrolan"
        className={`relative w-full flex-col border-[var(--border)] md:flex md:w-[340px] md:shrink-0 md:border-r ${
          mobileThread ? 'hidden' : 'flex'
        }`}
      >
        <div className="px-4 pb-3 pt-[max(1rem,env(safe-area-inset-top))]">
          <div className="flex items-center justify-between gap-3">
            <h1 className={`${display} text-[28px] leading-none text-[var(--text)]`}>Chat</h1>
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Menu chat"
                aria-expanded={menuOpen}
                className={`flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:text-[var(--text)] ${focusRing}`}
              >
                <MoreVertical className="h-5 w-5" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 z-30 mt-2 w-60 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-xl">
                  <button
                    type="button"
                    onClick={markAllRead}
                    disabled={totalUnread === 0}
                    className={`flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] disabled:opacity-40 ${focusRing}`}
                  >
                    <CheckCheck className="h-4 w-4 text-[var(--accent-text)]" />
                    Tandai semua dibaca
                  </button>
                  <Link
                    href="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className={`flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] ${focusRing}`}
                  >
                    <LayoutDashboard className="h-4 w-4 text-[var(--accent-text)]" />
                    Dashboard
                  </Link>
                  <Link
                    href="/settings"
                    onClick={() => setMenuOpen(false)}
                    className={`flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] ${focusRing}`}
                  >
                    <Settings className="h-4 w-4 text-[var(--accent-text)]" />
                    Pengaturan
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      removeToken();
                      router.push('/login');
                    }}
                    className={`flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)] ${focusRing}`}
                  >
                    <LogOut className="h-4 w-4 text-[var(--accent-text)]" />
                    Keluar
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[var(--muted)]" />
            <label htmlFor="chat-search" className="sr-only">
              Cari obrolan
            </label>
            <input
              id="chat-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari obrolan"
              autoComplete="off"
              className={`min-h-12 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] pl-11 pr-4 text-sm text-[var(--text)] placeholder:text-[var(--muted)] ${focusRing}`}
            />
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-24">
          {roomMatches && (
            <button
              type="button"
              onClick={openRoom}
              aria-current={isRoom ? 'true' : undefined}
              className={`${rowBase} ${focusRing} ${
                isRoom ? 'bg-[var(--surface-hover)]' : 'hover:bg-[var(--surface)]'
              }`}
            >
              <span className="relative shrink-0">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-solid)] text-white">
                  <Users className="h-5 w-5" />
                </span>
                {connected && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[var(--bg)] bg-emerald-500"
                  />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold text-[var(--text)]">
                  Room Chat
                </span>
                <span className="block truncate text-[13px] text-[var(--muted)]">
                  {roomLast
                    ? `${roomLast.mine ? 'Kamu' : roomLast.displayName || roomLast.username}: ${roomLast.body}`
                    : 'Belum ada pesan'}
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1">
                {roomLast && (
                  <time className="text-[11px] text-[var(--muted)]">
                    {formatListTime(roomLast.createdAt)}
                  </time>
                )}
                {presence && (
                  <span className="text-[11px] font-medium text-[var(--accent-text)]">
                    {presence.online.toLocaleString('id-ID')} online
                  </span>
                )}
              </span>
            </button>
          )}

          {listLoading ? (
            <div className="space-y-1 px-1 pt-2" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-3 px-2 py-2">
                  <div className="h-12 w-12 shrink-0 animate-pulse rounded-full bg-[var(--surface-hover)]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-28 animate-pulse rounded bg-[var(--surface-hover)]" />
                    <div className="h-3 w-2/3 animate-pulse rounded bg-[var(--surface-hover)]" />
                  </div>
                </div>
              ))}
            </div>
          ) : listError ? (
            <div className="mx-2 mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-center">
              <p className="text-sm text-[var(--muted)]">{listError}</p>
              <button
                type="button"
                onClick={() => {
                  setListLoading(true);
                  setListError(null);
                  loadConversations()
                    .catch((e) => setListError(e instanceof Error ? e.message : 'Gagal memuat obrolan.'))
                    .finally(() => setListLoading(false));
                }}
                className={`mt-3 min-h-11 rounded-full bg-[var(--accent-solid)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-solid-hover)] ${focusRing}`}
              >
                Coba lagi
              </button>
            </div>
          ) : filteredConvs.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-[var(--muted)]">
              {q ? 'Tidak ditemukan.' : 'Belum ada percakapan. Tekan + untuk memulai.'}
            </p>
          ) : (
            <ul>
              {filteredConvs.map((conv) => {
                const active = selection.kind === 'conv' && selection.id === conv.id;
                return (
                  <li key={conv.id}>
                    <button
                      type="button"
                      onClick={() => openConversation(conv)}
                      aria-current={active ? 'true' : undefined}
                      className={`${rowBase} ${focusRing} ${
                        active ? 'bg-[var(--surface-hover)]' : 'hover:bg-[var(--surface)]'
                      }`}
                    >
                      <Avatar name={conv.peer.displayName || conv.peer.username} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-[15px] font-semibold text-[var(--text)]">
                            {conv.peer.displayName || conv.peer.username}
                          </span>
                          {conv.peer.vip && <VipBadge />}
                          {conv.state === 'request_in' && (
                            <span className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface-hover)] px-2 py-px text-[10px] font-bold text-[var(--accent-text)]">
                              Permintaan
                            </span>
                          )}
                        </span>
                        <span
                          className={`block truncate text-[13px] ${
                            conv.unread > 0
                              ? 'font-medium text-[var(--text)]'
                              : 'text-[var(--muted)]'
                          }`}
                        >
                          {conv.lastMessage
                            ? `${conv.lastMessage.mine ? 'Kamu: ' : ''}${conv.lastMessage.body}`
                            : `@${conv.peer.username}`}
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1.5">
                        <time
                          className={`text-[11px] ${
                            conv.unread > 0
                              ? 'font-semibold text-[var(--accent-text)]'
                              : 'text-[var(--muted)]'
                          }`}
                        >
                          {formatListTime(conv.lastMessage?.createdAt ?? conv.updatedAt)}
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

        {newOpen && (
          <form
            className="absolute inset-x-3 bottom-[max(6rem,calc(env(safe-area-inset-bottom)+5rem))] z-20 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-xl"
            onSubmit={(e) => {
              e.preventDefault();
              startNew();
            }}
          >
            <label htmlFor="dm-new-username" className="sr-only">
              Username tujuan pesan baru
            </label>
            <div className="flex gap-2">
              <input
                id="dm-new-username"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Username, mis. didiw"
                autoComplete="off"
                autoFocus
                className={`min-h-11 min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] placeholder:text-[var(--muted)] ${focusRing}`}
              />
              <button
                type="submit"
                className={`min-h-11 shrink-0 rounded-full bg-[var(--accent-solid)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-solid-hover)] ${focusRing}`}
              >
                Mulai
              </button>
            </div>
          </form>
        )}

        <button
          type="button"
          onClick={() => setNewOpen((v) => !v)}
          aria-label="Pesan baru"
          aria-expanded={newOpen}
          className={`absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-20 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-solid)] text-white shadow-lg transition-colors hover:bg-[var(--accent-solid-hover)] ${focusRing}`}
        >
          {newOpen ? <X className="h-6 w-6" /> : <Plus className="h-6 w-6" />}
        </button>
      </section>

      {/* ---------- thread ---------- */}
      <section
        aria-label={isRoom ? 'Room Chat' : 'Isi percakapan'}
        className={`min-w-0 flex-1 flex-col md:flex ${mobileThread ? 'flex' : 'hidden'}`}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-3 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] md:px-4">
          <button
            type="button"
            onClick={() => setMobileThread(false)}
            aria-label="Kembali ke daftar obrolan"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] md:hidden ${focusRing}`}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          {isRoom ? (
            <>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent-solid)] text-white">
                <Users className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold text-[var(--text)]">Room Chat</p>
                <p className="truncate text-xs text-[var(--muted)]" role="status">
                  {roomTypingLabel ||
                    (connected
                      ? presence
                        ? `${presence.online.toLocaleString('id-ID')} online`
                        : 'Terhubung'
                      : 'Menyambung ulang…')}
                </p>
              </div>
            </>
          ) : peer ? (
            <>
              <Avatar name={peer.displayName || peer.username} size="h-10 w-10 text-sm" />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 truncate text-[15px] font-semibold text-[var(--text)]">
                  {peer.displayName || peer.username}
                  {peer.vip && <VipBadge />}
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
                    setThreadMenuOpen((v) => !v);
                    setConfirmBlock(false);
                  }}
                  aria-label="Menu percakapan"
                  aria-expanded={threadMenuOpen}
                  className={`flex h-11 w-11 items-center justify-center rounded-full text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${focusRing}`}
                >
                  <MoreVertical className="h-5 w-5" />
                </button>
                {threadMenuOpen && (
                  <div className="absolute right-0 z-30 mt-2 w-60 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-xl">
                    {confirmBlock ? (
                      <div className="px-2 py-1">
                        <p className="text-xs text-[var(--muted)]">
                          {blocked
                            ? `Buka blokir @${peer.username}?`
                            : `Blokir @${peer.username}? Pengguna ini tidak dapat mengirim pesan lagi.`}
                        </p>
                        <div className="mt-2 flex gap-2">
                          <button
                            type="button"
                            onClick={toggleBlock}
                            disabled={busy}
                            className={`min-h-11 flex-1 rounded-full bg-red-600 px-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50 ${focusRing}`}
                          >
                            Ya
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmBlock(false)}
                            className={`min-h-11 flex-1 rounded-full border border-[var(--border)] px-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)] ${focusRing}`}
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmBlock(true)}
                        className={`flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400 ${focusRing}`}
                      >
                        <Ban className="h-4 w-4" />
                        {blocked ? 'Buka blokir' : 'Blokir pengguna'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>

        {!isRoom && threadState === 'request_in' && peer && (
          <div className="mx-3 mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 md:mx-4">
            <p className="text-sm text-[var(--text)]">
              <span className="font-semibold">{peer.displayName || peer.username}</span> ingin
              memulai percakapan.
            </p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => respondRequest('accept')}
                disabled={busy}
                className={`min-h-11 rounded-full bg-[var(--accent-solid)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-solid-hover)] disabled:opacity-50 ${focusRing}`}
              >
                Terima
              </button>
              <button
                type="button"
                onClick={() => respondRequest('decline')}
                disabled={busy}
                className={`min-h-11 rounded-full border border-[var(--border)] px-4 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-hover)] disabled:opacity-50 ${focusRing}`}
              >
                Tolak
              </button>
            </div>
          </div>
        )}
        {!isRoom && threadState === 'request_out' && peer && (
          <p role="status" className="mx-3 mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted)] md:mx-4">
            Menunggu persetujuan <span className="font-semibold text-[var(--text)]">@{peer.username}</span>.
          </p>
        )}
        {!isRoom && blocked && peer && (
          <p role="status" className="mx-3 mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted)] md:mx-4">
            Kamu memblokir @{peer.username}.
          </p>
        )}

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="min-h-0 flex-1 overflow-y-auto px-3 py-4 md:px-4"
          aria-label={isRoom ? 'Pesan Room Chat' : 'Pesan percakapan'}
        >
          {isRoom ? (
            roomLoading ? (
              <div className="space-y-3" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className={`h-12 w-2/3 animate-pulse rounded-2xl bg-[var(--surface-hover)] ${i % 2 ? 'ml-auto' : ''}`} />
                ))}
              </div>
            ) : roomError ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
                <p className="text-sm text-[var(--muted)]">{roomError}</p>
                <button
                  type="button"
                  onClick={loadRoom}
                  className={`mt-4 min-h-11 rounded-full bg-[var(--accent-solid)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-solid-hover)] ${focusRing}`}
                >
                  Coba lagi
                </button>
              </div>
            ) : (
              <>
                {roomHasOlder && (
                  <div className="pb-4 text-center">
                    <button
                      type="button"
                      onClick={loadRoomOlder}
                      disabled={roomOlder}
                      className={`min-h-11 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-hover)] disabled:opacity-50 ${focusRing}`}
                    >
                      {roomOlder ? 'Memuat…' : 'Muat pesan lebih lama'}
                    </button>
                  </div>
                )}
                {roomMessages.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[var(--muted)]">Belum ada pesan.</p>
                ) : (
                  <ul className="space-y-3">
                    {roomMessages.map((message, index) => {
                      const replied = message.replyTo ? roomById.get(message.replyTo) : undefined;
                      const showDay =
                        index === 0 ||
                        dayKey(roomMessages[index - 1].createdAt) !== dayKey(message.createdAt);
                      return (
                        <Fragment key={message.id}>
                        {showDay && <DateSeparator value={message.createdAt} />}
                        <li key={message.id} data-msg-id={message.id} className={`flex gap-2 ${message.mine ? 'justify-end' : 'justify-start'}`}>
                          {!message.mine && (
                            <Avatar name={message.displayName || message.username} size="h-8 w-8 text-xs" />
                          )}
                          <div className={`max-w-[82%] sm:max-w-[70%] ${message.mine ? 'text-right' : ''}`}>
                            <div
                              className={`inline-block rounded-2xl px-3.5 py-2.5 text-left ${
                                message.mine
                                  ? 'rounded-br-md bg-[var(--accent-solid)] text-white'
                                  : 'rounded-bl-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
                              }`}
                            >
                              {!message.mine && (
                                <p className="mb-0.5 flex flex-wrap items-center gap-x-1.5 text-xs">
                                  <span className="font-semibold">{message.displayName || message.username}</span>
                                  <Link href={`/${message.username}`} className={`text-[var(--muted)] hover:text-[var(--accent-text)] hover:underline ${focusRing}`}>
                                    @{message.username}
                                  </Link>
                                  <RoleBadge role={message.role} />
                                  {message.vip && <VipBadge />}
                                </p>
                              )}
                              {message.replyTo != null && (
                                <p className={`mb-1 border-l-2 pl-2 text-xs ${message.mine ? 'border-white/40 text-white/80' : 'border-[var(--border)] text-[var(--muted)]'}`}>
                                  {replied
                                    ? `Membalas @${replied.username}: ${replied.body.slice(0, 80)}${replied.body.length > 80 ? '…' : ''}`
                                    : 'Membalas pesan sebelumnya'}
                                </p>
                              )}
                              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.body}</p>
                              <p className={`mt-1 flex items-center justify-end gap-2 text-[11px] ${message.mine ? 'text-white/80' : 'text-[var(--muted)]'}`}>
                                <span
                                  className="inline-flex items-center gap-1"
                                  aria-label={`Dibaca ${Number(message.views || 0).toLocaleString('id-ID')} orang`}
                                  title={`Dibaca ${Number(message.views || 0).toLocaleString('id-ID')} orang`}
                                >
                                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span className={mono}>{Number(message.views || 0).toLocaleString('id-ID')}</span>
                                </span>
                                <time className={mono}>{formatTime(message.createdAt)}</time>
                              </p>
                            </div>
                            <div className={`mt-0.5 flex flex-wrap items-center gap-0.5 ${message.mine ? 'justify-end' : ''}`}>
                              <button
                                type="button"
                                onClick={() => setReplyTo(message)}
                                className={`inline-flex min-h-8 items-center gap-1 rounded-full px-2 text-xs font-medium text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${focusRing}`}
                              >
                                <CornerUpLeft className="h-3.5 w-3.5" />
                                Balas
                              </button>
                              {message.mine ? (
                                confirmDeleteId === message.id ? (
                                  <>
                                    <span className="px-1 text-xs text-[var(--muted)]">Hapus?</span>
                                    <button type="button" onClick={() => deleteRoomMessage(message.id)} className={`inline-flex min-h-8 items-center rounded-full px-2 text-xs font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400 ${focusRing}`}>
                                      Ya, hapus
                                    </button>
                                    <button type="button" onClick={() => setConfirmDeleteId(null)} className={`inline-flex min-h-8 items-center rounded-full px-2 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface-hover)] ${focusRing}`}>
                                      Batal
                                    </button>
                                  </>
                                ) : (
                                  <button type="button" onClick={() => setConfirmDeleteId(message.id)} className={`inline-flex min-h-8 items-center gap-1 rounded-full px-2 text-xs font-medium text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-red-600 dark:hover:text-red-400 ${focusRing}`}>
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Hapus
                                  </button>
                                )
                              ) : reportedRoomIds.has(message.id) ? (
                                <span className="px-2 text-xs text-[var(--muted)]">Sudah dilaporkan</span>
                              ) : confirmRoomReportId === message.id ? (
                                <>
                                  <span className="px-1 text-xs text-[var(--muted)]">Laporkan?</span>
                                  <button type="button" onClick={() => reportRoomMessage(message.id)} className={`inline-flex min-h-8 items-center rounded-full px-2 text-xs font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400 ${focusRing}`}>
                                    Ya, laporkan
                                  </button>
                                  <button type="button" onClick={() => setConfirmRoomReportId(null)} className={`inline-flex min-h-8 items-center rounded-full px-2 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface-hover)] ${focusRing}`}>
                                    Batal
                                  </button>
                                </>
                              ) : (
                                <button type="button" onClick={() => setConfirmRoomReportId(message.id)} className={`inline-flex min-h-8 items-center gap-1 rounded-full px-2 text-xs font-medium text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${focusRing}`}>
                                  <Flag className="h-3.5 w-3.5" />
                                  Laporkan
                                </button>
                              )}
                            </div>
                          </div>
                        </li>
                        </Fragment>
                      );
                    })}
                  </ul>
                )}
              </>
            )
          ) : dmLoading ? (
            <div className="space-y-3" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className={`h-12 w-2/3 animate-pulse rounded-2xl bg-[var(--surface-hover)] ${i % 2 ? 'ml-auto' : ''}`} />
              ))}
            </div>
          ) : (
            <>
              {dmHasOlder && (
                <div className="pb-4 text-center">
                  <button
                    type="button"
                    onClick={loadDmOlder}
                    disabled={dmOlder}
                    className={`min-h-11 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-hover)] disabled:opacity-50 ${focusRing}`}
                  >
                    {dmOlder ? 'Memuat…' : 'Muat pesan lebih lama'}
                  </button>
                </div>
              )}
              {dmMessages.length === 0 ? (
                <p className="py-10 text-center text-sm text-[var(--muted)]">Belum ada pesan.</p>
              ) : (
                <ul className="space-y-2.5">
                  {dmMessages.map((message, index) => (
                    <Fragment key={message.id}>
                    {(index === 0 ||
                      dayKey(dmMessages[index - 1].createdAt) !== dayKey(message.createdAt)) && (
                      <DateSeparator value={message.createdAt} />
                    )}
                    <li key={message.id} className={`flex ${message.mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[82%] sm:max-w-[70%] ${message.mine ? 'text-right' : ''}`}>
                        <div
                          className={`inline-block rounded-2xl px-3.5 py-2.5 text-left ${
                            message.mine
                              ? 'rounded-br-md bg-[var(--accent-solid)] text-white'
                              : 'rounded-bl-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.body}</p>
                          <p className={`mt-1 flex items-center justify-end gap-1 text-[11px] ${message.mine ? 'text-white/80' : 'text-[var(--muted)]'}`}>
                            <time className={mono}>{formatTime(message.createdAt)}</time>
                            {message.mine &&
                              (message.readAt ? (
                                <span aria-label="Sudah dibaca" title="Sudah dibaca"><CheckCheck className="h-3.5 w-3.5" /></span>
                              ) : (
                                <span aria-label="Terkirim" title="Terkirim"><Check className="h-3.5 w-3.5" /></span>
                              ))}
                          </p>
                        </div>
                        {!message.mine &&
                          (reportedDmIds.has(message.id) ? (
                            <p className="mt-0.5 px-1 text-[11px] text-[var(--muted)]">Sudah dilaporkan</p>
                          ) : confirmDmReportId === message.id ? (
                            <span className="mt-0.5 flex items-center gap-1 px-1 text-[11px] text-[var(--muted)]">
                              Laporkan?
                              <button type="button" onClick={() => reportDmMessage(message.id)} className={`inline-flex min-h-7 items-center rounded-full px-1.5 font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400 ${focusRing}`}>Ya</button>
                              <button type="button" onClick={() => setConfirmDmReportId(null)} className={`inline-flex min-h-7 items-center rounded-full px-1.5 font-medium hover:bg-[var(--surface-hover)] ${focusRing}`}>Batal</button>
                            </span>
                          ) : (
                            <button type="button" onClick={() => setConfirmDmReportId(message.id)} className={`mt-0.5 inline-flex min-h-7 items-center gap-1 rounded-full px-1.5 text-[11px] font-medium text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${focusRing}`}>
                              <Flag className="h-3 w-3" />
                              Laporkan
                            </button>
                          ))}
                      </div>
                    </li>
                    </Fragment>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        {/* input */}
        <div className="border-t border-[var(--border)] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:px-4">
          {notice && (
            <p role="alert" className="mb-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-300">
              {notice}
            </p>
          )}
          {(isRoom ? roomTypingLabel : dmTypingLabel) && (
            <p role="status" className="mb-2 flex items-center gap-1.5 px-1 text-xs text-[var(--muted)]">
              <span className="flex gap-0.5" aria-hidden="true">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--muted)]" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--muted)] [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--muted)] [animation-delay:300ms]" />
              </span>
              {isRoom ? roomTypingLabel : dmTypingLabel}
            </p>
          )}
          {isRoom && replyTo && (
            <div className="mb-2 flex items-start justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
              <p className="min-w-0 truncate text-xs text-[var(--muted)]">
                Membalas <span className="font-semibold text-[var(--text)]">@{replyTo.username}</span>: {replyTo.body}
              </p>
              <button type="button" onClick={() => setReplyTo(null)} aria-label="Batalkan balasan" className={`shrink-0 rounded-full p-1 text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] ${focusRing}`}>
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (isRoom) sendRoom();
              else sendDm();
            }}
            className="flex items-end gap-2"
          >
            <div className="flex min-w-0 flex-1 items-end gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] py-1.5 pl-4 pr-1.5">
              <label htmlFor="message-input" className="sr-only">
                {isRoom ? 'Tulis pesan Room Chat' : `Tulis pesan untuk ${peer?.displayName || peer?.username || ''}`}
              </label>
              <textarea
                id="message-input"
                value={isRoom ? roomDraft : dmDraft}
                onChange={(e) => {
                  if (isRoom) {
                    setRoomDraft(e.target.value.slice(0, ROOM_MAX));
                    if (e.target.value.trim()) sendTyping('room', { type: 'chat:typing' });
                  } else {
                    setDmDraft(e.target.value.slice(0, DM_MAX));
                    if (e.target.value.trim() && selection.kind === 'conv') {
                      sendTyping(`dm-${selection.id}`, {
                        type: 'dm:typing',
                        conversationId: selection.id,
                      });
                    }
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (isRoom) sendRoom();
                    else sendDm();
                  }
                }}
                rows={1}
                maxLength={isRoom ? ROOM_MAX : DM_MAX}
                disabled={!isRoom && dmInputLocked}
                placeholder={
                  isRoom
                    ? roomSlowMs > 0
                      ? `Tunggu ${Math.ceil(roomSlowMs / 1000)} detik…`
                      : 'Pesan'
                    : blocked
                      ? 'Pengguna ini telah Anda blokir'
                      : threadState === 'request_out' && mineDmCount >= 1
                        ? 'Menunggu persetujuan…'
                        : dmSlowMs > 0
                          ? `Tunggu ${Math.ceil(dmSlowMs / 1000)} detik…`
                          : 'Pesan'
                }
                className="max-h-28 min-h-9 min-w-0 flex-1 resize-y bg-transparent py-1.5 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)] disabled:opacity-60"
              />
              <span
                className={`${mono} shrink-0 pb-2 text-[11px] ${
                  (isRoom ? roomDraft.length : dmDraft.length) >= (isRoom ? ROOM_MAX : DM_MAX)
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-[var(--muted)]'
                }`}
                aria-live="polite"
              >
                {isRoom ? `${roomDraft.length}/${ROOM_MAX}` : `${dmDraft.length}/${DM_MAX}`}
              </span>
              <button
                type="submit"
                aria-label="Kirim pesan"
                disabled={
                  isRoom
                    ? !roomDraft.trim() || roomSlowMs > 0
                    : !dmDraft.trim() || dmSlowMs > 0 || dmInputLocked || busy
                }
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent-solid)] text-white transition-colors hover:bg-[var(--accent-solid-hover)] disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`}
              >
                <Send className="h-4.5 w-4.5" />
              </button>
            </div>
          </form>
          {!connected && (
            <p className="mt-2 text-xs text-[var(--muted)]" role="status">
              Koneksi real-time terputus. Pesan tetap dapat dikirim melalui jalur biasa.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
