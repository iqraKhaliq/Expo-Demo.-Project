import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Animated, Easing } from 'react-native';
import { Audio } from 'expo-av';
import { Feather } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';

const WAVEFORM_BARS = 50;
const MAX_WAVE_HEIGHT = 30;

interface AudioPlayerProps {
  fileSource: string;
}

const AudioPlayer = ({ fileSource }: AudioPlayerProps) => {
  const [sound, setSound] = useState<Audio.Sound>();
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(1);
  const [waveform, setWaveform] = useState<number[]>([]);
  const playbackStatusRef = useRef<Audio.AVPlaybackStatus>();
  const progressAnim = useRef(new Animated.Value(0)).current;
  const waveAnimations = useRef<Animated.Value[]>([]);
  const animationRef = useRef<NodeJS.Timeout>();

  // Generate animated waveform values
  useEffect(() => {
    waveAnimations.current = Array(WAVEFORM_BARS)
      .fill(0)
      .map(() => new Animated.Value(0));
    return () => {
      if (animationRef.current) clearInterval(animationRef.current);
    };
  }, []);

  // Create realistic voice-like waveform
  const generateWaveform = () => {
    const data = [];
    for (let i = 0; i < WAVEFORM_BARS; i++) {
      // Create a pattern with peaks and valleys
      const baseHeight = 20 + 
        Math.sin(i / 5) * 25 + // Primary wave pattern
        Math.sin(i / 2) * 10 + // Secondary pattern
        Math.random() * 8;      // Some randomness
      data.push(Math.min(100, Math.max(8, baseHeight)));
    }
    setWaveform(data);
  };

  // Animate waveform when playing
  useEffect(() => {
    if (isPlaying) {
      startWaveAnimation();
    } else {
      stopWaveAnimation();
    }
    return stopWaveAnimation;
  }, [isPlaying, waveform]);

  const startWaveAnimation = () => {
    stopWaveAnimation();
    
    // Animate random bars in a wave-like pattern
    const animate = () => {
      waveform.forEach((_, i) => {
        if (Math.random() > 0.6) { // Animate random bars
          Animated.sequence([
            Animated.timing(waveAnimations.current[i], {
              toValue: 1,
              duration: 200 + Math.random() * 300,
              easing: Easing.out(Easing.quad),
              useNativeDriver: false,
            }),
            Animated.timing(waveAnimations.current[i], {
              toValue: 0,
              duration: 300 + Math.random() * 400,
              easing: Easing.out(Easing.quad),
              useNativeDriver: false,
            })
          ]).start();
        }
      });
    };

    // Start animation loop
    animate();
    animationRef.current = setInterval(animate, 500);
  };

  const stopWaveAnimation = () => {
    if (animationRef.current) {
      clearInterval(animationRef.current);
      animationRef.current = undefined;
    }
    waveAnimations.current.forEach(anim => anim.setValue(0));
  };

  // Load and analyze audio
  useEffect(() => {
    const loadAudio = async () => {
      try {
        generateWaveform();
        
        const localUri = fileSource.startsWith('file://') 
          ? fileSource 
          : (await FileSystem.downloadAsync(
              fileSource,
              FileSystem.cacheDirectory + 'temp_audio.mp3'
            )).uri;

        const { sound, status } = await Audio.Sound.createAsync(
          { uri: localUri },
          { progressUpdateIntervalMillis: 100 },
          onPlaybackStatusUpdate
        );
        
        setSound(sound);
        if (status.isLoaded) setDuration(status.durationMillis || 1);
      } catch (error) {
        console.error('Error loading audio', error);
      }
    };

    loadAudio();
    return () => {
      if (sound) sound.unloadAsync();
      stopWaveAnimation();
    };
  }, [fileSource]);

  const onPlaybackStatusUpdate = (status: Audio.AVPlaybackStatus) => {
    playbackStatusRef.current = status;
    if (status.isLoaded) {
      setPosition(status.positionMillis);
      setDuration(status.durationMillis || duration);
      setIsPlaying(status.isPlaying);
      
      // Smooth progress animation
      const progress = (status.positionMillis / status.durationMillis) * 100;
      Animated.timing(progressAnim, {
        toValue: progress,
        duration: 100,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start();
    }
  };

  const handlePlayPause = async () => {
    if (!sound) return;
    isPlaying ? await sound.pauseAsync() : await sound.playAsync();
  };

  const formatTime = (millis: number) => {
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const progressPercentage = (position / duration) * 100;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handlePlayPause} style={styles.playButton}>
        <Feather 
          name={isPlaying ? 'pause' : 'play'} 
          size={18} 
          color="white" 
          style={styles.playIcon}
        />
      </TouchableOpacity>

      <View style={styles.waveformContainer}>
        {waveform.map((height, index) => {
          const isPlayed = (index / WAVEFORM_BARS) * 100 < progressPercentage;
          const baseHeight = (height / 100) * MAX_WAVE_HEIGHT;
          
          return (
            <View key={index} style={styles.barContainer}>
              <Animated.View style={[
                styles.waveBar,
                { 
                  height: waveAnimations.current[index]?.interpolate({
                    inputRange: [0, 1],
                    outputRange: [
                      baseHeight, 
                      Math.min(MAX_WAVE_HEIGHT, baseHeight * 1.3)
                    ]
                  }),
                  backgroundColor: isPlayed ? '#25D366' : '#CED5D9',
                  opacity: waveAnimations.current[index]?.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 0.8]
                  })
                }
              ]} />
            </View>
          );
        })}
      </View>

      <Text style={styles.durationText}>
        {formatTime(position)} / {formatTime(duration)}
      </Text>

      <View style={styles.progressTrack}>
        <Animated.View style={[
          styles.progressFill,
          { width: progressAnim.interpolate({
              inputRange: [0, 100],
              outputRange: ['0%', '100%']
            }) 
          }
        ]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F0F2F5',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    width: '85%',
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  playButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#25D366',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  playIcon: {
    marginLeft: 2,
  },
  waveformContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: MAX_WAVE_HEIGHT,
    marginRight: 12,
  },
  barContainer: {
    flex: 1,
    marginHorizontal: 1,
    justifyContent: 'flex-end',
  },
  waveBar: {
    width: '100%',
    borderRadius: 2,
    minHeight: 3,
  },
  durationText: {
    fontSize: 13,
    color: '#667781',
    minWidth: 100,
    textAlign: 'right',
    fontFamily: 'System',
    fontWeight: '500',
  },
  progressTrack: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#E1E4E6',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#25D366',
    borderBottomLeftRadius: 20,
  },
});

export default AudioPlayer;
// // import {
// //     Waveform,
// //     type IWaveformRef,
// // } from '@simform_solutions/react-native-audio-waveform';
// interface PlayAudioProps {
//     fileSource: string,
// }
// export default function PlayAudio({ fileSource }: PlayAudioProps) {
//     // const ref = useRef<IWaveformRef>(null);
//     // return (<Waveform
//     //     mode="static"
//     //     ref={ref}
//     //     path={fileSource}
//     //     candleSpace={2}
//     //     candleWidth={4}
//     //     scrubColor="white"
//     //     onPlayerStateChange={playerState => console.log(playerState)}
//     //     onPanStateChange={isMoving => console.log(isMoving)}
//     // />)
// }
