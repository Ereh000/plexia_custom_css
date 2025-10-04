// app/series/[id].jsx

import { BorderRadius, Colors, FontSizes, Spacing } from "@/constants/theme";
import { useDownloads } from "@/contexts/DownloadContext";
import { router, useLocalSearchParams } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Player from "../../../components/business/player/Player";
import TrailerPlayer from "../../../components/business/player/TrailerPlayer";
import EpisodeList from "../../../components/ui/cards/EpisodeCard";
import { Icons } from "../../../constants/icons";
import {
  fetchAllSeries,
  fetchEpisodes,
  fetchSeasons,
  JELLYFIN_URL,
} from "../../../utils/api/useJellyfin";

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const SeriesDetail = () => {
  const { id } = useLocalSearchParams(); // series id
  const { downloads } = useDownloads();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPlayingTrailer, setIsPlayingTrailer] = useState(false);
  const [seriesData, setSeriesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentEpisodeId, setCurrentEpisodeId] = useState(null);
  const [closePlayer, setClosePlayer] = useState(false);

  // Responsive spacing calculations
  const responsiveSpacing = useMemo(() => ({
    heroHeight: screenHeight * 0.80,
    posterWidth: screenWidth * 0.55,
    maxPosterWidth: 240,
    minPosterWidth: 180,
    horizontalPadding: screenWidth > 400 ? Spacing.xl : Spacing.lg,
    buttonSpacing: screenWidth > 400 ? Spacing.md : Spacing.sm,
  }), [screenWidth, screenHeight]);

  // Helper function to check if an episode is downloaded
  const isEpisodeDownloaded = useCallback((episodeId) => {
    console.log("Checking if episode is downloaded:", episodeId);
    console.log("Available downloads:", downloads);

    // Look for download by jellyfinId or itemId (not the download id)
    const download = downloads.find(
      (d) => d.jellyfinId === episodeId || d.itemId === episodeId
    );
    console.log("Found download for episode:", download);

    const isDownloaded =
      download && download.status === "completed" && download.filePath;
    console.log("Is episode downloaded?", isDownloaded);

    return isDownloaded;
  }, [downloads]);

  // Helper function to play episode (either offline or online)
  const playEpisode = useCallback((episodeId) => {
    console.log("Playing episode:", episodeId);

    if (isEpisodeDownloaded(episodeId)) {
      const download = downloads.find(
        (d) => d.jellyfinId === episodeId || d.itemId === episodeId
      );
      console.log(
        "PLAYING OFFLINE - Downloaded video found:",
        download.filePath
      );

      // Navigate to offline player with the file path
      router.push(
        `/media/player/offline/${encodeURIComponent(download.filePath)}`
      );
    } else {
      console.log("PLAYING ONLINE - No download found, streaming from server");

      // Play online as usual
      setCurrentEpisodeId(episodeId);
      setIsPlaying(true);
    }
  }, [isEpisodeDownloaded, downloads, router]);

  // Fetch series data
  const loadSeriesData = useCallback(async () => {
    try {
      setLoading(true);
      const allSeries = await fetchAllSeries();
      const series = allSeries.find((s) => s.Id === id);
      setSeriesData(series);
    } catch (error) {
      console.error("Failed to fetch series data:", error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      loadSeriesData();
    }
  }, [id, loadSeriesData]);

  // Ensure this screen is always portrait when not playing video
  useEffect(() => {
    const ensurePortrait = async () => {
      try {
        await ScreenOrientation.lockAsync(
          ScreenOrientation.OrientationLock.PORTRAIT_UP
        );
      } catch (error) {
        console.warn("Failed to lock to portrait:", error);
      }
    };

    if (!isPlaying && !isPlayingTrailer) {
      ensurePortrait();
    }
  }, [isPlaying, isPlayingTrailer]);

  const handlePlayPress = useCallback(async () => {
    try {
      // Fetch seasons for this series
      const seasons = await fetchSeasons(id);
      if (seasons.length === 0) {
        console.warn("No seasons found for this series");
        // Fallback to series ID if no seasons
        playEpisode(id);
        return;
      }

      // Get the first season
      const firstSeason = seasons[0];

      // Fetch episodes for the first season
      const episodes = await fetchEpisodes(id, firstSeason.Id);
      if (episodes.length === 0) {
        console.warn("No episodes found for the first season");
        // Fallback to series ID if no episodes
        playEpisode(id);
        return;
      }

      // Play the first episode (check if downloaded first)
      const firstEpisode = episodes[0];
      playEpisode(firstEpisode.Id);
    } catch (error) {
      console.error("Failed to fetch first episode:", error);
      // Fallback to series ID on error
      playEpisode(id);
    }
  }, [id, playEpisode]);

  const handleTrailerPress = useCallback(() => {
    setIsPlayingTrailer(true);
  }, []);

  const handleEpisodePlay = useCallback((episodeId) => {
    playEpisode(episodeId);
  }, [playEpisode]);

  const handleClosePlayer = useCallback(() => {
    setIsPlaying(false);
    setCurrentEpisodeId(null);
    setClosePlayer(false); // Reset closePlayer state
    // Ensure we return to portrait after closing player
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.PORTRAIT_UP
    ).catch(console.warn);
  }, []);

  const handleCloseTrailer = useCallback(() => {
    setIsPlayingTrailer(false);
    // Ensure we return to portrait after closing trailer
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.PORTRAIT_UP
    ).catch(console.warn);
  }, []);

  // Handle closePlayer state change
  useEffect(() => {
    if (closePlayer) {
      handleClosePlayer();
    }
  }, [closePlayer, handleClosePlayer]);

  // Render loading state
  const renderLoadingState = useCallback(() => (
    <View style={styles.loadingContainer} accessibilityRole="progressbar" accessibilityLabel="Loading series details">
      <ActivityIndicator size="large" color={Colors.blue_accent} />
      <Text style={styles.loadingText}>Loading...</Text>
    </View>
  ), []);

  // Render hero section with optimized layout
  const renderHeroSection = useCallback(() => {
    const posterWidth = Math.min(
      Math.max(responsiveSpacing.posterWidth, responsiveSpacing.minPosterWidth),
      responsiveSpacing.maxPosterWidth
    );

    return (
      <View style={[styles.heroSection, { height: responsiveSpacing.heroHeight }]}>
        <View style={styles.backgroundContainer}>
          <ImageBackground
            source={{
              uri: seriesData?.BackdropImageTags?.[0]
                ? `${JELLYFIN_URL}/Items/${seriesData.Id}/Images/Backdrop/0?tag=${seriesData.BackdropImageTags[0]}`
                : "https://i.pinimg.com/736x/43/4c/4a/434c4a4819c0c21d3c3895530e90d19a.jpg",
            }}
            style={styles.backgroundImage}
            resizeMode="cover"
          />
          <View style={styles.backgroundOverlay} />
        </View>
        <View style={styles.heroContent}>
          <Image
            source={{
              uri: seriesData?.ImageTags?.Primary
                ? `${JELLYFIN_URL}/Items/${seriesData.Id}/Images/Primary?tag=${seriesData.ImageTags.Primary}`
                : "https://i.pinimg.com/736x/c3/f1/06/c3f1068e18413f10bae29d50ee10b8af.jpg",
            }}
            style={[styles.posterImage, { width: posterWidth }]}
          />
          <View style={styles.metaContainer}>
            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <Image
                  source={Icons.calendar}
                  style={styles.metaIcon}
                  tintColor={Colors.white}
                />
                <Text style={styles.metaText}>
                  {seriesData?.ProductionYear || "N/A"}
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Image
                  source={Icons.clock}
                  style={styles.metaIcon}
                  tintColor={Colors.white}  
                />
                <Text style={styles.metaText}>
                  {seriesData?.RunTimeTicks
                    ? Math.round(seriesData.RunTimeTicks / 600000000) + " Min"
                    : "N/A"}
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Image
                  source={Icons.star}
                  style={styles.starIcon}
                  tintColor={Colors.orange}
                />
                <Text style={styles.ratingText}>
                  {seriesData?.CommunityRating
                    ? seriesData.CommunityRating.toFixed(1)
                    : "N/A"}
                </Text>
              </View>
            </View>
            <View style={[styles.actionButtonsContainer]}>
              <TouchableOpacity
                style={[styles.playButton, { marginRight: responsiveSpacing.buttonSpacing }]}
                onPress={handlePlayPress}
                accessibilityRole="button"
                accessibilityLabel="Play series"
              >
                <Image
                  source={Icons.film}
                  style={styles.playButtonIcon}
                  tintColor={Colors.white}
                />
                <Text style={styles.playButtonText}>Play</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.trailerButton, { marginRight: responsiveSpacing.buttonSpacing }]}
                onPress={handleTrailerPress}
                accessibilityRole="button"
                accessibilityLabel="Play trailer"
              >
                <Image
                  source={Icons.film}
                  style={styles.trailerButtonIcon}
                  tintColor={Colors.white}
                />
                <Text style={styles.trailerButtonText}>Trailer</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.shareButton}
                accessibilityRole="button"
                accessibilityLabel="Share series"
              >
                <Image
                  source={Icons.share41}
                  style={styles.shareButtonIcon}
                  tintColor={Colors.blue_accent}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  }, [seriesData, responsiveSpacing, handlePlayPress, handleTrailerPress]);

  // Render story section
  const renderStorySection = useCallback(() => (
    <View style={[styles.storySection, { paddingHorizontal: responsiveSpacing.horizontalPadding }]}>
      <Text style={styles.seriesTitle} accessibilityRole="header">
        {seriesData?.Name}
      </Text>
      <Text style={styles.overviewText} numberOfLines={4}>
        {seriesData?.Overview || "No overview available for this series."}
        {seriesData?.Overview && (
          <Text style={styles.moreText}> More</Text>
        )}
      </Text>
    </View>
  ), [seriesData, responsiveSpacing]);

  // Render episode section
  const renderEpisodeSection = useCallback(() => (
    <View style={[styles.episodeSection, { paddingHorizontal: responsiveSpacing.horizontalPadding }]}>
      <EpisodeList seriesId={id} onPlay={handleEpisodePlay} />
    </View>
  ), [id, handleEpisodePlay, responsiveSpacing]);

  if (isPlaying && !closePlayer) {
    return (
      <View style={styles.playerContainer}>
        <Player
          setClosePlayer={setClosePlayer}
          id={currentEpisodeId || id}
          onClose={handleClosePlayer}
        />
      </View>
    );
  }

  if (isPlayingTrailer) {
    return (
      <View style={styles.playerContainer}>
        <TrailerPlayer
          seriesId={id}
          seriesName={seriesData?.Name}
          onClose={handleCloseTrailer}
        />
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      windowSize={10}
      initialNumToRender={5}
      contentContainerStyle={styles.scrollContent}
    >
      {loading ? renderLoadingState() : (
        <>
          {renderHeroSection()}
          {renderStorySection()}
          {renderEpisodeSection()}
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.black,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.xxxl,
  },
  playerContainer: {
    flex: 1,
    backgroundColor: Colors.black,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xxxl * 2,
    minHeight: screenHeight * 0.8,
  },
  loadingText: {
    color: Colors.grey,
    fontSize: FontSizes.h5,
    marginTop: Spacing.lg,
  },
  heroSection: {
    position: 'relative',
    width: '100%',
    height: "50%",
  },
  backgroundContainer: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  backgroundOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.black,
    opacity: 0.65,
  },
  heroContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: Spacing.xxxl,
    paddingBottom: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
  },
  posterImage: {
    height: 'auto',
    borderRadius: BorderRadius.xl,
    aspectRatio: 2 / 3,
    shadowColor: Colors.black,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.44,
    shadowRadius: 10.32,
    elevation: 16,
  },
  metaContainer: {
    alignItems: 'center',
    marginTop: Spacing.xl,
    width: '100%',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginBottom: Spacing.lg,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.sm,
    marginVertical: Spacing.xs,
  },
  metaIcon: {
    width: Spacing.lg,
    height: Spacing.lg,
    marginRight: Spacing.xs,
  },
  metaText: {
    color: Colors.grey,
    fontSize: FontSizes.h6,
  },
  starIcon: {
    width: Spacing.lg,
    height: Spacing.lg,
    marginRight: Spacing.xs,
  },
  ratingText: {
    color: Colors.orange,
    fontSize: FontSizes.h6,
    fontWeight: '600',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.blue_accent,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    flex: 1,
    justifyContent: 'center',
    minHeight: 48,
    shadowColor: Colors.blue_accent,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  playButtonIcon: {
    width: Spacing.lg,
    height: Spacing.lg,
    marginRight: Spacing.sm,
  },
  playButtonText: {
    color: Colors.white,
    fontSize: FontSizes.h5,
    fontWeight: 'bold',
  },
  trailerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    flex: 1,
    justifyContent: 'center',
    minHeight: 48,
  },
  trailerButtonIcon: {
    width: Spacing.lg,
    height: Spacing.lg,
    marginRight: Spacing.xs,
  },
  trailerButtonText: {
    color: Colors.white,
    fontSize: FontSizes.h6,
    fontWeight: '500',
  },
  shareButton: {
    backgroundColor: Colors.soft,
    padding: Spacing.md,
    borderRadius: BorderRadius.full,
    minWidth: 48,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareButtonIcon: {
    width: Spacing.lg,
    height: Spacing.lg,
  },
  storySection: {
    marginTop: Spacing.xxl,
    marginBottom: Spacing.xl,
  },
  seriesTitle: {
    color: Colors.white,
    fontSize: FontSizes.h2,
    fontWeight: 'bold',
    marginBottom: Spacing.md,
    textAlign: 'center',
    lineHeight: FontSizes.h2 * 1.2,
  },
  overviewText: {
    color: Colors.grey,
    fontSize: FontSizes.h6,
    lineHeight: FontSizes.h6 * 1.5,
    textAlign: 'center',
  },
  moreText: {
    color: Colors.blue_accent,
    fontWeight: '600',
  },
  episodeSection: {
    flex: 1,
    marginTop: Spacing.lg,
  },
});

export default SeriesDetail;
