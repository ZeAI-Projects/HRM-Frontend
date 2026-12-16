function formatAnnouncementDate(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export default function AnnouncementCard({
  announcement,
  highlighted = false,
}) {
  return (
    <article
      id={`announcement-${announcement.id}`}
      data-highlighted={highlighted ? "true" : undefined}
      className={`announcement-card${highlighted ? " is-highlighted" : ""}`}
    >
      <header className="announcement-card__header">
        <div className="announcement-card__author">
          <span className="announcement-card__avatar" aria-hidden="true">
            HR
          </span>
          <div className="announcement-card__author-name">
            <strong>{announcement.author}</strong>
            <span aria-hidden="true">·</span>
            <span>{announcement.department}</span>
          </div>
        </div>
        <time className="announcement-card__date" dateTime={announcement.date}>
          {formatAnnouncementDate(announcement.date)}
        </time>
      </header>

      <div className="announcement-card__body">
        <h2 className="announcement-card__title">
          <span className="announcement-card__bullet" aria-hidden="true" />
          {announcement.title}
        </h2>
        <p className="announcement-card__description">
          {announcement.description}
        </p>
        {announcement.details?.length > 0 && (
          <ul className="announcement-card__details">
            {announcement.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        )}
        {announcement.image && (
          <img
            className="announcement-card__image"
            src={announcement.image}
            alt={announcement.imageAlt}
          />
        )}
      </div>
    </article>
  );
}
