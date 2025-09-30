// search.jsx

import { Colors, FontSizes, Spacing } from "@/constants/theme";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import MoviesList from "../../components/business/media/MoviesList";
import FeaturedMovieCard from "../../components/ui/cards/FeaturedMovieCard";
import SearchResultCard from "../../components/ui/cards/SearchResultCard";
import SearchBar from "../../components/ui/navigation/SearchBar";
import { getFeaturedMovies, searchJellyfinContent } from "../../utils/api/searchJellyfin";
import {
  fetchAllSeries,
  fetchCollectionItems,
  fetchCollections,
  fetchRecentSeries,
} from "../../utils/api/useJellyfin";
import { usePullToRefresh } from "../../utils/hooks/usePullToRefresh";

export default function Search() {
  const searchInputRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  const [featuredMovies, setFeaturedMovies] = useState([]);
  const [trendingSeries, setTrendingSeries] = useState([]);
  const [recentSeries, setRecentSeries] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  // Debounced search function
  const debouncedSearch = useCallback(async (query) => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(async () => {
      if (query.trim().length === 0) {
        setSearchResults([]);
        setHasSearched(false);
        setSearching(false);
        return;
      }

      setSearching(true);
      setHasSearched(true);

      try {
        const results = await searchJellyfinContent(query);
        setSearchResults(results);
      } catch (error) {
        console.error("Search failed:", error);
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 500); // 500ms debounce
  }, []);

  const handleSearch = (query) => {
    setSearchQuery(query);
    debouncedSearch(query);
  };

  const loadSeries = async () => {
    try {
      const featuredMovies = await getFeaturedMovies("sultan");
      setFeaturedMovies(featuredMovies);

      const collections = await fetchCollections();
      const recentSeriesData = await fetchRecentSeries();
      setRecentSeries(recentSeriesData);

      // Find "Trending Now" collection
      const trendingCollection = collections.find(
        (collection) => collection.Name === "Trending Now"
      );

      if (trendingCollection) {
        // Fetch items from "Trending Now" collection
        const trendingItems = await fetchCollectionItems(
          trendingCollection.Id
        );
        setTrendingSeries(trendingItems);
      } else {
        // Fallback to all series if "Trending Now" collection not found
        const series = await fetchAllSeries();
        setTrendingSeries(series.slice(0, 10)); // Limit to 10 items
      }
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

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  return (
    <>
      <View style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollViewContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[Colors.blue_accent]}
              tintColor={Colors.blue_accent}
            />
          }
        >
          <SearchBar
            ref={searchInputRef}
            onSearch={handleSearch}
            value={searchQuery}
            onChangeText={setSearchQuery}
            editable={true}
          />

          {/* Search Results */}
          {hasSearched ? (
            <View style={styles.resultsContainer}>
              {searching ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={Colors.blue_accent} />
                  <Text style={styles.loadingText}>Searching...</Text>
                </View>
              ) : (
                <>
                  {searchResults.length > 0 ? (
                    <>
                      <Text style={styles.resultsTitle}>
                        Search Results ({searchResults.length})
                      </Text>
                      {searchResults.map((item) => (
                        <SearchResultCard key={item.Id} item={item} />
                      ))}
                      {recentSeries.length > 0 && (
                        <MoviesList
                          title="You might like"
                          movies={recentSeries}
                          series={true}
                          contentType="series"

                        />
                      )}
                    </>
                  ) : (
                    <>
                      <View style={styles.noResultsContainer}>
                        <Text style={styles.noResultsTitle}>
                          No results found
                        </Text>
                        <Text style={styles.noResultsSubtitle}>
                          Try searching with different keywords
                        </Text>
                      </View>
                      {recentSeries.length > 0 && (
                        <MoviesList
                          title="You might like"
                          movies={recentSeries}
                          series={true}
                        />
                      )}
                    </>
                  )}
                </>
              )}
            </View>
          ) : (
            /* Default Content */
            <>
              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={Colors.blue_accent} />
                  <Text style={styles.loadingText}>Loading...</Text>
                </View>
              ) : (
                <>
                  {featuredMovies.length > 0 && (
                    <FeaturedMovieCard featuredMovies={featuredMovies[0]} />
                  )}
                  {trendingSeries.length > 0 && (
                    <MoviesList
                      title="Recommended for you"
                      movies={trendingSeries}
                      series={true}
                    />
                  )}
                  {recentSeries.length > 0 && (
                    <MoviesList
                      title="You might like"
                      movies={recentSeries}
                      series={true}
                    />
                  )}
                </>
              )}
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
    paddingTop: 40, // pt-10 equivalent
    paddingBottom: 128, // pb-32 equivalent
    paddingHorizontal: Spacing.lg, // px-4
    backgroundColor: Colors.dark,
    height: '100%',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 0, // px-0
  },
  scrollViewContent: {
    minHeight: '100%',
    paddingBottom: 10,
  },
  resultsContainer: {
    marginTop: Spacing.xxl, // mt-6
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80, // py-20 equivalent
  },
  loadingText: {
    color: Colors.grey,
    marginTop: Spacing.lg, // mt-4
  },
  resultsTitle: {
    color: Colors.white,
    fontSize: FontSizes.h2, // text-xl equivalent
    fontWeight: 'bold',
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80, // py-20 equivalent
  },
  noResultsTitle: {
    color: Colors.grey,
    fontSize: FontSizes.h3, // text-lg equivalent
  },
  noResultsSubtitle: {
    color: Colors.grey,
    fontSize: FontSizes.h5, // text-sm equivalent
    marginTop: Spacing.sm, // mt-2
    textAlign: 'center',
  },
});
