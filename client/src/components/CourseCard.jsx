import { Link } from 'react-router-dom';

export function ProgressBar({ value = 0, tone = 'ink', label }) {
  const safe = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className={`progress progress--${tone}`}
      role="progressbar"
      aria-valuenow={safe}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label || `Progression : ${safe} %`}
    >
      <span className="progress-fill" style={{ width: `${safe}%` }} />
    </div>
  );
}

export default function CourseCard({ course, compact = false }) {
  const {
    slug,
    title,
    category,
    level,
    monogram,
    accent = 'indigo',
    lessonsCount = 0,
    duration = 0,
    isPremium,
    summary,
    progress = 0,
    accessible = true,
  } = course;

  return (
    <Link to={`/cours/${slug}`} className={`course-card${compact ? ' course-card--compact' : ''}`}>
      <div className="course-card-top">
        <span className={`monogram monogram--${accent}`} aria-hidden="true">
          {monogram}
        </span>
        <span className={isPremium ? 'badge badge--premium' : 'badge badge--free'}>
          {isPremium ? (accessible ? 'Premium' : 'Premium · verrouillé') : 'Gratuit'}
        </span>
      </div>
      <div className="course-card-body">
        <p className="course-card-kicker">
          {category} <span aria-hidden="true">·</span> {level}
        </p>
        <h3 className="course-card-title">{title}</h3>
        {!compact && summary && <p className="course-card-summary">{summary}</p>}
      </div>
      <div className="course-card-foot">
        <span className="course-meta">
          {lessonsCount} leçons · {Math.round(duration / 60)} h {duration % 60 ? `${duration % 60} min` : ''}
        </span>
        {progress > 0 && (
          <span className="course-card-progress">
            <ProgressBar value={progress} label={`Progression sur ${title} : ${progress} %`} />
            <span className="course-card-percent">{progress} %</span>
          </span>
        )}
      </div>
    </Link>
  );
}
