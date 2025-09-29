// app/series/[id].jsx

import { BorderRadius, Colors, FontSizes, Spacing } from "@/constants/theme";
import { useDownloads } from "@/contexts/DownloadContext";
import { router, useLocalSearchParams } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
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

const SeriesDetail = () => {
  const { id } = useLocalSearchParams(); // series id
  const { downloads } = useDownloads();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPlayingTrailer, setIsPlayingTrailer] = useState(false);
  const [seriesData, setSeriesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentEpisodeId, setCurrentEpisodeId] = useState(null);
  const [closePlayer, setClosePlayer] = useState(false);

  // Helper function to check if an episode is downloaded
  const isEpisodeDownloaded = (episodeId) => {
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
  };

  // Fetch series data
  useEffect(() => {
    const loadSeriesData = async () => {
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
    setClosePlayer(false); // Reset closePlayer state
    // Ensure we return to portrait after closing player
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.PORTRAIT_UP
    ).catch(console.warn);
  };

  const handleCloseTrailer = () => {
    setIsPlayingTrailer(false);
    // Ensure we return to portrait after closing trailer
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

  return (
    <ScrollView style={styles.container}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.blue_accent} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      ) : (
        <>
          {/* Background Image and Overlay */}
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
              <View style={styles.backgroundOverlay} />
            </View>
            <View style={styles.heroContent}>
              <Image
                source={{
                  uri: seriesData?.ImageTags?.Primary
                    ? `${JELLYFIN_URL}/Items/${seriesData.Id}/Images/Primary?tag=${seriesData.ImageTags.Primary}`
                    : "https://i.pinimg.com/736x/c3/f1/06/c3f1068e18413f10bae29d50ee10b8af.jpg",
                }}
                style={styles.posterImage}
              />
              <View style={styles.metaContainer}>
                <View>
                  <View style={styles.metaRow}>
                    <Image
                      source={Icons.calendar}
                      style={styles.metaIcon}
                      tintColor={Colors.white}
                    />
                    <Text style={styles.metaText}>
                      {seriesData?.ProductionYear || "N/A"}
                    </Text>
                    <Image
                      source={Icons.clock}
                      style={styles.metaIcon}
                      tintColor={Colors.white}
                    />
                    <Text style={styles.metaText}>
                      {seriesData?.RunTimeTicks
                        ? Math.round(seriesData.RunTimeTicks / 600000000) +
                          " Minutes"
                        : "N/A"}
                    </Text>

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

                <View style={styles.actionButtonsContainer}>
                  <TouchableOpacity
                    style={styles.playButton}
                    onPress={handlePlayPress}
                  >
                    <Image
                      source={Icons.film}
                      style={styles.playButtonIcon}
                      tintColor={Colors.white}
                    />
                    <Text style={styles.playButtonText}>Play</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.trailerButton}
                    onPress={handleTrailerPress}
                  >
                    <Image
                      source={Icons.film}
                      style={styles.trailerButtonIcon}
                      tintColor={Colors.white}
                    />
                    <Text style={styles.trailerButtonText}>
                      Trailer
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.shareButton}>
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
          {/* Story Line */}
          <View style={styles.storySection}>
            <Text style={styles.seriesTitle}>
              {seriesData?.Name}
            </Text>
            <Text style={styles.overviewText} numberOfLines={4}>
              {seriesData?.Overview || "No overview available for this series."}
              {seriesData?.Overview && (
                <Text style={styles.moreText}> More</Text>
              )}
            </Text>
          </View>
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
    minHeight: '100%',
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
    paddingVertical: 80, // py-20 equivalent
  },
  loadingText: {
    color: Colors.grey,
    marginTop: Spacing.lg,
  },
  heroSection: {
    position: 'relative',
    width: '100%',
    height: '50%', // h-[74vh] equivalent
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
    top: 0,
    left: 0,
    right: 0,
  },
  backgroundOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.black,
    opacity: 0.7,
  },
  heroContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    top: 0,
    marginTop: Spacing.xxxl + Spacing.lg, // mt-12
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterImage: {
    width: 220,
    height: 'auto',
    borderRadius: BorderRadius.xl,
    aspectRatio: 2 / 3,
  },
  metaContainer: {
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    marginTop: Spacing.lg,
  },
  metaIcon: {
    width: Spacing.lg,
    height: Spacing.lg,
    marginRight: 5,
  },
  metaText: {
    color: Colors.grey,
    fontSize: FontSizes.h5,
    marginRight: Spacing.lg,
  },
  starIcon: {
    width: Spacing.lg,
    height: Spacing.lg,
    marginRight: Spacing.xs,
  },
  ratingText: {
    color: Colors.orange,
    fontSize: FontSizes.h5,
    marginRight: Spacing.lg,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.blue_accent,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    flex: 1,
    marginRight: Spacing.sm,
    justifyContent: 'center',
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
    backgroundColor: 'rgba(146, 146, 157, 0.2)', // bg-grey/20
    borderWidth: 1,
    borderColor: 'rgba(146, 146, 157, 0.3)', // border-grey/30
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    flex: 1,
    marginRight: Spacing.sm,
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
    fontWeight: '500', // font-medium
  },
  shareButton: {
    backgroundColor: Colors.soft,
    padding: Spacing.lg,
    borderRadius: BorderRadius.full,
    marginLeft: Spacing.sm,
  },
  shareButtonIcon: {
    width: Spacing.xl,
    height: Spacing.xl,
  },
  storySection: {
    marginTop: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
  },
  seriesTitle: {
    color: Colors.white,
    fontSize: FontSizes.h3,
    fontWeight: 'bold',
    marginBottom: Spacing.sm,
  },
  overviewText: {
    color: Colors.grey,
    fontSize: FontSizes.h5,
    lineHeight: 24, // leading-6 equivalent
  },
  moreText: {
    color: Colors.blue_accent, // Assuming primary maps to blue_accent
  },
  episodeSection: {
    // marginBottom: 400, // mb-16 equivalent
    marginTop: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
    // minHeight: '100%',
    display: 'flex',
    flex: 1,
  },
});

export default SeriesDetail;
