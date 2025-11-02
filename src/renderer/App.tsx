import React, { useState } from 'react';
import RubricInput from './components/RubricInput';
import InterviewDashboard from './components/InterviewDashboard';

function App() {
  const [rubric, setRubric] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  const handleRubricSubmit = async (submittedRubric: string) => {
    await window.electronAPI.setRubric(submittedRubric);
    setRubric(submittedRubric);
  };

  const handleStartRecording = async () => {
    if (!rubric) return;
    await window.electronAPI.startRecording();
    setIsRecording(true);
  };

  const handleStopRecording = async () => {
    await window.electronAPI.stopRecording();
    setIsRecording(false);
  };

  if (!rubric) {
    return <RubricInput onSubmit={handleRubricSubmit} />;
  }

  return (
    <InterviewDashboard
      rubric={rubric}
      isRecording={isRecording}
      onStartRecording={handleStartRecording}
      onStopRecording={handleStopRecording}
    />
  );
}

export default App;

