import numpy as np
import librosa
import sys
import json
import os

def extract_acoustic_features(audio_data: np.ndarray, sr: int = 16000) -> dict:
    features = {}
    
    # Pitch/F0 extraction
    f0, voiced_flag, voiced_probs = librosa.pyin(
        audio_data,
        fmin=librosa.note_to_hz('C2'),
        fmax=librosa.note_to_hz('C7')
    )
    f0_clean = f0[~np.isnan(f0)]
    
    if len(f0_clean) > 0:
        features['pitch_mean'] = float(np.mean(f0_clean))
        features['pitch_std'] = float(np.std(f0_clean))
        features['pitch_range'] = float(np.max(f0_clean) - np.min(f0_clean))
        features['voiced_ratio'] = float(np.sum(voiced_flag) / len(voiced_flag))
    else:
        features['pitch_mean'] = 0.0
        features['pitch_std'] = 0.0
        features['pitch_range'] = 0.0
        features['voiced_ratio'] = 0.0
    
    # Energy/amplitude analysis
    rms = librosa.feature.rms(y=audio_data)[0]
    features['energy_mean'] = float(np.mean(rms))
    features['energy_std'] = float(np.std(rms))
    features['energy_max'] = float(np.max(rms))
    
    # Speaking rate (approximate)
    duration = len(audio_data) / sr
    features['duration'] = duration
    features['speaking_rate'] = float(len(audio_data) / duration) if duration > 0 else 0.0
    
    # Pause detection
    frame_length = 2048
    hop_length = 512
    energy_threshold = np.percentile(rms, 20)
    silence_frames = np.sum(rms < energy_threshold)
    features['pause_ratio'] = float(silence_frames / len(rms)) if len(rms) > 0 else 0.0
    
    # Prosodic features
    spectral_centroids = librosa.feature.spectral_centroid(y=audio_data, sr=sr)[0]
    features['spectral_centroid_mean'] = float(np.mean(spectral_centroids))
    
    # Zero crossing rate (indicates pitch variation)
    zcr = librosa.feature.zero_crossing_rate(audio_data)[0]
    features['zcr_mean'] = float(np.mean(zcr))
    
    return features

def bin_features(features: dict) -> str:
    descriptions = []
    
    # Pitch analysis
    if features['pitch_mean'] > 200:
        descriptions.append("high pitched voice")
    elif features['pitch_mean'] < 150:
        descriptions.append("low pitched voice")
    else:
        descriptions.append("medium pitched voice")
    
    if features['pitch_range'] > 100:
        descriptions.append("wide pitch variation")
    elif features['pitch_range'] < 50:
        descriptions.append("monotone speech")
    
    # Energy analysis
    if features['energy_mean'] > 0.1:
        descriptions.append("high energy speech")
    elif features['energy_mean'] < 0.05:
        descriptions.append("low energy speech")
    
    if features['energy_std'] > 0.05:
        descriptions.append("variable energy")
    else:
        descriptions.append("steady energy")
    
    # Speaking rate
    if features['speaking_rate'] > 20000:
        descriptions.append("fast speaking rate")
    elif features['speaking_rate'] < 10000:
        descriptions.append("slow speaking rate")
    else:
        descriptions.append("moderate speaking rate")
    
    # Pause analysis
    if features['pause_ratio'] > 0.3:
        descriptions.append("many pauses")
    elif features['pause_ratio'] < 0.1:
        descriptions.append("few pauses")
    
    # Prosody
    if features['zcr_mean'] > 0.15:
        descriptions.append("varied intonation")
    else:
        descriptions.append("flat intonation")
    
    return ". ".join(descriptions) + "."

if __name__ == '__main__':
    try:
        audio_bytes = sys.stdin.buffer.read()
        
        if len(audio_bytes) == 0:
            print(json.dumps({"error": "No audio data received"}))
            sys.exit(1)
        
        audio_array = np.frombuffer(audio_bytes, dtype=np.int16).astype(np.float32) / 32768.0
        
        features = extract_acoustic_features(audio_array, sr=16000)
        description = bin_features(features)
        
        result = {
            "features": features,
            "description": description
        }
        
        print(json.dumps(result))
        
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)

