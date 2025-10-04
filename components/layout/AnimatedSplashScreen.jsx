import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef } from 'react';
import { Animated, Dimensions, Image, Text, View } from 'react-native';
import { BorderRadius, Colors, FontSizes, Spacing } from '../../constants/theme';

// Import the new Plexia logo
const newPlexiaLogo = require('../../assets/icons/logo/new-plexia-logo.png');

const { width, height } = Dimensions.get('window');

const AnimatedSplashScreen = ({ onAnimationFinish }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const logoFadeAnim = useRef(new Animated.Value(0)).current;
  const textFadeAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animationSequence = Animated.sequence([
      // Initial fade in
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      // Logo scale and fade in with rotation
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(logoFadeAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]),
      // Text fade in
      Animated.timing(textFadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      // Progress bar animation
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: false,
      }),
    ]);

    // Glow effect animation (continuous)
    const glowAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2500,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2500,
          useNativeDriver: true,
        }),
      ])
    );

    // Start animations
    animationSequence.start(() => {
      // Wait a bit before finishing
      setTimeout(() => {
        onAnimationFinish();
      }, 500);
    });

    glowAnimation.start();

    return () => {
      glowAnimation.stop();
    };
  }, []);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.2, 0.6],
  });

  const logoRotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={{ flex: 1, position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1000 }}>
      <LinearGradient
        colors={['#0F0F23', '#1A1A2E', '#2A1810', '#0F0F23']}
        locations={[0, 0.3, 0.7, 1]}
        style={{ flex: 1, justifyContent: 'center', alignItems: 'center', width: "100%", height: "100%" }}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            alignItems: 'center',
            justifyContent: 'center',
            width: "100%",
            height: "100%",
          }}
        >
          {/* Animated Glow Effect - Golden Theme */}
          {/* <Animated.View
            style={{
              position: 'absolute',
              width: 200,
              height: 200,
              borderRadius: 100,
              backgroundColor: Colors.blue_accent,
              opacity: glowOpacity,
              transform: [{ scale: 1.8 }],
            }}
          /> */}

          {/* Logo Container - Redesigned for New Logo */}
          <Animated.View
            style={{
              transform: [
                { scale: scaleAnim },
                { rotate: logoRotation }
              ],
              opacity: logoFadeAnim,
              alignItems: 'center',
              marginBottom: Spacing.xxxl,
            }}
          >
            {/* New Plexia Logo */}
            <View
              style={{
                width: 160,
                height: 160,
                borderRadius: BorderRadius.xl,
                backgroundColor: 'rgba(221, 204, 142, 0.1)',
                justifyContent: 'center',
                alignItems: 'center',
                shadowColor: Colors.blue_accent,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.6,
                shadowRadius: 25,
                elevation: 25,
                borderWidth: 2,
                borderColor: 'rgba(221, 204, 142, 0.3)',
              }}
            >
              <Image
                source={newPlexiaLogo}
                style={{
                  width: 120,
                  height: 120,
                }}
                resizeMode="contain"
              />
            </View>
          </Animated.View>

          {/* App Name - Enhanced Typography */}
          <Animated.View
            style={{
              opacity: textFadeAnim,
              alignItems: 'center',
              marginBottom: Spacing.xxxl,
            }}
          >
            <Text
              style={{
                fontSize: 48,
                fontWeight: 'bold',
                color: Colors.white,
                letterSpacing: 6,
                textShadowColor: Colors.blue_accent,
                textShadowOffset: { width: 0, height: 0 },
                textShadowRadius: 15,
              }}
            >
              PLEXIA
            </Text>
            <Text
              style={{
                fontSize: FontSizes.h4,
                color: Colors.blue_accent,
                marginTop: Spacing.sm,
                letterSpacing: 3,
                fontWeight: '300',
                opacity: 0.9,
              }}
            >
              PREMIUM CINEMA EXPERIENCE
            </Text>
          </Animated.View>

          {/* Loading Progress Bar - Enhanced Design */}
          <Animated.View
            style={{
              opacity: textFadeAnim,
              alignItems: 'center',
            }}
          >
            <View
              style={{
                width: 240,
                height: 6,
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: BorderRadius.sm,
                overflow: 'hidden',
                borderWidth: 1,
                borderColor: 'rgba(221, 204, 142, 0.2)',
              }}
            >
              <Animated.View
                style={{
                  height: '100%',
                  width: progressWidth,
                  backgroundColor: Colors.blue_accent,
                  borderRadius: BorderRadius.sm,
                  shadowColor: Colors.blue_accent,
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.8,
                  shadowRadius: 6,
                }}
              />
            </View>
            <Text
              style={{
                color: 'rgba(255, 255, 255, 0.7)',
                fontSize: FontSizes.h5,
                marginTop: Spacing.lg,
                letterSpacing: 1.5,
                fontWeight: '300',
              }}
            >
              Loading your premium experience...
            </Text>
          </Animated.View>
        </Animated.View>
      </LinearGradient>
    </View>
  );
};

export default AnimatedSplashScreen;