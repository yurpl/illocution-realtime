import React, { useState, useEffect } from 'react';

const TranscriptView: React.FC = () => {
  const [transcript, setTranscript] = useState<string>('');

  useEffect(() => {
    const handleTranscript = (text: string) => {
      setTranscript((prev) => prev + ' ' + text);
    };

    window.electronAPI.onTranscript(handleTranscript);

    return () => {
      // Cleanup if needed
    };
  }, []);

  return (
    <div style={{
      backgroundColor: '#1a1a1a',
      borderRadius: '8px',
      padding: '1.5rem',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <h2 style={{ marginBottom: '1rem', fontSize: '1.2rem' }}>Live Transcript</h2>
      <div style={{
        flex: 1,
        lineHeight: '1.6',
        fontSize: '1rem',
        color: transcript ? '#ffffff' : '#666',
      }}>
        {transcript || 'Waiting for audio...'}
      </div>
    </div>
  );
};

export default TranscriptView;

