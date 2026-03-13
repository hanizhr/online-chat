import React from "react";

const Loader = () => {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'var(--text)' }}>
      <h2>در حال بارگذاری...</h2>
    </div>
  );
};

export default Loader;

