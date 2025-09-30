// app/series/[id].jsx

import { BorderRadius, Colors, FontSizes, Spacing } from "@/constants/theme";
import { useDownloads } from "@/contexts/DownloadContext";
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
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
  const [showFullOverview, setShowFullOverview] = useState(false);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [lastWatchedProgress, setLastWatchedProgress] = useState(0);

  // Helper function to check if an episode is downloaded
  const isEpisodeDownloaded = (episodeId) => {
    console.log("Checking if episode is downloaded:", episodeId);
    console.log("Available downloads:", downloads);

    const download = downloads.find(
      (d) => d.jellyfinId === episodeId || d.itemId === episodeId
    );
    console.log("Found download for episode:", download);

    const isDownloaded =
      download && download.status === "completed" && download.filePath;
    console.log("Is episode downloaded?", isDownloaded);

    return isDownloaded;
  };

  // Helper function to play episode (either offline or online)
  const playEpisode = (episodeId) => {
    console.log("Playing episode:", episodeId);

    if (isEpisodeDownloaded(episodeId)) {
      const download = downloads.find(
        (d) => d.jellyfinId === episodeId || d.itemId === episodeId
      );
      console.log(
        "PLAYING OFFLINE - Downloaded video found:",
        download.filePath
      );

      router.push(
        `/media/player/offline/${encodeURIComponent(download.filePath)}`
      );
    } else {
      console.log("PLAYING ONLINE - No download found, streaming from server");
      setCurrentEpisodeId(episodeId);
      setIsPlaying(true);
    }
  };

  // Toggle watchlist function
  const toggleWatchlist = () => {
    setIsInWatchlist(!isInWatchlist);
    // Here you would typically call an API to add/remove from watchlist
    Alert.alert(
      "Watchlist",
      isInWatchlist ? "Removed from watchlist" : "Added to watchlist"
    );
  };

  // Share function
  const handleShare = () => {
    Alert.alert("Share", "Sharing functionality would be implemented here");
  };

  // Download series function
  const handleDownload = () => {
    Alert.alert("Download", "Download functionality would be implemented here");
  };

  // Fetch series data
  useEffect(() => {
    const loadSeriesData = async () => {
      try {
        setLoading(true);
        const allSeries = await fetchAllSeries();
        const series = allSeries.find((s) => s.Id === id);
        setSeriesData(series);

        // Simulate checking watchlist status and progress
        // In real app, this would come from user preferences/API
        setIsInWatchlist(Math.random() > 0.5);
        setLastWatchedProgress(Math.random() * 100);
      } catch (error) {
        console.error("Failed to fetch series data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadSeriesData();
    }
  }, [id]);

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

  const handlePlayPress = async () => {
    try {
      const seasons = await fetchSeasons(id);
      if (seasons.length === 0) {
        console.warn("No seasons found for this series");
        playEpisode(id);
        return;
      }

      const firstSeason = seasons[0];
      const episodes = await fetchEpisodes(id, firstSeason.Id);
      if (episodes.length === 0) {
        console.warn("No episodes found for the first season");
        playEpisode(id);
        return;
      }

      const firstEpisode = episodes[0];
      playEpisode(firstEpisode.Id);
    } catch (error) {
      console.error("Failed to fetch first episode:", error);
      playEpisode(id);
    }
  };

  const handleTrailerPress = () => {
    setIsPlayingTrailer(true);
  };

  const handleEpisodePlay = (episodeId) => {
    playEpisode(episodeId);
  };

  const handleClosePlayer = () => {
    setIsPlaying(false);
    setCurrentEpisodeId(null);
    setClosePlayer(false);
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.PORTRAIT_UP
    ).catch(console.warn);
  };

  const handleCloseTrailer = () => {
    setIsPlayingTrailer(false);
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.PORTRAIT_UP
    ).catch(console.warn);
  };

  // Handle closePlayer state change
  useEffect(() => {
    if (closePlayer) {
      handleClosePlayer();
    }
  }, [closePlayer]);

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

  const formatRuntime = (ticks) => {
    if (!ticks) return "N/A";
    const minutes = Math.round(ticks / 600000000);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return hours > 0 ? `${hours}h ${remainingMinutes}m` : `${minutes}m`;
  };

  const renderGenres = () => {
    if (!seriesData?.Genres || seriesData.Genres.length === 0) return null;
    return (
      <View style={styles.genreContainer}>
        {seriesData.Genres.slice(0, 3).map((genre, index) => (
          <View key={index} style={styles.genreChip}>
            <Text style={styles.genreText}>{genre}</Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.blue_accent} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      ) : (
        <>
          {/* Enhanced Hero Section with Better Gradient */}
          <View style={styles.heroSection}>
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
              <LinearGradient
                colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.8)', Colors.black]}
                locations={[0, 0.7, 1]}
                style={styles.backgroundGradient}
              />
            </View>

            <View style={styles.heroContent}>
              {/* Enhanced Poster with Continue Watching Indicator */}
              <View style={styles.posterContainer}>
                <Image
                  source={{
                    uri: seriesData?.ImageTags?.Primary
                      ? `${JELLYFIN_URL}/Items/${seriesData.Id}/Images/Primary?tag=${seriesData.ImageTags.Primary}`
                      : "https://i.pinimg.com/736x/c3/f1/06/c3f1068e18413f10bae29d50ee10b8af.jpg",
                  }}
                  style={styles.posterImage}
                />
                {lastWatchedProgress > 0 && (
                  <View style={styles.progressContainer}>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${lastWatchedProgress}%` }
                        ]}
                      />
                    </View>
                    <Text style={styles.progressText}>
                      {Math.round(lastWatchedProgress)}% watched
                    </Text>
                  </View>
                )}
              </View>

              {/* Enhanced Metadata */}
              <View style={styles.metaContainer}>
                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <Image
                      source={Icons.calendar}
                      style={styles.metaIcon}
                      tintColor={Colors.grey}
                    />
                    <Text style={styles.metaText}>
                      {seriesData?.ProductionYear || "N/A"}
                    </Text>
                  </View>

                  <View style={styles.metaDivider} />

                  <View style={styles.metaItem}>
                    <Image
                      source={Icons.clock}
                      style={styles.metaIcon}
                      tintColor={Colors.grey}
                    />
                    <Text style={styles.metaText}>
                      {formatRuntime(seriesData?.RunTimeTicks)}
                    </Text>
                  </View>

                  <View style={styles.metaDivider} />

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

                {/* Enhanced Action Buttons */}
                <View style={styles.actionButtonsContainer}>
                  <TouchableOpacity
                    style={styles.playButton}
                    onPress={handlePlayPress}
                    activeOpacity={0.8}
                  >
                    <Image
                      source={Icons.film}
                      style={styles.playButtonIcon}
                      tintColor={Colors.white}
                    />
                    <Text style={styles.playButtonText}>
                      {lastWatchedProgress > 0 ? 'Continue' : 'Play'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.trailerButton}
                    onPress={handleTrailerPress}
                    activeOpacity={0.8}
                  >
                    <Image
                      source={Icons.film}
                      style={styles.trailerButtonIcon}
                      tintColor={Colors.white}
                    />
                    <Text style={styles.trailerButtonText}>Trailer</Text>
                  </TouchableOpacity>
                </View>

                {/* Secondary Action Buttons */}
                <View style={styles.secondaryActionsContainer}>
                  <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={toggleWatchlist}
                    activeOpacity={0.7}
                  >
                    <Image
                      source={isInWatchlist ? Icons.heart : Icons.heart}
                      style={[
                        styles.secondaryButtonIcon,
                        { tintColor: isInWatchlist ? Colors.red : Colors.white }
                      ]}
                    />
                    <Text style={styles.secondaryButtonText}>
                      {isInWatchlist ? 'In List' : 'My List'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={handleDownload}
                    activeOpacity={0.7}
                  >
                    <Image
                      source={Icons.download}
                      style={styles.secondaryButtonIcon}
                      tintColor={Colors.white}
                    />
                    <Text style={styles.secondaryButtonText}>Download</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={handleShare}
                    activeOpacity={0.7}
                  >
                    <Image
                      source={Icons.share41}
                      style={styles.secondaryButtonIcon}
                      tintColor={Colors.white}
                    />
                    <Text style={styles.secondaryButtonText}>Share</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          {/* Enhanced Story Section */}
          <View style={styles.storySection}>
            <Text style={styles.seriesTitle}>{seriesData?.Name}</Text>

            {/* Genres */}
            {renderGenres()}

            {/* Enhanced Overview */}
            <Text
              style={styles.overviewText}
              numberOfLines={showFullOverview ? undefined : 3}
            >
              {seriesData?.Overview || "No overview available for this series."}
            </Text>

            {seriesData?.Overview && seriesData.Overview.length > 150 && (
              <TouchableOpacity onPress={() => setShowFullOverview(!showFullOverview)}>
                <Text style={styles.moreText}>
                  {showFullOverview ? ' Show Less' : ' Read More'}
                </Text>
              </TouchableOpacity>
            )}

            {/* Additional Series Info */}
            <View style={styles.additionalInfoContainer}>
              {seriesData?.Studios && seriesData.Studios.length > 0 && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Studio: </Text>
                  <Text style={styles.infoValue}>{seriesData.Studios[0].Name}</Text>
                </View>
              )}

              {seriesData?.People && seriesData.People.length > 0 && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Creator: </Text>
                  <Text style={styles.infoValue}>
                    {seriesData.People.find(p => p.Type === 'Director')?.Name ||
                      seriesData.People[0]?.Name || 'N/A'}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Episodes Section */}
          <View style={styles.episodeSection}>
            <EpisodeList seriesId={id} onPlay={handleEpisodePlay} />
          </View>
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
  playerContainer: {
    flex: 1,
    backgroundColor: Colors.black,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  loadingText: {
    color: Colors.grey,
    marginTop: Spacing.lg,
    fontSize: FontSizes.h5,
  },
  heroSection: {
    position: 'relative',
    width: '100%',
    height: screenHeight * 0.75, // More responsive height
  },
  backgroundContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  heroContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    top: 0,
    marginTop: Spacing.xxxl + Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterContainer: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  posterImage: {
    width: 200,
    height: 300,
    borderRadius: BorderRadius.xl,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 10,
  },
  progressContainer: {
    marginTop: Spacing.sm,
    alignItems: 'center',
    width: 200,
  },
  progressBar: {
    width: '100%',
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.blue_accent,
  },
  progressText: {
    color: Colors.grey,
    fontSize: FontSizes.caption,
    marginTop: Spacing.xs,
  },
  metaContainer: {
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xl,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaDivider: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.grey,
    marginHorizontal: Spacing.md,
  },
  metaIcon: {
    width: Spacing.lg,
    height: Spacing.lg,
    marginRight: Spacing.xs,
  },
  metaText: {
    color: Colors.grey,
    fontSize: FontSizes.h5,
    fontWeight: '500',
  },
  starIcon: {
    width: Spacing.lg,
    height: Spacing.lg,
    marginRight: Spacing.xs,
  },
  ratingText: {
    color: Colors.orange,
    fontSize: FontSizes.h5,
    fontWeight: '600',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.blue_accent,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    flex: 1,
    justifyContent: 'center',
    shadowColor: Colors.blue_accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  playButtonIcon: {
    width: Spacing.xl,
    height: Spacing.xl,
    marginRight: Spacing.sm,
  },
  playButtonText: {
    color: Colors.white,
    fontSize: FontSizes.h4,
    fontWeight: 'bold',
  },
  trailerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    flex: 1,
    justifyContent: 'center',
  },
  trailerButtonIcon: {
    width: Spacing.lg,
    height: Spacing.lg,
    marginRight: Spacing.xs,
  },
  trailerButtonText: {
    color: Colors.white,
    fontSize: FontSizes.h5,
    fontWeight: '600',
  },
  secondaryActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: Spacing.xl,
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    minWidth: 60,
  },
  secondaryButtonIcon: {
    width: 24,
    height: 24,
    marginBottom: Spacing.xs,
  },
  secondaryButtonText: {
    color: Colors.white,
    fontSize: FontSizes.caption,
    fontWeight: '500',
  },
  storySection: {
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  seriesTitle: {
    color: Colors.white,
    fontSize: FontSizes.h2,
    fontWeight: 'bold',
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  genreContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  genreChip: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  genreText: {
    color: Colors.white,
    fontSize: FontSizes.caption,
    fontWeight: '500',
  },
  overviewText: {
    color: Colors.grey,
    fontSize: FontSizes.h5,
    lineHeight: 22,
    textAlign: 'center',
  },
  moreText: {
    color: Colors.blue_accent,
    fontSize: FontSizes.h5,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  additionalInfoContainer: {
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  infoLabel: {
    color: Colors.grey,
    fontSize: FontSizes.h5,
    fontWeight: '600',
  },
  infoValue: {
    color: Colors.white,
    fontSize: FontSizes.h5,
    fontWeight: '400',
  },
  episodeSection: {
    marginTop: Spacing.lg,
    marginBottom: 40,
    paddingHorizontal: Spacing.lg,
    flex: 1,
  },
});

export default SeriesDetail;
