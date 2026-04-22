import React from 'react';

// Assuming 'data' is the JSON object returned from the Python backend
const MedicalSummary = ({ data }) => {
  return (
    <div style={{ display: 'flex', gap: '20px', padding: '20px' }}>
      
      {/* Column 1: Previous Problem */}
      <div style={{ flex: 1, border: '1px solid black', padding: '15px' }}>
        <h3>Previous Problem</h3>
        <p>{data.Previous_Problem}</p>
      </div>

      {/* Column 2: Test Report Changes */}
      <div style={{ flex: 1, border: '1px solid black', padding: '15px' }}>
        <h3>Any changes in the test report</h3>
        <p>{data.Test_Report_Changes}</p>
      </div>

      {/* Column 3: Important Medicine */}
      <div style={{ flex: 1, border: '1px solid black', padding: '15px' }}>
        <h3>Important Medicine</h3>
        <p>{data.Important_Medicine}</p>
      </div>

    </div>
  );
};

export default MedicalSummary;