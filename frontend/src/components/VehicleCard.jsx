import { useNavigate } from 'react-router-dom';
import StarRating from './StarRating';
import StatusBadge from './StatusBadge';

const VehicleCard = ({ vehicle }) => {
  const navigate = useNavigate();
  const {
    _id, make, model, year, type, transmission,
    city, daily_rate, image_url, is_available,
    average_rating, total_reviews,
  } = vehicle;

  return (
    <div className="vehicle-card fade-up" onClick={() => navigate(`/vehicles/${_id}`)}>
      <div className="vehicle-card-image">
        {image_url ? (
          <img src={image_url} alt={`${make} ${model}`} />
        ) : (
          <span className="no-img">🚗</span>
        )}
        <div className="vehicle-card-badge">
          <StatusBadge status={is_available ? 'available' : 'unavailable'} />
        </div>
      </div>

      <div className="vehicle-card-body">
        <p className="vehicle-card-type">{type} · {transmission}</p>
        <h3 className="vehicle-card-title">{make} {model}</h3>
        <p className="vehicle-card-meta">
          {year} &nbsp;·&nbsp; 📍 {city}
        </p>

        <div className="vehicle-card-footer">
          <div className="vehicle-card-price">
            <span className="amount">
              {Number(daily_rate).toLocaleString('en-PK')}
            </span>
            <span className="unit">PKR/day</span>
          </div>

          <div className="vehicle-card-rating">
            <StarRating value={average_rating} />
            {total_reviews > 0 && (
              <span style={{ color: 'var(--text-3)', fontSize: '0.75rem' }}>
                ({total_reviews})
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;
