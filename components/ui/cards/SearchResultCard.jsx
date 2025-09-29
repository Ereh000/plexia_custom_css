// SearchResultCard.jsx

import { Icons } from "@/constants/icons";
import { BorderRadius, Colors, FontSizes, Spacing } from "@/constants/theme";
import { formatRuntime, getJellyfinImageUrl } from "@/utils/api/searchJellyfin";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const SearchResultCard = ({ item }) => {
  const router = useRouter();
  
  if (!item) return null;
  
  const imageUrl = getJellyfinImageUrl(item.Id);
  const runtime = formatRuntime(item.RunTimeTicks);
  const genres = item.Genres ? item.Genres.slice(0, 1).join(", ") : "";
  const itemType = item.Type === "Series" ? "Series" : "Movie";
  
  const handlePress = () => {
    if (item.Type === "Series") {
      router.push(`/media/series/${item.Id}`);
    } else {
      router.push(`/media/movies/${item.Id}`);
    }
  };
  
  return (
    <TouchableOpacity onPress={handlePress}>
      <View style={styles.container}>
        {/* Movie/Series Poster */}
        <View style={styles.posterContainer}>
          <Image
            source={{
              uri: imageUrl || "https://via.placeholder.com/300x450/333/fff?text=No+Image",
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

        {/* Content Details */}
        <View style={styles.detailsContainer}>
          {/* Premium Badge */}
          <View style={styles.premiumBadge}>
            <Text style={styles.premiumText}>Premium</Text>
          </View>
          
          <Text style={styles.title} numberOfLines={2}>
            {item.Name || "Unknown Title"}
          </Text>
          
          {item.ProductionYear && (
            <View style={styles.metaRow}>
              <Image 
                source={Icons.calendar} 
                style={styles.metaIcon}
                tintColor={Colors.grey}
              />
              <Text style={styles.metaText}>
                {item.ProductionYear}
              </Text>
            </View>
          )}

          <View style={styles.metaRow}>
            {runtime && (
              <>
                <Image 
                  source={Icons.clock} 
                  style={styles.metaIcon}
                  tintColor={Colors.grey}
                />
                <Text style={styles.metaText}>{runtime} Minutes</Text>
              </>
            )}
            {item.OfficialRating && (
              <Text style={styles.ratingBadge}>
                {item.OfficialRating}
              </Text>
            )}
          </View>

          <View style={styles.metaRow}>
            <Image 
              source={Icons.film} 
              style={styles.metaIcon}
              tintColor={Colors.orange}
            />
            {genres && (
              <>
                <Text style={styles.genreText}>{genres}</Text>
                <View style={styles.separator} />
              </>
            )}
            <Text style={styles.typeText}>{itemType}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    flexDirection: 'row',
    gap: 18, // gap-[18px]
    alignItems: 'center',
    marginTop: Spacing.lg, // mt-4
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
  title: {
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
  separator: {
    width: 1, // w-[1px]
    height: '80%', // h-[80%]
    backgroundColor: Colors.grey,
    marginHorizontal: Spacing.xs, // mx-1
    borderRadius: BorderRadius.full,
  },
  typeText: {
    color: Colors.grey,
    fontSize: FontSizes.h5, // text-sm
  },
});

export default SearchResultCard;
