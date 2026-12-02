import { Link } from 'react-router-dom';
import type { Category } from '../api';
import { BadgeInfo, money } from '../format';
import Badge from './Badge';
import CategoryIcon from './CategoryIcon';

interface Props {
  to: string;
  title: string;
  meta: string;
  place?: string; // address line ("Откуда → Куда")
  price: number;
  category?: Category;
  badge?: BadgeInfo;
  chevron?: boolean;
  fresh?: boolean; // there is news about this order (or a rating to give): the card is highlighted
  news?: string | null; // what exactly is new
}

export default function TaskCard({ to, title, meta, place, price, category, badge, chevron, fresh, news }: Props) {
  return (
    <Link to={to} className={'tcard' + (category ? ' has-ico' : '') + (fresh ? ' is-fresh' : '')}>
      {category && <span className="tcard-ico"><CategoryIcon category={category} /></span>}
      <div className="tcard-top">
        <b>{fresh && <span className="fresh-dot" title="Есть новое" />}{title}</b>
        <span className="price">{money(price)}</span>
      </div>
      {place && <div className="tcard-place">{place}</div>}
      <div className="tcard-meta">{meta}</div>
      {news && <div className="tcard-news">{news}</div>}
      {badge && <Badge {...badge} />}
      {chevron && <span className="chev">›</span>}
    </Link>
  );
}
