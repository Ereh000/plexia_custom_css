// see-all.jsx

import { BorderRadius, Colors, FontSizes, Spacing } from "@/constants/theme";
import { fetchAllMovies, fetchAllSeries, JELLYFIN_URL } from "@/utils/api/useJellyfin";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");
const itemWidth = (width - 48) / 2; // 2 columns with padding

const SeeAllMovies = () => {
  const { type = "movies", title = "All Content" } = useLocalSearchParams();
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const loadContent = async () => {
    try {
      let contentData;
      if (type === "series") {
        contentData = await fetchAllSeries();
      } else {
        contentData = await fetchAllMovies();
      }
      setContent(contentData);
    } catch (error) {
      console.error(`Failed to fetch ${type}:`, error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      // Animate content appearance
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  useEffect(() => {
    loadContent();
  }, [type]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadContent();
  };

  const handleItemPress = (item) => {
    if (type === "series") {
      router.push(`/media/series/${item.Id}`);
    } else {
      router.push(`/media/movies/${item.Id}`);
    }
  };

  const MovieItem = React.memo(({ item, index }) => {
    const imageUrl = item.ImageTags?.Primary
      ? `${JELLYFIN_URL}/Items/${item.Id}/Images/Primary?tag=${item.ImageTags.Primary}`
      : `${JELLYFIN_URL}/Items/${item.Id}/Images/Primary`;

    const itemFadeAnim = useRef(new Animated.Value(0)).current;
    const itemSlideAnim = useRef(new Animated.Value(30)).current;

    useEffect(() => {
      const delay = index * 100; // Stagger animation
      setTimeout(() => {
        Animated.parallel([
          Animated.timing(itemFadeAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(itemSlideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]).start();
      }, delay);
    }, [index]);

    return (
      <Animated.View
        style={{
          opacity: itemFadeAnim,
          transform: [{ translateY: itemSlideAnim }],
        }}
      >
        <TouchableOpacity
          style={[
            styles.movieItemContainer,
            {
              width: itemWidth,
              marginRight: index % 2 === 0 ? 16 : 0,
            }
          ]}
          onPress={() => handleItemPress(item)}
          activeOpacity={0.8}
        >
          <View style={styles.movieCard}>
            <Image
              source={{ uri: imageUrl }}
              style={[
                styles.movieImage,
                {
                  width: "100%",
                  height: itemWidth * 1.5,
                }
              ]}
              resizeMode="cover"
            />
            <View style={styles.movieDetails}>
              <Text
                style={styles.movieTitle}
                numberOfLines={2}
              >
                {item.Name}
              </Text>
              <Text style={styles.movieYear}>
                {item.ProductionYear || "Unknown Year"}
              </Text>
              {item.Genres && item.Genres.length > 0 && (
                <Text style={styles.movieGenres} numberOfLines={1}>
                  {item.Genres.slice(0, 2).join(", ")}
                </Text>
              )}
              {item.CommunityRating && (
                <View style={styles.ratingContainer}>
                  <Ionicons name="star" size={12} color="#FFD700" />
                  <Text style={styles.ratingText}>
                    {item.CommunityRating.toFixed(1)}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  });

  const renderMovieItem = ({ item, index }) => {
    return <MovieItem item={item} index={index} />;
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.headerLeft}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{decodeURIComponent(title)}</Text>
      </View>
      <Text style={styles.itemCount}>
        {content.length} {content.length === 1 ? "item" : "items"}
      </Text>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyStateContainer}>
      <Ionicons 
        name={type === "series" ? "tv-outline" : "film-outline"} 
        size={64} 
        color="#666" 
      />
      <Text style={styles.emptyStateTitle}>No {type} found</Text>
      <Text style={styles.emptyStateSubtitle}>
        There are no {type} available at the moment.
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0F0F23" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.blue_accent} />
          <Text style={styles.loadingText}>Loading {type}...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F0F23" />
      <View style={styles.contentContainer}>
        {renderHeader()}
        <Animated.View
          style={[
            styles.listContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }
          ]}
        >
          <FlatList
            data={content}
            renderItem={renderMovieItem}
            keyExtractor={(item) => item.Id}
            numColumns={2}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.flatListContent}
            refreshing={refreshing}
            onRefresh={handleRefresh}
            ListEmptyComponent={renderEmptyState}
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={10}
            removeClippedSubviews={true}
            getItemLayout={(data, index) => ({
              length: itemWidth * 1.5 + 20 + 80,
              offset: (itemWidth * 1.5 + 20 + 80) * Math.floor(index / 2),
              index,
            })}
          />
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: Spacing.lg, // px-4
    paddingTop: Spacing.xxxl, // pt-8
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: Colors.grey,
    marginTop: Spacing.lg,
    fontSize: FontSizes.h4, // text-base
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xxl, // mb-6
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: Spacing.lg, // mr-4
    padding: Spacing.sm, // p-2
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.soft, // Assuming card_dark maps to soft
  },
  headerTitle: {
    color: Colors.white,
    fontSize: FontSizes.h2, // text-xl
    fontWeight: 'bold',
  },
  itemCount: {
    color: Colors.grey,
    fontSize: FontSizes.h5, // text-sm
  },
  listContainer: {
    flex: 1,
  },
  flatListContent: {
    paddingBottom: 100,
  },
  movieItemContainer: {
    marginBottom: 20,
  },
  movieCard: {
    backgroundColor: Colors.soft, // Assuming card_dark maps to soft
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  movieImage: {
    backgroundColor: Colors.black, // #1a1a1a equivalent
  },
  movieDetails: {
    padding: Spacing.md, // p-3
  },
  movieTitle: {
    color: Colors.white,
    fontWeight: '600', // font-semibold
    fontSize: FontSizes.h5, // text-sm
    marginBottom: Spacing.xs, // mb-1
  },
  movieYear: {
    color: Colors.grey,
    fontSize: FontSizes.h7, // text-xs
    marginBottom: Spacing.sm, // mb-2
  },
  movieGenres: {
    color: Colors.blue_accent,
    fontSize: FontSizes.h7, // text-xs
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm, // mt-2
  },
  ratingText: {
    color: Colors.white,
    fontSize: FontSizes.h7, // text-xs
    marginLeft: Spacing.xs, // ml-1
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80, // py-20
  },
  emptyStateTitle: {
    color: Colors.grey,
    fontSize: FontSizes.h3, // text-lg
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  emptyStateSubtitle: {
    color: Colors.grey,
    fontSize: FontSizes.h5, // text-sm
    textAlign: 'center',
    paddingHorizontal: Spacing.xxxl, // px-8
  },
});

export default SeeAllMovies;
