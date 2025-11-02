import React, { useState, useEffect } from 'react';
import { AgentScores } from '../types/electron';

const ScoreDashboard: React.FC = () => {
  const [scores, setScores] = useState<AgentScores>({
    emotion: 0,
    commitment: 0,
    sentiment: 0,
    certainty: 0,
  });

  useEffect(() => {
    const handleScores = (newScores: AgentScores) => {
      setScores(newScores);
    };

    window.electronAPI.onScores(handleScores);

    return () => {
      // Cleanup if needed
    };
  }, []);

  const ScoreCard: React.FC<{ label: string; score: number; color: string }> = ({
    label,
    score,
    color,
  }) => {
    return (
      <div style={{
        backgroundColor: '#1a1a1a',
        borderRadius: '8px',
        padding: '1.5rem',
        marginBottom: '1rem',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.75rem',
        }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '500' }}>{label}</h3>
          <span style={{ fontSize: '1.5rem', fontWeight: '600', color }}>{score}</span>
        </div>
        <div style={{
          width: '100%',
          height: '8px',
          backgroundColor: '#333',
          borderRadius: '4px',
          overflow: 'hidden',
        }}>
          <div
            style={{
              width: `${score}%`,
              height: '100%',
              backgroundColor: color,
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>
    );
  };

  return (
    <div>
      <h2 style={{ marginBottom: '1rem', fontSize: '1.2rem' }}>Agent Scores</h2>
      <ScoreCard label="Emotion" score={scores.emotion} color="#ff6b6b" />
      <ScoreCard label="Commitment" score={scores.commitment} color="#4ecdc4" />
      <ScoreCard label="Sentiment" score={scores.sentiment} color="#95e1d3" />
      <ScoreCard label="Certainty" score={scores.certainty} color="#f38181" />
    </div>
  );
};

export default ScoreDashboard;

