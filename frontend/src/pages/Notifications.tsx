import { useNavigate } from 'react-router-dom';
import { api, AppNotification } from '../api';
import { useLoad } from '../hooks';
import { useNotif } from '../NotifContext';
import BackButton from '../components/BackButton';
import EmptyState from '../components/EmptyState';
import ListSkeleton from '../components/Skeleton';

const ICON: Record<string, string> = {
  NEW_RESPONSE: '+', CHOSEN: '✓', NOT_CHOSEN: '•', PAID: '₸', STARTED: '▶', WORK_DONE: '!', CONFIRMED: '✓',
  RATED: '★', EDITED: '✎', CANCELLED: '✕', ADVANCE: '₸', PAYOUT: '₸', REFUND: '↩',
};

/** Colour group of an icon: money, rating, a change, something that ended, everything else. */
function tone(kind: string): string {
  if (['PAID', 'ADVANCE', 'PAYOUT', 'REFUND'].includes(kind)) return 'money';
  if (kind === 'RATED') return 'star';
  if (kind === 'EDITED' || kind === 'WORK_DONE') return 'warn';
  if (kind === 'CANCELLED' || kind === 'NOT_CHOSEN') return 'muted';
  return 'ok';
}

/** "Заказы · История": which tab and which list the order is in right now. */
function where(n: AppNotification): string {
  if (n.area === 'PROFILE') return 'Кошелёк';
  return `${n.area === 'ORDERS' ? 'Заказы' : 'Задания'} · ${n.section === 'history' ? 'История' : 'Активные'}`;
}

const hhmm = (iso: string) => new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

function dayTitle(iso: string): string {
  const d = new Date(iso);
  const day0 = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day0(new Date()) - day0(d)) / 86400000);
  if (diff === 0) return 'Сегодня';
  if (diff === 1) return 'Вчера';
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}

/** The list of news, grouped by day. Tapping one opens the order (or the wallet). */
export default function Notifications() {
  const nav = useNavigate();
  const { refresh } = useNotif();
  const { data, loading, error, reload } = useLoad<AppNotification[]>(() => api.notifications(), []);

  async function open(n: AppNotification) {
    if (!n.read) await api.notifRead(n.id).catch(() => {});
    refresh();
    if (n.area === 'PROFILE') nav('/wallet');
    else if (n.taskId) nav(`/task/${n.taskId}`);
    else reload();
  }

  async function readAll() {
    await api.notifReadAll().catch(() => {});
    refresh();
    reload();
  }

  const unread = (data ?? []).filter((n) => !n.read).length;

  // group by day, newest first
  const groups: { title: string; items: AppNotification[] }[] = [];
  (data ?? []).forEach((n) => {
    const title = dayTitle(n.createdAt);
    const last = groups[groups.length - 1];
    if (last && last.title === title) last.items.push(n);
    else groups.push({ title, items: [n] });
  });

  return (
    <>
      <BackButton fallback="/home" />
      <h1 className="title">Уведомления</h1>

      {data && data.length > 0 && (
        <div className="notif-toolbar">
          <span className={unread ? 'notif-count' : 'notif-count none'}>
            {unread ? `Новых: ${unread}` : 'Всё прочитано'}
          </span>
          {unread > 0 && (
            <button type="button" className="pill" onClick={readAll}>Прочитать все</button>
          )}
        </div>
      )}

      {error && <div className="err">{error}</div>}
      {loading && !data && <ListSkeleton />}
      {data && data.length === 0 && (
        <EmptyState title="Пока ничего нового" text="Здесь появятся отклики, оплаты, изменения заказов и оценки." />
      )}

      {groups.map((g) => (
        <section key={g.title} className="notif-group">
          <h2 className="notif-day">{g.title}</h2>
          {g.items.map((n) => (
            <button key={n.id} type="button" className={'notif' + (n.read ? '' : ' unread')} onClick={() => open(n)}>
              <span className={`notif-ico ${tone(n.kind)}`}>{ICON[n.kind] ?? '•'}</span>
              <span className="notif-main">
                <span className="notif-text">{n.text}</span>
                <span className="notif-meta">
                  <span className="notif-where">{where(n)}</span>
                  <time>{hhmm(n.createdAt)}</time>
                </span>
              </span>
              {!n.read && <span className="fresh-dot" aria-label="Не прочитано" />}
              <span className="chev" aria-hidden="true">›</span>
            </button>
          ))}
        </section>
      ))}
    </>
  );
}
