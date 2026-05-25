const StarRating = ({ value = 0, max = 5, interactive = false, onChange }) => {
  const stars = Array.from({ length: max }, (_, i) => {
    const filled = i + 1 <= Math.floor(value);
    const half   = !filled && i < value;
    return { filled, half, index: i + 1 };
  });

  if (interactive) {
    return (
      <div className="star-rating" style={{ gap: '4px' }}>
        {stars.map(({ index }) => (
          <button
            key={index}
            type="button"
            onClick={() => onChange && onChange(index)}
            style={{
              background: 'none',
              border: 'none',
              padding: '2px',
              fontSize: '1.4rem',
              cursor: 'pointer',
              color: index <= value ? 'var(--gold)' : 'var(--border-2)',
              transition: 'color 0.15s, transform 0.15s',
              lineHeight: 1,
            }}
            onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
            onMouseOut={(e)  => (e.currentTarget.style.transform = 'scale(1)')}
          >
            ★
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="star-rating">
      {stars.map(({ filled, half, index }) => (
        <span
          key={index}
          className={`star ${filled ? 'filled' : half ? 'half' : ''}`}
        >
          ★
        </span>
      ))}
      {value > 0 && (
        <span style={{ fontSize: '0.78rem', color: 'var(--text-3)', marginLeft: '3px' }}>
          {Number(value).toFixed(1)}
        </span>
      )}
    </div>
  );
};

export default StarRating;
