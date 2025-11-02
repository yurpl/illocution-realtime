import React, { useState } from 'react';

interface RubricInputProps {
  onSubmit: (rubric: string) => void;
}

const RubricInput: React.FC<RubricInputProps> = ({ onSubmit }) => {
  const [rubric, setRubric] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rubric.trim()) {
      onSubmit(rubric.trim());
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      padding: '2rem',
      maxWidth: '800px',
      margin: '0 auto',
    }}>
      <h1 style={{ marginBottom: '2rem', fontSize: '2rem' }}>Illocution Realtime</h1>
      <form onSubmit={handleSubmit} style={{ width: '100%' }}>
        <label style={{ display: 'block', marginBottom: '1rem', fontSize: '1.1rem' }}>
          Enter Job Description / Rubric
        </label>
        <textarea
          value={rubric}
          onChange={(e) => setRubric(e.target.value)}
          placeholder="Example:&#10;* Care about real-world impact of AI.&#10;* Are excited to drive how frontier models are developed and deployed.&#10;* Have hands-on experience in AI research, systems, or applied science..."
          style={{
            width: '100%',
            minHeight: '300px',
            padding: '1rem',
            fontSize: '1rem',
            backgroundColor: '#1a1a1a',
            color: '#ffffff',
            border: '1px solid #333',
            borderRadius: '8px',
            fontFamily: 'inherit',
            resize: 'vertical',
          }}
        />
        <button
          type="submit"
          style={{
            marginTop: '1.5rem',
            padding: '0.75rem 2rem',
            fontSize: '1rem',
            backgroundColor: '#0066ff',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500',
          }}
        >
          Start Interview Analysis
        </button>
      </form>
    </div>
  );
};

export default RubricInput;

