// OfflineVideoPlayer.jsx

import { BorderRadius, Colors, FontSizes, Spacing } from "@/constants/theme";
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useFocusEffect } from '@react-navigation/native';
import { Video } from 'expo-av';
import { router } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Dimensions, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Custom Landscape Video Player Component
const CustomLandscapePlayer = ({
  videoUrl,
  mediaInfo,
  onClose,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [loading, setLoading] = useState(true);
  const videoRef = useRef(null);
  const controlsTimeoutRef = useRef(null);

  // Auto-hide controls after 3 seconds
  const resetControlsTimeout = () => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    setShowControls(true);
    controlsTimeoutRef.current = setTimeout(() => {
      setShowControls(false);
    }, 3000);
  };

  // Show controls on touch
  const handleScreenTouch = () => {
    resetControlsTimeout();
  };

  // Initialize controls timeout
  useEffect(() => {
    resetControlsTimeout();
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, []);

  const screenData = Dimensions.get('window');

  const handlePlaybackStatusUpdate = (status) => {
    if (status.isLoaded) {
      setCurrentTime(status.positionMillis || 0);
      setDuration(status.durationMillis || 0);
      setIsPlaying(status.isPlaying || false);
      setLoading(false);
    }
  };

  const handlePlayPause = async () => {
    try {
      if (isPlaying) {
        await videoRef.current?.pauseAsync();
        setIsPlaying(false);
      } else {
        await videoRef.current?.playAsync();
        setIsPlaying(true);
      }
      resetControlsTimeout();
    } catch (error) {
      console.log('Error toggling play/pause:', error);
    }
  };

  const handleSeek = async (value) => {
    try {
      await videoRef.current?.setPositionAsync(value);
      setCurrentTime(value);
      resetControlsTimeout();
    } catch (error) {
      console.log('Error seeking:', error);
    }
  };

  const handleClose = async () => {
    try {
      // Stop video playback
      await videoRef.current?.pauseAsync();
      await videoRef.current?.unloadAsync();
      onClose();
    } catch (error) {
      console.log('Error closing player:', error);
      onClose();
    }
  };

  const formatTime = (milliseconds) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <TouchableOpacity
      style={styles.customPlayerContainer}
      activeOpacity={1}
      onPress={handleScreenTouch}
    >
      <Video
        ref={videoRef}
        style={{
          width: screenData.width,
          height: screenData.height,
        }}
        source={{
          uri: videoUrl,
        }}
        useNativeControls={false}
        resizeMode="contain"
        isLooping={false}
        shouldPlay={true}
        onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
        onLoad={(data) => {
          console.log('Video loaded successfully');
          setLoading(false);
        }}
        onError={(error) => {
          console.error('Video error:', error);
          setLoading(false);
        }}
      />

      {/* Loading Overlay */}
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={Colors.red} />
          <Text style={styles.loadingText}>Loading video...</Text>
          {mediaInfo && <Text style={styles.mediaTitle}>{mediaInfo.Name}</Text>}
        </View>
      )}

      {/* Custom Controls Overlay */}
      {showControls && !loading && (
        <View style={styles.controlsOverlay}>
          {/* Top Controls */}
          <View style={styles.topControls}>
            <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
              <Ionicons name="close" size={28} color={Colors.white} />
            </TouchableOpacity>

            {mediaInfo && (
              <View style={styles.mediaInfoTop}>
                <Text style={styles.mediaTitleTop} numberOfLines={1}>
                  {mediaInfo.Name}
                </Text>
                {mediaInfo.ProductionYear && (
                  <Text style={styles.mediaYear}>
                    {mediaInfo.ProductionYear}
                  </Text>
                )}
              </View>
            )}

            <View style={styles.topRightControls}>
              <TouchableOpacity style={styles.settingsButton}>
                <Ionicons name="settings-outline" size={24} color={Colors.white} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Center Controls */}
          <View style={styles.centerControls}>
            <TouchableOpacity
              style={styles.seekButton}
              onPress={() => handleSeek(Math.max(0, currentTime - 10000))}
            >
              <Ionicons name="play-back" size={32} color={Colors.white} />
              <Text style={styles.seekText}>10</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.playPauseButton}
              onPress={handlePlayPause}
            >
              <Ionicons
                name={isPlaying ? "pause" : "play"}
                size={56}
                color={Colors.white}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.seekButton}
              onPress={() =>
                handleSeek(Math.min(duration, currentTime + 10000))
              }
            >
              <Ionicons name="play-forward" size={32} color={Colors.white} />
              <Text style={styles.seekText}>10</Text>
            </TouchableOpacity>
          </View>

          {/* Bottom Controls */}
          <View style={styles.bottomControls}>
            <View style={styles.progressContainer}>
              <Text style={styles.timeText}>
                {formatTime(currentTime)} / {formatTime(duration)}
              </Text>

              <Slider
                style={styles.progressSlider}
                minimumValue={0}
                maximumValue={duration || 1}
                value={currentTime}
                onSlidingComplete={handleSeek}
                minimumTrackTintColor={Colors.red}
                maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
                thumbStyle={styles.sliderThumb}
              />
            </View>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
};

// Main OfflineVideoPlayer Component
const OfflineVideoPlayer = ({ route }) => {
  const { filePath, title, image } = route.params;
  const [isLandscape, setIsLandscape] = useState(true);

  const mediaInfo = {
    Name: title || 'Video Player',
    ProductionYear: null,
  };

  const handleClose = () => {
    router.back();
  };

  // Handle screen orientation
  useFocusEffect(
    React.useCallback(() => {
      const lockOrientation = async () => {
        try {
          await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
        } catch (error) {
          console.log('Error locking orientation:', error);
        }
      };

      const unlockOrientation = async () => {
        try {
          await ScreenOrientation.unlockAsync();
        } catch (error) {
          console.log('Error unlocking orientation:', error);
        }
      };

      lockOrientation();

      return () => {
        unlockOrientation();
      };
    }, [])
  );

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <CustomLandscapePlayer
        videoUrl={filePath}
        mediaInfo={mediaInfo}
        onClose={handleClose}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.black,
  },
  customPlayerContainer: {
    flex: 1,
    backgroundColor: Colors.black,
    position: "relative",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.black,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    zIndex: 2000,
  },
  loadingText: {
    color: Colors.white,
    fontSize: FontSizes.h3,
    marginTop: Spacing.md,
  },
  errorText: {
    color: Colors.red,
    fontSize: FontSizes.h4,
    textAlign: "center",
    paddingHorizontal: Spacing.xl,
  },
  controlsOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "space-between",
    zIndex: 1000,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  topControls: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.xl,
    paddingTop: 30,
  },
  closeButton: {
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  mediaInfoTop: {
    flex: 1,
    marginHorizontal: Spacing.xl,
  },
  mediaTitleTop: {
    color: Colors.white,
    fontSize: FontSizes.h2,
    fontWeight: "bold",
    textAlign: "center",
  },
  mediaTitle: {
    color: Colors.white,
    fontSize: FontSizes.h2,
    fontWeight: "bold",
    textAlign: "center",
  },
  mediaYear: {
    color: Colors.white_grey,
    fontSize: FontSizes.h5,
    textAlign: "center",
    marginTop: 2,
  },
  topRightControls: {
    flexDirection: "row",
  },
  settingsButton: {
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  centerControls: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 40,
  },
  seekButton: {
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: 15,
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  seekText: {
    color: Colors.white,
    fontSize: FontSizes.h7,
    position: "absolute",
    bottom: 2,
    fontWeight: "bold",
  },
  playPauseButton: {
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: Spacing.xl,
    borderRadius: 50,
  },
  bottomControls: {
    padding: Spacing.xl,
    paddingBottom: 30,
  },
  progressContainer: {
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: 15,
    borderRadius: BorderRadius.md,
  },
  timeText: {
    color: Colors.white,
    fontSize: FontSizes.h4,
    textAlign: "center",
    marginBottom: Spacing.md,
    fontWeight: "500",
  },
  progressSlider: {
    width: "100%",
    height: 40,
  },
  sliderThumb: {
    backgroundColor: Colors.red,
    width: 18,
    height: 18,
  },
});

export default OfflineVideoPlayer;
