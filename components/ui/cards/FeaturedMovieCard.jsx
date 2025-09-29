// FeaturedMovieCard.jsx

import { Icons } from "@/constants/icons";
import { BorderRadius, Colors, FontSizes, Spacing } from "@/constants/theme";
import { LinearGradient } from "expo-linear-gradient";
import { Image, StyleSheet, Text, View } from "react-native";
import { JELLYFIN_URL } from "../../../utils/api/useJellyfin";

const FeaturedMovieCard = ({ featuredMovies }) => {
  return (
    <View style={styles.container}>
      {/* Movie Poster with Premium Badge */}
      <View style={styles.posterContainer}>
        <Image
          source={{
            uri:
              `${JELLYFIN_URL}/Items/${featuredMovies.Id}/Images/Primary?format=jpg&quality=80` ||
              "https://image.tmdb.org/t/p/w500/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg",
          }}
          style={styles.posterImage}
          resizeMode="cover"
        />

        {/* Gradient Overlay */}
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.2)", "rgba(0,0,0,0.7)"]}
          style={styles.gradientOverlay}
        />
      </View>

      {/* Movie Details */}
      <View style={styles.detailsContainer}>
        {/* Premium Badge */}
        <View style={styles.premiumBadge}>
          <Text style={styles.premiumText}>Premium</Text>
        </View>
        <Text style={styles.movieTitle} numberOfLines={2}>
          {featuredMovies.Name || "Unknown Title"}
        </Text>
        <View style={styles.metaRow}>
          <Image 
            source={Icons.calendar} 
            style={styles.metaIcon}
            tintColor={Colors.grey}
          />
          <Text style={styles.metaText}>
            {featuredMovies.ProductionYear || "Unknown Year"}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Image 
            source={Icons.clock} 
            style={styles.metaIcon}
            tintColor={Colors.grey}
          />
          <Text style={styles.metaText}>
            {featuredMovies.Type || "Unknown Type"}
          </Text>
          <Text style={styles.ratingBadge}>
            {featuredMovies.CommunityRating || "Unknown Rating"}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Image 
            source={Icons.film} 
            style={styles.metaIcon}
            tintColor={Colors.orange}
          />
          <Text style={styles.genreText}>
            {featuredMovies.Genres || "Unknown Genre"}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    flexDirection: 'row',
    gap: 18, // gap-[18px]
    alignItems: 'center',
    marginTop: Spacing.xxxl, // mt-8
  },
  posterContainer: {
    position: 'relative',
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
  },
  posterImage: {
    width: 128, // w-32
    height: 'auto',
    borderRadius: BorderRadius.xl,
    aspectRatio: 2 / 2.8,
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 128, // h-32
  },
  detailsContainer: {
    flex: 1,
    gap: Spacing.sm, // gap-2
  },
  premiumBadge: {
    backgroundColor: Colors.orange,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 4, // px-[4px]
    paddingVertical: 3, // py-[3px]
    maxWidth: 70, // max-w-[70px]
    borderRadius: BorderRadius.md,
  },
  premiumText: {
    fontSize: 11, // text-[11px]
    color: Colors.white,
  },
  movieTitle: {
    color: Colors.white,
    fontSize: FontSizes.h2, // text-xl
    marginVertical: Spacing.xs, // my-1
    fontWeight: 'bold',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5, // gap-[5px]
  },
  metaIcon: {
    width: Spacing.lg, // w-4 h-4
    height: Spacing.lg,
  },
  metaText: {
    color: Colors.grey,
    fontSize: FontSizes.h5, // text-sm
    lineHeight: 16,
  },
  ratingBadge: {
    fontSize: FontSizes.h5, // text-sm
    paddingHorizontal: 6, // px-[6px]
    paddingVertical: 2, // py-[2px]
    color: Colors.blue_accent,
    borderColor: Colors.blue_accent,
    marginLeft: 6, // ml-[6px]
    borderWidth: 1,
    borderRadius: 3,
  },
  genreText: {
    color: Colors.grey,
    fontSize: FontSizes.h5, // text-sm
    fontWeight: 'bold',
  },
});

export default FeaturedMovieCard;
