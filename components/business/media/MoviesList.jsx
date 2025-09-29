// MoviesList.jsx

import { Colors, FontSizes, Spacing } from "@/constants/theme";
import { JELLYFIN_URL } from "@/utils/api/useJellyfin";
import { Link } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MovieCard from "../../ui/cards/MovieCard";

const FeaturedMovies = ({ title, movies, series, contentType = "movies" }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentWrapper}>
        <View style={styles.headerContainer}>
          <Text style={styles.titleText}>{title}</Text>
          <Link
            href={`features/other/see-all?type=${contentType}&title=${encodeURIComponent(
              title
            )}`}
            asChild
          >
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </Link>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {movies.map((item) => {
            const imageUrl = item.ImageTags?.Primary
              ? `${JELLYFIN_URL}/Items/${item.Id}/Images/Primary?tag=${item.ImageTags.Primary}`
              : `${JELLYFIN_URL}/Items/${item.Id}/Images/Primary`;
            return (
              <MovieCard
                key={item.Id}
                id={item.Id}
                title={item.Name}
                genre={
                  item.GenreItems && item.GenreItems.length > 0
                    ? item.GenreItems[0].Name
                    : ""
                }
                imageUrl={imageUrl}
                rating={item.CommunityRating}
                releaseDate={item.PremiereDate}
                series={series}
                year={item.PremiereDate?.substring(0, 4)}
              />
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // Root container - no specific styles needed
  },
  contentWrapper: {
    marginTop: Spacing.xxxl, // mt-8 equivalent (32px)
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg, // mb-[16px] equivalent
  },
  titleText: {
    fontSize: FontSizes.h4,
    color: Colors.white,
    fontWeight: 'bold',
  },
  seeAllText: {
    fontSize: FontSizes.h6,
    color: Colors.blue_accent,
  },
});

export default FeaturedMovies;
