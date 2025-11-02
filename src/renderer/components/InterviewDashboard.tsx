import React from 'react';
import ScoreDashboard from './ScoreDashboard';
import TranscriptView from './TranscriptView';

interface InterviewDashboardProps {
  rubric: string;
  isRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
}

const InterviewDashboard: React.FC<InterviewDashboardProps> = ({
  isRecording,
  onStartRecording,
  onStopRecording,
}) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      padding: '1.5rem',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.5rem',
      }}>
        <h1 style={{ fontSize: '1.5rem' }}>Interview Analysis</h1>
        <button
          onClick={isRecording ? onStopRecording : onStartRecording}
          style={{
            padding: '0.75rem 2rem',
            fontSize: '1rem',
            backgroundColor: isRecording ? '#ff4444' : '#0066ff',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '500',
          }}
        >
          {isRecording ? 'Stop Recording' : 'Start Recording'}
        </button>
      </div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 400px',
        gap: '1.5rem',
        flex: 1,
        overflow: 'hidden',
      }}>
        <TranscriptView />
        <ScoreDashboard />
      </div>
    </div>
  );
};

export default InterviewDashboard;

