# Illocution Realtime

Real-time behavioral interview analysis tool that analyzes candidate responses during live interviews using acoustic features, transcription, and LLM-based agents.

## Features

- Live audio capture from system microphone
- Real-time transcription via Deepgram
- Acoustic feature extraction (pitch, energy, speaking rate, pauses)
- Four specialized analysis agents:
  - **Emotion Agent**: Measures care and excitement levels
  - **Commitment Agent**: Detects authenticity vs. bullshitting
  - **Sentiment Agent**: Analyzes excitement and positivity
  - **Certainty Agent**: Assesses confidence and certainty
- Real-time score dashboard with live updates
- Rubric-based analysis grounded on job descriptions

## Prerequisites

- Node.js 18+
- Python 3.8+
- uv (Python package manager) - https://github.com/astral-sh/uv
- FFmpeg installed and in PATH
- Deepgram API key
- OpenAI API key

## Setup

1. Install dependencies:
```bash
npm install
```

2. Install Python dependencies:
```bash
uv pip install -r python/requirements.txt
```
Or use the Makefile:
```bash
make install-python
```

3. Create `.env` file in the root directory:
```
DEEPGRAM_API_KEY=your_deepgram_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

## Development

Run in development mode:
```bash
npm run dev
```

This will:
- Start TypeScript compiler in watch mode for main process
- Start Vite dev server for renderer process
- Launch Electron app

## Building

Build for production:
```bash
npm run build
npm start
```

Package as distributable:
```bash
npm run package
```

## Usage

1. Launch the application
2. Enter your job description/rubric in the input screen
3. Click "Start Interview Analysis"
4. Click "Start Recording" to begin capturing audio
5. View real-time transcription and agent scores
6. Click "Stop Recording" when done

## Architecture

- **Main Process**: Audio capture, Deepgram WebSocket, acoustic processing, agent orchestration
- **Renderer Process**: React UI for rubric input and live dashboard
- **Python Script**: librosa-based acoustic feature extraction
- **Agents**: LLM-based analysis using GPT-4o

## Notes

- Audio capture uses FFmpeg with avfoundation on macOS
- Acoustic features are processed every 5 seconds
- Agent analysis runs every 8 seconds on transcript segments
- Scores are cached to avoid redundant API calls

