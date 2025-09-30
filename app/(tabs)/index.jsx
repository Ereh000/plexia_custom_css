import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import MoviesList from "../../components/business/media/MoviesList";
import Slider from "../../components/business/media/Slider";
import MovieCardFull from "../../components/ui/cards/MovieCardFull";
import SearchBar from "../../components/ui/navigation/SearchBarHome";
import { usePullToRefresh } from "../../utils/hooks/usePullToRefresh";

import {
  fetchAllSeries,
  fetchCollectionItems,
  fetchCollections,
  fetchRecentSeries,
} from "../../utils/api/useJellyfin";

export default function Index() {
  const [jellyfinSeries, setJellyfinSeries] = useState([]);
  const [newRelease, setNewRelease] = useState([]);
  const [recentSeries, setRecentSeries] = useState([]);
  const [loading, setLoading] = useState(true);

  // console.log("JELLYFIN_URL", process.env.EXPO_PUBLIC_JELLYFIN_URI);

  const loadSeries = async () => {
    try {
      const collections = await fetchCollections();
      const recentSeriesData = await fetchRecentSeries();
      setRecentSeries(recentSeriesData);
      // console.log("collection", collections);

      // Find "Trending Now" collection
      const trendingCollection = collections.find(
        (collection) => collection.Name === "Trending Now"
      );
      // Find "New Release" collection
      const newReleaseCollection = collections.find(
        (collection) => collection.Name === "New Release"
      );

      if (trendingCollection || newReleaseCollection) {
        // Fetch items from "Trending Now" collection
        const trendingItems = await fetchCollectionItems(
          trendingCollection.Id
        );
        const newReleaseItems = await fetchCollectionItems(
          newReleaseCollection.Id
        );
        setJellyfinSeries(trendingItems);
        setNewRelease(newReleaseItems);
      } else {
        // Fallback to all series if "Trending Now" collection not found
        const series = await fetchAllSeries();
        setJellyfinSeries(series);
      }

      // const featuredSeason = await getFeaturedMovies("sultan");
    } catch (error) {
      console.error("Failed to fetch series:", error);
    } finally {
      setLoading(false);
    }
  };

  const { refreshing, handleRefresh } = usePullToRefresh(loadSeries);

  useEffect(() => {
    loadSeries();
  }, []);

  return (
    <>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0F0F23" />
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollViewContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={["#12CDD9"]}
              tintColor="#12CDD9"
            />
          }
        >
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#12CDD9" />
              <Text style={styles.loadingText}>Loading...</Text>
            </View>
          ) : (
            <>
              <View style={styles.searchBarContainer}>
                <View style={styles.searchBarWrapper}>
                  <SearchBar />
                </View>
              </View>
              {/* <JellyfinPlayer /> */}
              <Slider series={jellyfinSeries} />
              <View style={styles.contentContainer}>
                <View style={styles.mostPopular}>
                  {/* <Categories /> */}
                  <MoviesList
                    title="Treading now"
                    movies={jellyfinSeries}
                    series={true}
                    contentType="series"
                  />

                  <MoviesList
                    title="Recently Added Series"
                    movies={recentSeries}
                    series={true}
                    contentType="series"
                  />
                  <View style={styles.movieCardContainer}>
                    <MovieCardFull movie={jellyfinSeries[0]} />
                  </View>
                  <MoviesList
                    title="New Release"
                    movies={newRelease}
                    series={true}
                    contentType="series"
                  />
                  <View style={styles.movieCardContainer}>
                    <MovieCardFull movie={jellyfinSeries[1]} />
                  </View>
                  <MoviesList
                    title="Top Rated"
                    movies={jellyfinSeries}
                    series={true}
                    contentType="series"
                  />
                </View>
              </View>
            </>
          )}
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    minHeight: '100%',
    backgroundColor: '#0F0F23', // bg-dark equivalent
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 0,
    paddingBottom: 80, // pb-20 equivalent (20 * 4 = 80)
  },
  scrollViewContent: {
    minHeight: '100%',
    paddingBottom: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80, // py-20 equivalent (20 * 4 = 80)
  },
  loadingText: {
    color: '#9CA3AF', // text-grey equivalent
    marginTop: 16, // mt-4 equivalent (4 * 4 = 16)
  },
  searchBarContainer: {
    width: '100%',
    marginTop: 32, // mt-8 equivalent (8 * 4 = 32)
    marginBottom: 24, // mb-6 equivalent (6 * 4 = 24)
    paddingHorizontal: 16, // px-4 equivalent (4 * 4 = 16)
  },
  searchBarWrapper: {
    width: '100%',
  },
  contentContainer: {
    width: '100%',
    paddingBottom: 80, // pb-20 equivalent (20 * 4 = 80)
    marginTop: 8, // mt-2 equivalent (2 * 4 = 8)
    paddingHorizontal: 16, // px-4 equivalent (4 * 4 = 16)
  },
  mostPopular: {
    width: '100%',
  },
  movieCardContainer: {
    // Empty container style for MovieCardFull components
  },
});
