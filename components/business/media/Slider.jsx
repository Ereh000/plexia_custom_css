// Slider.jsx

import { BorderRadius, Colors, Spacing } from "@/constants/theme";
import { JELLYFIN_URL } from "@/utils/api/useJellyfin";
import { Link } from "expo-router";
import { useRef, useState } from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width: screenWidth } = Dimensions.get("window");
const ITEM_WIDTH = screenWidth * 0.9; // 80% of screen width
const ITEM_MARGIN = 5; // Margin between items
const SIDE_ITEM_OFFSET = (screenWidth - ITEM_WIDTH) / 2 - ITEM_MARGIN;

const Slider = ({ series }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadingStates, setLoadingStates] = useState({});
  const scrollRef = useRef(null);

  const handleImageLoadStart = (index) => {
    setLoadingStates((prev) => ({ ...prev, [index]: true }));
  };

  const handleImageLoadEnd = (index) => {
    setLoadingStates((prev) => ({ ...prev, [index]: false }));
  };

  const handleScroll = (event) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(contentOffset / ITEM_WIDTH);
    setActiveIndex(newIndex);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        snapToInterval={ITEM_WIDTH + ITEM_MARGIN * 2}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingHorizontal: SIDE_ITEM_OFFSET,
        }}
      >
        {series ? (
          <>
            {series.map((movie, index) => (
              <View
                key={index}
                style={[
                  styles.movieItem,
                  {
                    width: ITEM_WIDTH,
                    marginHorizontal: ITEM_MARGIN,
                  },
                ]}
              >
                <Link href={`/media/series/${movie.Id}`} asChild>
                  <TouchableOpacity>
                    <View style={styles.movieContainer}>
                      <View style={styles.imageContainer}>
                        {loadingStates[index] && (
                          <View style={styles.loadingOverlay}>
                            <View style={styles.loadingSpinner} />
                          </View>
                        )}
                        <Image
                          source={{
                            uri: movie?.ImageTags?.Primary
                              ? `${JELLYFIN_URL}/Items/${movie.Id}/Images/Thumb?maxHeight=400&quality=90`
                              : movie?.images?.poster,
                          }}
                          style={styles.movieImage}
                          resizeMode="cover"
                          onLoadStart={() => handleImageLoadStart(index)}
                          onLoadEnd={() => handleImageLoadEnd(index)}
                          onError={() => handleImageLoadEnd(index)}
                        />
                      </View>
                    </View>
                  </TouchableOpacity>
                </Link>
              </View>
            ))}
          </>
        ) : (
          <Text>Loading...</Text>
        )}
      </ScrollView>

      {/* Pagination indicators */}
      <View style={styles.paginationContainer}>
        {series.map((_, index) => (
          <View
            key={index}
            style={[
              styles.paginationDot,
              index === activeIndex
                ? styles.activePaginationDot
                : styles.inactivePaginationDot,
            ]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,
    position: 'relative',
  },
  movieItem: {
    height: 'auto',
    aspectRatio: 4 / 2.3,
  },
  movieContainer: {
    backgroundColor: Colors.dark, // Assuming dark theme for gray-800
    position: 'relative',
    borderRadius: 10, // Custom value from rounded-[10px]
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.dark_gray, // Assuming for gray-700
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingSpinner: {
    width: Spacing.xxxl + Spacing.lg, // 48px (w-12 h-12)
    height: Spacing.xxxl + Spacing.lg,
    backgroundColor: Colors.grey, // Assuming for gray-600
    borderRadius: BorderRadius.full,
  },
  movieImage: {
    width: '100%',
    height: '100%',
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.lg,
    position: 'absolute',
    bottom: Spacing.lg,
    left: '50%',
    transform: [{ translateX: -50 }],
  },
  paginationDot: {
    width: 4,
    height: 4,
    borderRadius: BorderRadius.full,
    marginHorizontal: 4, // mx-1 equivalent
  },
  activePaginationDot: {
    backgroundColor: Colors.blue_accent,
    width: Spacing.xxxl, // !w-8 equivalent
  },
  inactivePaginationDot: {
    backgroundColor: Colors.blue_accent,
    opacity: 0.4,
  },
});

export default Slider;
