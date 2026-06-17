const LoadingSpinner = ({ message = 'Loading...' }) => {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      minHeight: '200px', width: '100%', gap: '20px'
    }}>
      <div style={{ position: 'relative', width: '80px', height: '80px' }}>
        <div style={{
          position: 'absolute', width: '100%', height: '100%',
          border: '4px solid rgba(99, 102, 241, 0.1)',
          borderRadius: '50%'
        }}></div>
        <div className="animate-spin" style={{
          position: 'absolute', width: '100%', height: '100%',
          border: '4px solid transparent',
          borderTopColor: 'var(--primary)',
          borderRadius: '50%',
          boxShadow: '0 0 15px rgba(99, 102, 241, 0.5)'
        }}></div>
      </div>
      <div style={{ 
        fontSize: '14px', fontWeight: '600', color: 'var(--text-muted)', 
        letterSpacing: '0.05em', textTransform: 'uppercase' 
      }}>
        {message}
      </div>
    </div>
  );
};

export default LoadingSpinner;
