---
title: Whisper Voice Commands
description: Integrate OpenAI's Whisper for robust voice-to-command translation with low latency and high accuracy
keywords: [Whisper, speech recognition, voice commands, audio processing, ASR, OpenAI, natural language]
sidebar_position: 1
---

# Whisper Voice Commands

## Introduction

Voice interaction is the most natural way for humans to communicate with robots. Instead of programming complex behaviors or using joysticks, users can simply speak commands like "pick up the cup" or "go to the kitchen." **OpenAI Whisper** is a state-of-the-art automatic speech recognition (ASR) system that enables robust voice-to-text conversion with high accuracy across multiple languages and accents.

Whisper offers several advantages for robotics:
- **Robustness**: Trained on 680,000 hours of multilingual data
- **Accuracy**: Near-human performance on speech recognition
- **Multilingual**: Supports 99 languages
- **Noise tolerance**: Works in challenging acoustic environments
- **Open source**: Free to use and modify

In this chapter, you'll learn to integrate Whisper with ROS 2, process real-time audio input, convert speech to text commands, handle noisy environments, and build a voice command interface for your humanoid robot.

## Learning Objectives

By the end of this chapter, you will be able to:
- Install and configure Whisper for real-time speech recognition
- Capture audio input from microphones in ROS 2
- Process audio streams and convert speech to text
- Implement voice activity detection (VAD) for efficient processing
- Handle background noise and multiple speakers
- Create a voice command interface for robot control
- Measure and optimize latency for real-time interaction

## Prerequisites

- Completion of [Module 3: NVIDIA Isaac Platform](../module-3-isaac/index.md)
- Python 3.8 or later
- Basic understanding of audio signal processing
- Familiarity with neural networks
- Microphone hardware (USB microphone or built-in)

## What is Whisper?

### Whisper Architecture

Whisper is a Transformer-based encoder-decoder model trained on diverse audio data:

**Encoder**: Processes audio spectrograms (mel-frequency features)
**Decoder**: Generates text transcriptions autoregressively

**Model sizes**:
- **Tiny**: 39M parameters, fastest, lowest accuracy
- **Base**: 74M parameters, good balance
- **Small**: 244M parameters, better accuracy
- **Medium**: 769M parameters, high accuracy
- **Large**: 1550M parameters, best accuracy, slowest

**Trade-offs**:
- Larger models: Higher accuracy, slower inference
- Smaller models: Lower accuracy, faster inference

For real-time robotics, **base** or **small** models offer the best balance.

### Whisper vs. Traditional ASR

| Feature | Traditional ASR | Whisper |
|---------|----------------|---------|
| **Training data** | Limited, domain-specific | 680k hours, diverse |
| **Languages** | Usually single language | 99 languages |
| **Accents** | Limited | Robust to accents |
| **Noise** | Sensitive | Noise-tolerant |
| **Setup** | Complex (language models, acoustic models) | Simple (single model) |
| **Latency** | Low (streaming) | Moderate (chunk-based) |

## Installing Whisper

### System Requirements

**Hardware**:
- CPU: Modern multi-core processor
- RAM: 4GB+ (8GB+ for large models)
- GPU: NVIDIA GPU with CUDA (optional but recommended)

**Software**:
- Python 3.8+
- PyTorch 1.10+
- FFmpeg for audio processing

### Installation Steps

Install Whisper and dependencies:

```bash
# Install FFmpeg
sudo apt update
sudo apt install ffmpeg

# Install Whisper
pip install openai-whisper

# Install additional dependencies
pip install pyaudio numpy scipy

# For GPU acceleration (optional)
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
```

### Verifying Installation

Test Whisper with a sample audio file:

```python
import whisper

# Load model
model = whisper.load_model("base")

# Transcribe audio
result = model.transcribe("audio.mp3")
print(result["text"])
```

## Audio Capture in ROS 2

### Audio Message Type

Create a custom audio message or use `audio_common_msgs`:

```bash
# Install audio_common
sudo apt install ros-humble-audio-common
```

### Microphone Node

Create a ROS 2 node to capture audio:

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from audio_common_msgs.msg import AudioData
import pyaudio
import numpy as np

class MicrophoneNode(Node):
    def __init__(self):
        super().__init__('microphone_node')

        # Audio parameters
        self.sample_rate = 16000  # Whisper expects 16kHz
        self.chunk_size = 1024
        self.channels = 1  # Mono
        self.format = pyaudio.paInt16

        # Publisher for audio data
        self.audio_pub = self.create_publisher(
            AudioData,
            '/audio/input',
            10
        )

        # Initialize PyAudio
        self.audio = pyaudio.PyAudio()
        self.stream = self.audio.open(
            format=self.format,
            channels=self.channels,
            rate=self.sample_rate,
            input=True,
            frames_per_buffer=self.chunk_size,
            stream_callback=self.audio_callback
        )

        self.stream.start_stream()
        self.get_logger().info('Microphone node started')

    def audio_callback(self, in_data, frame_count, time_info, status):
        """Callback for audio stream"""

        # Convert bytes to numpy array
        audio_data = np.frombuffer(in_data, dtype=np.int16)

        # Publish audio data
        msg = AudioData()
        msg.data = audio_data.tobytes()
        self.audio_pub.publish(msg)

        return (in_data, pyaudio.paContinue)

    def destroy_node(self):
        """Cleanup on shutdown"""
        self.stream.stop_stream()
        self.stream.close()
        self.audio.terminate()
        super().destroy_node()

def main(args=None):
    rclpy.init(args=args)
    node = MicrophoneNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Voice Activity Detection (VAD)

### Why VAD?

Running Whisper on continuous audio is computationally expensive. **Voice Activity Detection** identifies when someone is speaking, allowing you to process only relevant audio segments.

### Implementing VAD

Use energy-based VAD:

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from audio_common_msgs.msg import AudioData
from std_msgs.msg import Bool
import numpy as np

class VoiceActivityDetector(Node):
    def __init__(self):
        super().__init__('voice_activity_detector')

        # Subscribe to audio
        self.audio_sub = self.create_subscription(
            AudioData,
            '/audio/input',
            self.audio_callback,
            10
        )

        # Publisher for VAD status
        self.vad_pub = self.create_publisher(
            Bool,
            '/audio/voice_detected',
            10
        )

        # VAD parameters
        self.energy_threshold = 500  # Adjust based on environment
        self.speech_frames = 0
        self.silence_frames = 0
        self.speech_threshold = 5  # Consecutive frames to trigger
        self.silence_threshold = 10  # Consecutive frames to stop

        self.is_speaking = False

        self.get_logger().info('Voice activity detector started')

    def audio_callback(self, msg):
        """Detect voice activity in audio"""

        # Convert bytes to numpy array
        audio_data = np.frombuffer(msg.data, dtype=np.int16)

        # Compute energy (RMS)
        energy = np.sqrt(np.mean(audio_data.astype(float)**2))

        # Update counters
        if energy > self.energy_threshold:
            self.speech_frames += 1
            self.silence_frames = 0
        else:
            self.silence_frames += 1
            self.speech_frames = 0

        # State transitions
        if not self.is_speaking and self.speech_frames >= self.speech_threshold:
            self.is_speaking = True
            self.get_logger().info('Speech detected')

        elif self.is_speaking and self.silence_frames >= self.silence_threshold:
            self.is_speaking = False
            self.get_logger().info('Speech ended')

        # Publish VAD status
        vad_msg = Bool()
        vad_msg.data = self.is_speaking
        self.vad_pub.publish(vad_msg)

def main(args=None):
    rclpy.init(args=args)
    node = VoiceActivityDetector()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Whisper Integration with ROS 2

### Speech Recognition Node

Create a node that transcribes audio using Whisper:

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from audio_common_msgs.msg import AudioData
from std_msgs.msg import String, Bool
import whisper
import numpy as np
import io
import wave
import tempfile

class WhisperNode(Node):
    def __init__(self):
        super().__init__('whisper_node')

        # Declare parameters
        self.declare_parameter('model_size', 'base')
        self.declare_parameter('language', 'en')
        self.declare_parameter('sample_rate', 16000)

        # Get parameters
        model_size = self.get_parameter('model_size').value
        self.language = self.get_parameter('language').value
        self.sample_rate = self.get_parameter('sample_rate').value

        # Load Whisper model
        self.get_logger().info(f'Loading Whisper model: {model_size}')
        self.model = whisper.load_model(model_size)
        self.get_logger().info('Whisper model loaded')

        # Subscribe to audio and VAD
        self.audio_sub = self.create_subscription(
            AudioData,
            '/audio/input',
            self.audio_callback,
            10
        )

        self.vad_sub = self.create_subscription(
            Bool,
            '/audio/voice_detected',
            self.vad_callback,
            10
        )

        # Publisher for transcriptions
        self.text_pub = self.create_publisher(
            String,
            '/voice/command',
            10
        )

        # Audio buffer
        self.audio_buffer = []
        self.is_recording = False
        self.max_buffer_duration = 10.0  # seconds

    def vad_callback(self, msg):
        """Handle VAD state changes"""

        if msg.data and not self.is_recording:
            # Start recording
            self.is_recording = True
            self.audio_buffer = []
            self.get_logger().info('Started recording')

        elif not msg.data and self.is_recording:
            # Stop recording and transcribe
            self.is_recording = False
            self.get_logger().info('Stopped recording, transcribing...')
            self.transcribe_buffer()

    def audio_callback(self, msg):
        """Buffer audio data while recording"""

        if self.is_recording:
            audio_data = np.frombuffer(msg.data, dtype=np.int16)
            self.audio_buffer.append(audio_data)

            # Check buffer duration
            duration = len(self.audio_buffer) * len(audio_data) / self.sample_rate
            if duration > self.max_buffer_duration:
                self.get_logger().warn('Max buffer duration reached, transcribing...')
                self.is_recording = False
                self.transcribe_buffer()

    def transcribe_buffer(self):
        """Transcribe buffered audio"""

        if len(self.audio_buffer) == 0:
            return

        # Concatenate audio chunks
        audio_array = np.concatenate(self.audio_buffer)

        # Convert to float32 and normalize
        audio_float = audio_array.astype(np.float32) / 32768.0

        # Transcribe with Whisper
        try:
            result = self.model.transcribe(
                audio_float,
                language=self.language,
                fp16=False  # Set to True if using GPU
            )

            text = result["text"].strip()

            if text:
                self.get_logger().info(f'Transcription: "{text}"')

                # Publish transcription
                msg = String()
                msg.data = text
                self.text_pub.publish(msg)
            else:
                self.get_logger().warn('Empty transcription')

        except Exception as e:
            self.get_logger().error(f'Transcription failed: {e}')

        # Clear buffer
        self.audio_buffer = []

def main(args=None):
    rclpy.init(args=args)
    node = WhisperNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Command Parsing and Validation

### Intent Recognition

Parse transcribed text into robot commands:

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
import re

class CommandParser(Node):
    def __init__(self):
        super().__init__('command_parser')

        # Subscribe to transcriptions
        self.text_sub = self.create_subscription(
            String,
            '/voice/command',
            self.text_callback,
            10
        )

        # Publisher for parsed commands
        self.command_pub = self.create_publisher(
            String,
            '/robot/command',
            10
        )

        # Define command patterns
        self.command_patterns = {
            'navigate': [
                r'go to (?:the )?(\w+)',
                r'navigate to (?:the )?(\w+)',
                r'move to (?:the )?(\w+)'
            ],
            'pick': [
                r'pick up (?:the )?(\w+)',
                r'grab (?:the )?(\w+)',
                r'grasp (?:the )?(\w+)'
            ],
            'place': [
                r'place (?:the )?\w+ on (?:the )?(\w+)',
                r'put (?:the )?\w+ on (?:the )?(\w+)'
            ],
            'stop': [
                r'stop',
                r'halt',
                r'freeze'
            ],
            'wave': [
                r'wave',
                r'say hello',
                r'greet'
            ]
        }

        self.get_logger().info('Command parser started')

    def text_callback(self, msg):
        """Parse text into robot commands"""

        text = msg.data.lower()
        self.get_logger().info(f'Parsing: "{text}"')

        # Try to match command patterns
        for command_type, patterns in self.command_patterns.items():
            for pattern in patterns:
                match = re.search(pattern, text)
                if match:
                    # Extract parameters
                    params = match.groups() if match.groups() else []

                    # Format command
                    if params:
                        command = f"{command_type}:{','.join(params)}"
                    else:
                        command = command_type

                    self.get_logger().info(f'Parsed command: {command}')

                    # Publish command
                    cmd_msg = String()
                    cmd_msg.data = command
                    self.command_pub.publish(cmd_msg)
                    return

        # No match found
        self.get_logger().warn(f'Could not parse command: "{text}"')

def main(args=None):
    rclpy.init(args=args)
    node = CommandParser()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Handling Noisy Environments

### Noise Reduction

Apply noise reduction to improve recognition:

```python
import numpy as np
from scipy.signal import butter, filtfilt

def apply_noise_reduction(audio_data, sample_rate):
    """Apply bandpass filter to reduce noise"""

    # Design bandpass filter (300Hz - 3400Hz for speech)
    nyquist = sample_rate / 2
    low = 300 / nyquist
    high = 3400 / nyquist

    b, a = butter(4, [low, high], btype='band')

    # Apply filter
    filtered = filtfilt(b, a, audio_data)

    return filtered

def normalize_audio(audio_data):
    """Normalize audio amplitude"""

    # Compute RMS
    rms = np.sqrt(np.mean(audio_data**2))

    # Target RMS (adjust based on testing)
    target_rms = 0.1

    # Normalize
    if rms > 0:
        normalized = audio_data * (target_rms / rms)
    else:
        normalized = audio_data

    return normalized
```

### Multi-Microphone Array

Use multiple microphones for beamforming:

```python
def beamforming(mic_signals, mic_positions, target_direction):
    """Simple delay-and-sum beamforming"""

    # Speed of sound (m/s)
    c = 343.0

    # Sample rate
    sample_rate = 16000

    # Compute delays for each microphone
    delays = []
    for pos in mic_positions:
        # Compute time delay
        delay = np.dot(pos, target_direction) / c
        delay_samples = int(delay * sample_rate)
        delays.append(delay_samples)

    # Align and sum signals
    max_delay = max(delays)
    output_length = len(mic_signals[0]) - max_delay

    output = np.zeros(output_length)
    for i, signal in enumerate(mic_signals):
        shift = max_delay - delays[i]
        output += signal[shift:shift + output_length]

    # Normalize
    output /= len(mic_signals)

    return output
```

## Performance Optimization

### GPU Acceleration

Enable GPU acceleration for faster inference:

```python
import torch

# Check GPU availability
device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"Using device: {device}")

# Load model on GPU
model = whisper.load_model("base", device=device)

# Transcribe with FP16 (faster on GPU)
result = model.transcribe(audio, fp16=True)
```

### Latency Measurement

Measure end-to-end latency:

```python
import time

class LatencyMonitor(Node):
    def __init__(self):
        super().__init__('latency_monitor')

        self.start_times = {}

        # Subscribe to VAD
        self.vad_sub = self.create_subscription(
            Bool,
            '/audio/voice_detected',
            self.vad_callback,
            10
        )

        # Subscribe to commands
        self.cmd_sub = self.create_subscription(
            String,
            '/robot/command',
            self.command_callback,
            10
        )

    def vad_callback(self, msg):
        if msg.data:
            # Speech started
            self.start_times['speech'] = time.time()

    def command_callback(self, msg):
        if 'speech' in self.start_times:
            # Compute latency
            latency = time.time() - self.start_times['speech']
            self.get_logger().info(f'End-to-end latency: {latency:.2f}s')
            del self.start_times['speech']
```

## Complete Voice Command System

### Launch File

Create a launch file for the complete system:

```python
# voice_command_launch.py
from launch import LaunchDescription
from launch_ros.actions import Node

def generate_launch_description():
    return LaunchDescription([
        # Microphone node
        Node(
            package='voice_control',
            executable='microphone_node',
            name='microphone',
            output='screen'
        ),

        # Voice activity detector
        Node(
            package='voice_control',
            executable='vad_node',
            name='vad',
            output='screen'
        ),

        # Whisper transcription
        Node(
            package='voice_control',
            executable='whisper_node',
            name='whisper',
            parameters=[
                {'model_size': 'base'},
                {'language': 'en'}
            ],
            output='screen'
        ),

        # Command parser
        Node(
            package='voice_control',
            executable='command_parser',
            name='parser',
            output='screen'
        ),

        # Latency monitor
        Node(
            package='voice_control',
            executable='latency_monitor',
            name='latency',
            output='screen'
        )
    ])
```

Launch the system:

```bash
ros2 launch voice_control voice_command_launch.py
```

## Exercises

### Exercise 1: Basic Voice Recognition

Set up basic voice recognition:
- Install Whisper and dependencies
- Create a microphone node that captures audio
- Transcribe audio using Whisper
- Print transcriptions to console
- Test with various commands and measure accuracy

### Exercise 2: Voice Activity Detection

Implement VAD:
- Create a VAD node using energy-based detection
- Tune threshold parameters for your environment
- Measure false positive and false negative rates
- Compare with and without VAD (processing time)

### Exercise 3: Command System

Build a complete command system:
- Implement command parsing with regex patterns
- Add at least 5 command types (navigate, pick, place, stop, wave)
- Test with natural language variations
- Measure end-to-end latency from speech to command
- Handle ambiguous or invalid commands gracefully

## Summary

Whisper enables robust voice interaction for humanoid robots. Key takeaways:

- **Whisper**: State-of-the-art ASR with high accuracy and multilingual support
- **VAD**: Reduces computational cost by processing only speech segments
- **ROS 2 integration**: Seamless integration with robot control systems
- **Command parsing**: Convert natural language to structured robot commands
- **Noise handling**: Filters and beamforming improve robustness
- **Latency optimization**: GPU acceleration and efficient processing for real-time interaction

With Whisper, humanoid robots can understand natural language commands, enabling intuitive human-robot interaction.

## References

1. Radford, A., et al. (2022). "Robust Speech Recognition via Large-Scale Weak Supervision". *OpenAI Technical Report*. [https://cdn.openai.com/papers/whisper.pdf](https://cdn.openai.com/papers/whisper.pdf)
2. OpenAI Whisper GitHub Repository. [https://github.com/openai/whisper](https://github.com/openai/whisper)
3. Baevski, A., et al. (2020). "wav2vec 2.0: A Framework for Self-Supervised Learning of Speech Representations". *NeurIPS*. [arXiv:2006.11477](https://arxiv.org/abs/2006.11477)
4. Vaswani, A., et al. (2017). "Attention is All You Need". *NeurIPS*. [arXiv:1706.03762](https://arxiv.org/abs/1706.03762)
5. PyAudio Documentation. [https://people.csail.mit.edu/hubert/pyaudio/](https://people.csail.mit.edu/hubert/pyaudio/)
6. ROS 2 audio_common Package. [https://github.com/ros-drivers/audio_common](https://github.com/ros-drivers/audio_common)
7. Sohn, J., Kim, N. S., & Sung, W. (1999). "A statistical model-based voice activity detection". *IEEE Signal Processing Letters*, 6(1), 1-3. DOI: 10.1109/97.736233
8. Benesty, J., et al. (2008). *Microphone Array Signal Processing*. Springer. DOI: 10.1007/978-3-540-78612-2
