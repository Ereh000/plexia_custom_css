// components/MovieCard.jsx

import { Icons } from "@/constants/icons";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Animated, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const MovieCard = ({ id, title, genre, imageUrl, series, rating, year }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [scaleValue] = useState(new Animated.Value(1));
  const router = useRouter();

  const handleImageLoadStart = () => {
    setIsLoading(true);
  };

  const handleImageLoadEnd = () => {
    setIsLoading(false);
  };

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = () => {
    const href = series ? `/media/series/${id}` : `/media/movies/${id}`;
    router.push(href);
  };

  return (
    <TouchableOpacity
      style={styles.touchableContainer}
      activeOpacity={0.8}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
    >
      <Animated.View
        style={[styles.cardContainer, { transform: [{ scale: scaleValue }] }]}
      >
        <View style={styles.movieContainer}>
          {/* Loading State */}
          {isLoading && (
            <View style={[styles.loadingOverlay, { aspectRatio: 2 / 3 }]}>
              <View style={styles.loadingSpinner} />
              <View style={styles.loadingBar} />
            </View>
          )}

          {/* Movie Poster */}
          <View style={styles.posterContainer}>
            <Image
              source={{ uri: imageUrl }}
              style={[styles.posterImage, { aspectRatio: 2 / 3 }]}
              resizeMode="cover"
              onLoadStart={handleImageLoadStart}
              onLoadEnd={handleImageLoadEnd}
              onError={(error) => {
                console.log("Image load error:", error.nativeEvent.error);
                handleImageLoadEnd();
              }}
              defaultSource={require("@/assets/images/slider-1.png")}
            />

            {/* Gradient Overlay */}
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.3)", "rgba(0,0,0,0.8)"]}
              style={styles.gradientOverlay}
            />

            {/* Genre Badge */}
            {genre && (
              <View style={styles.genreBadge}>
                <Text style={styles.genreText}>
                  {genre.toUpperCase()}
                </Text>
              </View>
            )}

            {/* Play Button Overlay */}
            <View style={styles.playButtonOverlay} pointerEvents="none">
              <View style={styles.playButtonContainer}>
                <Image
                  source={Icons.PlayButton}
                  style={styles.playButtonIcon}
                  tintColor={Colors.white}
                />
              </View>
            </View>
          </View>

          {/* Movie Info */}
          <View style={styles.movieInfo}>
            <Text
              style={styles.titleText}
              numberOfLines={2}
            >
              {title}
            </Text>

            {/* Year and Type */}
            <View style={styles.movieMeta}>
              <View style={styles.typeBadge}>
                <Text style={styles.typeText}>
                  {series ? "SERIES" : "MOVIE"}
                </Text>
              </View>
            </View>
          </View>

          {/* Rating Badge */}
          {rating && (
            <View style={styles.ratingBadge}>
              <Image
                source={Icons.star}
                style={styles.starIcon}
                tintColor="#FFD700"
              />
              <Text style={styles.ratingText}>
                {rating}
              </Text>
            </View>
          )}

          {/* Language */}
          <View style={styles.languageBadge}>
            <Text style={styles.languageText}>Urdu</Text>
          </View>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  touchableContainer: {
    marginRight: Spacing.md, // mr-3
  },
  cardContainer: {
    width: 144, // w-36 equivalent (36 * 4 = 144px)
    marginBottom: Spacing.lg, // mb-4
  },
  movieContainer: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(105, 105, 116, 0.5)', // bg-dark_gray/50
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  loadingSpinner: {
    width: 40, // w-10 h-10
    height: 40,
    backgroundColor: 'rgba(146, 146, 157, 0.3)', // bg-grey/30
    borderRadius: BorderRadius.full,
  },
  loadingBar: {
    width: 64, // w-16
    height: 8, // h-2
    backgroundColor: 'rgba(146, 146, 157, 0.2)', // bg-grey/20
    borderRadius: BorderRadius.full,
    marginTop: Spacing.sm,
  },
  posterContainer: {
    position: 'relative',
  },
  posterImage: {
    width: '100%',
    height: 'auto',
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80, // h-20 equivalent
  },
  genreBadge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: Colors.blue_accent,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
  },
  genreText: {
    color: Colors.white,
    fontSize: 10, // text-[10px]
    fontWeight: '600', // font-semibold
  },
  playButtonOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0, // Note: hover effects don't work in React Native
  },
  playButtonContainer: {
    width: Spacing.xxxl + Spacing.lg, // w-12 h-12 (48px)
    height: Spacing.xxxl + Spacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.2)', // bg-white/20
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonIcon: {
    width: Spacing.xxl, // w-6 h-6
    height: Spacing.xxl,
  },
  movieInfo: {
    padding: Spacing.md,
    paddingHorizontal: Spacing.xs,
  },
  titleText: {
    color: Colors.white,
    fontSize: 14, // text-sm equivalent
    fontWeight: '600', // font-semibold
    marginBottom: Spacing.xs,
    lineHeight: 20, // leading-5 equivalent
  },
  movieMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  typeBadge: {
    backgroundColor: Colors.black,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  typeText: {
    color: Colors.grey,
    fontSize: 10, // text-[10px]
    fontWeight: '500', // font-medium
  },
  ratingBadge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // bg-black/70
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  starIcon: {
    width: 12, // w-3 h-3
    height: 12,
    marginRight: Spacing.xs / 2, // mr-1
  },
  ratingText: {
    color: Colors.white,
    fontSize: 10, // text-[10px]
    fontWeight: '600', // font-semibold
  },
  languageBadge: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // bg-black/50
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  languageText: {
    color: Colors.white,
    fontSize: 10, // text-[10px]
    fontWeight: '600', // font-semibold
  },
});

export default MovieCard;
