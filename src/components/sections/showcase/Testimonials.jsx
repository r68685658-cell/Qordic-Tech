import { Quote, Star } from "lucide-react";

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export function TestimonialCard({ item }) {
  const rating = Math.max(0, Math.min(5, Number(item.rating) || 0));
  const byline = [item.role, item.company].filter(Boolean).join(", ");

  return (
    <figure className="testimonial-card">
      <Quote aria-hidden="true" className="testimonial-quote-mark" size={30} />
      {rating > 0 && (
        <p className="testimonial-rating" aria-label={`Rated ${rating} out of 5`}>
          {Array.from({ length: 5 }, (_, index) => (
            <Star
              aria-hidden="true"
              className={index < rating ? "is-filled" : ""}
              key={index}
              size={16}
            />
          ))}
        </p>
      )}
      <blockquote className="testimonial-text">
        <p>{item.quote}</p>
      </blockquote>
      <figcaption className="testimonial-author">
        {item.photo ? (
          <img alt="" className="testimonial-avatar" height="48" loading="lazy" src={item.photo} width="48" />
        ) : (
          <span aria-hidden="true" className="testimonial-avatar testimonial-initials">{initials(item.name)}</span>
        )}
        <span>
          <span className="block font-bold text-ink">{item.name}</span>
          {byline && <span className="block text-sm text-muted">{byline}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

export function TestimonialGrid({ items }) {
  return (
    <ul className="testimonial-grid">
      {items.map((item) => (
        <li key={item.id}>
          <TestimonialCard item={item} />
        </li>
      ))}
    </ul>
  );
}
