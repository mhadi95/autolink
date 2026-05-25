const dots = {
  Pending:     '●',
  Confirmed:   '●',
  Active:      '●',
  Completed:   '●',
  Cancelled:   '●',
  Rejected:    '●',
  available:   '●',
  unavailable: '●',
};

const StatusBadge = ({ status }) => {
  if (!status) return null;
  const cls = `badge badge-${status.toLowerCase()}`;
  return (
    <span className={cls}>
      {dots[status] || '●'} {status}
    </span>
  );
};

export default StatusBadge;
