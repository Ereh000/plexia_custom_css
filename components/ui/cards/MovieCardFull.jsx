// MovieCardFull.jsx

import { Icons } from "@/constants/icons";
import { BorderRadius, Colors, FontSizes, Spacing } from "@/constants/theme";
import { API_KEY, fetchSeasons, JELLYFIN_URL } from "@/utils/api/useJellyfin";
import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const MovieCardFull = ({ title, date, genre, imageUrl, movie }) => {
  const movieId = movie?.Id;
  const [seasons, setSeasons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadSeasons = async () => {
      if (!movie?.Id) return;

      try {
        setLoading(true);
        setError(null);
        const fetchedSeasons = await fetchSeasons(movie.Id);
        // console.log("Fetched seasons:", fetchedSeasons);

        // Handle the response - it should be an array of season objects
        if (Array.isArray(fetchedSeasons)) {
          setSeasons(fetchedSeasons);
        } else {
          console.warn(
            "Expected array of seasons, got:",
            typeof fetchedSeasons
          );
          setSeasons([]);
        }
      } catch (err) {
        console.error("Error fetching seasons:", err);
        setError(err.message || "Failed to load seasons");
        setSeasons([]);
      } finally {
        setLoading(false);
      }
    };

    loadSeasons();
  }, [movie?.Id]);

  return (
    <View style={styles.container}>
      <Link href={`/media/series/${movieId}`} asChild>
        <TouchableOpacity>
          <View style={styles.imageContainer}>
            <Image
              source={{
                uri:
                  imageUrl ||
                  (seasons.length > 0 && seasons[0].ImageTags?.Primary
                    ? `${JELLYFIN_URL}/Items/${movie.Id}/Images/Thumb?maxHeight=400&quality=90`
                    : "https://i.pinimg.com/736x/65/5e/e0/655ee0b8e348b99696ef44605bbaddce.jpg"),
              }} // Placeholder image
              style={styles.backgroundImage}
              resizeMode="cover"
            />
            <View style={styles.playOverlay}>
              <Image
                source={Icons.play}
                style={styles.playIcon}
                tintColor={Colors.white}
              />
            </View>
            {/* Season Count Badge */}
            {seasons.length > 0 && (
              <View style={styles.seasonBadge}>
                <Text style={styles.badgeText}>
                  S{seasons.length}
                </Text>
              </View>
            )}

            {/* Loading Badge */}
            {loading && (
              <View style={styles.loadingBadge}>
                <Text style={styles.badgeText}>...</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Link>
      <View style={styles.contentContainer}>
        <Text style={styles.titleText}>
          {title ||
            (seasons.length > 0 ? seasons[0].SeriesName : "Unknown Title")}
        </Text>

        {/* Season Information */}
        {seasons.length > 0 && (
          <View style={styles.seasonInfoContainer}>
            <Text style={styles.seasonCountText}>
              {/* {seasons.length}  */}
              Season{seasons.length > 1 ? "s" : ""} Available
            </Text>

            {/* Seasons Carousel */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.seasonsScrollView}
              contentContainerStyle={styles.seasonsScrollContent}
            >
              {seasons.map((season, index) => (
                <Link href={`/media/series/${movieId}`} asChild key={season.Id}>
                  <TouchableOpacity style={styles.seasonCard}>
                    <View style={styles.seasonImageContainer}>
                      <Image
                        source={{
                          uri: season.ImageTags?.Primary
                            ? `${JELLYFIN_URL}/Items/${season.Id}/Images/Primary?api_key=${API_KEY}&tag=${season.ImageTags.Primary}&width=240&height=360`
                            : "https://i.pinimg.com/736x/65/5e/e0/655ee0b8e348b99696ef44605bbaddce.jpg",
                        }}
                        style={styles.seasonImage}
                        resizeMode="cover"
                      />

                      {/* Season Number Badge */}
                      <View style={styles.seasonNumberBadge}>
                        <Text style={styles.badgeText}>
                          S{season.IndexNumber || index + 1}
                        </Text>
                      </View>

                      {/* Episode Count Badge */}
                      {season.UserData?.UnplayedItemCount && (
                        <View style={styles.episodeCountBadge}>
                          <Text style={styles.episodeCountText}>
                            {season.UserData.UnplayedItemCount} eps
                          </Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.seasonCardContent}>
                      <Text
                        style={styles.seasonNameText}
                        numberOfLines={1}
                      >
                        {season.Name}
                      </Text>
                      <Text style={styles.seasonYearText} numberOfLines={1}>
                        {season.ProductionYear || "Unknown Year"}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </Link>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Loading State */}
        {loading && (
          <Text style={styles.loadingText}>Loading seasons...</Text>
        )}

        {/* Error State */}
        {error && <Text style={styles.errorText}>Error: {error}</Text>}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // Empty - no classes on root View
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 208, // h-52 equivalent (52 * 4 = 208px)
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    // backgroundColor: 'rgba(0, 0, 0, 0.3)', // bg-black/30
  },
  playIcon: {
    width: Spacing.xxxl + Spacing.lg, // w-12 h-12 (48px)
    height: Spacing.xxxl + Spacing.lg,
  },
  seasonBadge: {
    position: 'absolute',
    bottom: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.8)', // bg-black/50
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingBadge: {
    position: 'absolute',
    bottom: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: Colors.grey,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
  },
  badgeText: {
    color: Colors.white,
    fontSize: FontSizes.h7, // text-xs equivalent
    fontWeight: 'bold',
  },
  contentContainer: {
    paddingHorizontal: 0, // px-0
  },
  titleText: {
    color: Colors.white,
    fontSize: FontSizes.h4,
    fontWeight: 'bold',
    marginBottom: Spacing.xs,
    marginTop: Spacing.sm,
  },
  seasonInfoContainer: {
    marginBottom: Spacing.lg,
  },
  seasonCountText: {
    color: Colors.grey,
    fontSize: FontSizes.h6,
    fontWeight: '600', // font-semibold
    marginBottom: Spacing.md,
  },
  seasonsScrollView: {
    marginHorizontal: -Spacing.lg, // -mx-4 equivalent
  },
  seasonsScrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  seasonCard: {
    marginRight: Spacing.md,
    backgroundColor: Colors.soft, // Assuming dark_light maps to soft
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    minWidth: '40%',
  },
  seasonImageContainer: {
    position: 'relative',
  },
  seasonImage: {
    width: '100%',
    height: 'auto', // h-32 equivalent
    aspectRatio: 2 / 3,
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
  },
  seasonNumberBadge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // bg-black/50
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  episodeCountBadge: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // bg-black/70
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
  },
  episodeCountText: {
    color: Colors.white,
    fontSize: FontSizes.h7, // text-xs
  },
  seasonCardContent: {
    padding: Spacing.sm,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.9)', // bg-black/70
  },
  seasonNameText: {
    color: Colors.white,
    fontSize: FontSizes.h6, // text-xs
    fontWeight: '600', // font-semibold
    marginBottom: 2,
  },
  seasonYearText: {
    color: Colors.grey,
    fontSize: FontSizes.h7, // text-xs
  },
  loadingText: {
    color: Colors.grey,
    fontSize: FontSizes.h6,
    marginBottom: Spacing.sm,
  },
  errorText: {
    color: Colors.red,
    fontSize: FontSizes.h6,
    marginBottom: Spacing.sm,
  },
});

export default MovieCardFull;
