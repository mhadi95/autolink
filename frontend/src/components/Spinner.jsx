const Spinner = ({ size = 'md', center = true }) => {
  const cls = size === 'sm' ? 'spinner spinner-sm' : 'spinner';
  if (center) {
    return (
      <div className="loading-wrap">
        <div className={cls} />
      </div>
    );
  }
  return <div className={cls} />;
};

export default Spinner;
