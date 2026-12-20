
const StatCard = ({ title, value, change, icon: Icon }) => {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <p>{title}</p>

        <div className="stat-icon">
          <Icon size={20} />
        </div>
      </div>

      <h2>{value}</h2>

      <p className="stat-change">
        <span>↗ {change}</span> from last month
      </p>
    </div>
  );
};

export default StatCard;
