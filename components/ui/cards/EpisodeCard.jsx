// Components/EpisodeCard.jsx
import { Icons } from "@/constants/icons";
import { BorderRadius, Colors, FontSizes, Spacing } from "@/constants/theme";
import { useDownloads } from "@/contexts/DownloadContext";
import {
  API_KEY,
  fetchEpisodes,
  fetchSeasons,
  JELLYFIN_URL,
} from "@/utils/api/useJellyfin";
import { useEffect, useState } from "react";
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import SeasonSelectionModal from "../modals/SeasonSelectionModal";

const EpisodeCard = ({ episode, seriesId, onPlay }) => {
  const { startDownload, downloads, DOWNLOAD_STATES } = useDownloads();
  const [isDownloading, setIsDownloading] = useState(false);

  // Check if this episode is already being downloaded or completed
  const existingDownload = downloads.find((d) => d.itemId === episode.Id);
  const isAlreadyDownloading =
    existingDownload &&
    (existingDownload.status === DOWNLOAD_STATES.DOWNLOADING ||
      existingDownload.status === DOWNLOAD_STATES.PENDING);
  const isCompleted =
    existingDownload && existingDownload.status === DOWNLOAD_STATES.COMPLETED;
  const downloadProgress = existingDownload
    ? existingDownload.progress * 100
    : 0;

  const formatDuration = (ticks) => {
    if (!ticks) return "N/A";
    const minutes = Math.round(ticks / 600000000);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return hours > 0 ? `${hours}h${remainingMinutes}m` : `${minutes}m`;
  };

  const getEpisodeImage = () => {
    if (episode?.ImageTags?.Primary) {
      return `${JELLYFIN_URL}/Items/${episode.Id}/Images/Primary?tag=${episode.ImageTags.Primary}`;
    }
    return "https://i.pinimg.com/736x/b0/41/bc/b041bc4d2e2e3c425cae4eb5c3f27a10.jpg";
  };

  const handleDownload = async () => {
    // If already completed, show success message without popup
    if (isCompleted) {
      return;
    }

    // Only show popup if already downloading/pending
    if (isDownloading || isAlreadyDownloading) {
      return;
    }

    try {
      setIsDownloading(true);

      // Use the correct Jellyfin configuration from useJellyfin.js
      const JELLYFIN_CONFIG = {
        serverUrl: JELLYFIN_URL,
        apiKey: API_KEY,
      };

      // Start download using the DownloadContext
      await startDownload(episode, JELLYFIN_CONFIG);

      console.log("Download started for episode:", episode.Name);
    } catch (error) {
      console.error("Download failed:", error);
      // Only show error popup for actual failures
      Alert.alert(
        "Download Failed",
        "Failed to start download. Please try again."
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <View style={styles.episodeCard}>
      <View style={styles.episodeContent}>
        <View style={styles.thumbnailContainer}>
          <Image
            source={{ uri: getEpisodeImage() }}
            style={styles.thumbnailImage}
            resizeMode="cover"
          />
          <TouchableOpacity
            style={styles.playOverlay}
            onPress={() => onPlay && onPlay(episode.Id)}
          >
            <Image
              source={Icons.PlayButton}
              style={styles.playIcon}
              tintColor={Colors.white}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.episodeInfo}>
          <View style={styles.episodeDetails}>
            {/* Premium badge */}
            <Text style={styles.originalBadge}>
              Orignal
            </Text>
            <Text style={styles.durationBadge}>
              {formatDuration(episode?.RunTimeTicks)}
            </Text>
            <Text style={styles.episodeTitle}>
              {episode?.Name || `Episode ${episode?.IndexNumber || "N/A"}`}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.downloadButton}
            onPress={handleDownload}
            disabled={isDownloading || isAlreadyDownloading}
          >
            {isCompleted ? (
              <Image
                source={Icons.tick}
                style={styles.downloadIcon}
                tintColor="#00FF00"
              />
            ) : (
              <Image
                source={Icons.download}
                style={styles.downloadIcon}
                tintColor={
                  isDownloading || isAlreadyDownloading ? "#666" : Colors.orange
                }
              />
            )}
            {(isDownloading || isAlreadyDownloading) && !isCompleted && (
              <View style={styles.progressOverlay}>
                <Text style={styles.progressText}>
                  {Math.round(downloadProgress)}%
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.episodeDescription} numberOfLines={2}>
        {episode?.Overview || "No description available for this episode."}
      </Text>
    </View>
  );
};

const EpisodeList = ({ seriesId, onPlay }) => {
  const [isModalVisible, setModalVisible] = useState(false);
  const [seasons, setSeasons] = useState([]);
  const [episodes, setEpisodes] = useState([]);
  const [selectedSeason, setSelectedSeason] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch seasons when component mounts
  useEffect(() => {
    const loadSeasons = async () => {
      if (!seriesId) return;

      try {
        setLoading(true);
        const seasonsData = await fetchSeasons(seriesId);
        setSeasons(seasonsData);

        // Set first season as default
        if (seasonsData.length > 0) {
          setSelectedSeason(seasonsData[0]);
        }
      } catch (error) {
        console.error("Failed to fetch seasons:", error);
      } finally {
        setLoading(false);
      }
    };

    loadSeasons();
  }, [seriesId]);

  // Fetch episodes when selected season changes
  useEffect(() => {
    const loadEpisodes = async () => {
      if (!seriesId || !selectedSeason) return;

      try {
        const episodesData = await fetchEpisodes(seriesId, selectedSeason.Id);
        setEpisodes(episodesData);
      } catch (error) {
        console.error("Failed to fetch episodes:", error);
      }
    };

    loadEpisodes();
  }, [seriesId, selectedSeason]);

  const handleSeasonSelect = (season) => {
    setSelectedSeason(season);
    setModalVisible(false);
  };

  return (
    <View style={styles.episodeListContainer}>
      <TouchableOpacity
        style={styles.seasonSelector}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.seasonTitle}>
          {selectedSeason?.Name || "Loading..."}
        </Text>
        <Image
          source={Icons.arrowIosDownward}
          style={styles.dropdownIcon}
          tintColor={Colors.white}
        />
      </TouchableOpacity>

      {episodes.map((episode) => (
        <EpisodeCard
          key={episode.Id}
          episode={episode}
          seriesId={seriesId}
          onPlay={onPlay}
        />
      ))}

      {episodes.length === 0 && !loading && (
        <Text style={styles.noEpisodesText}>
          No episodes available for this season.
        </Text>
      )}

      {isModalVisible && (
        <SeasonSelectionModal
          visible={isModalVisible}
          onClose={() => setModalVisible(false)}
          onSelectSeason={handleSeasonSelect}
          currentSeason={selectedSeason}
          seasons={seasons}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  episodeCard: {
    backgroundColor: Colors.soft,
    borderRadius: BorderRadius.xl,
    padding: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  episodeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  thumbnailContainer: {
    position: 'relative',
    width: 144, // w-36 equivalent
    height: 96, // h-24 equivalent
    borderRadius: 14,
    overflow: 'hidden',
    marginRight: Spacing.lg,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  playIcon: {
    width: 40, // w-10 h-10
    height: 40,
  },
  episodeInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  episodeDetails: {
    flex: 1,
  },
  originalBadge: {
    color: Colors.black,
    fontSize: FontSizes.h7,
    marginBottom: 6,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.blue_accent,
    borderRadius: BorderRadius.lg,
    width: 50,
    textAlign: 'center',
  },
  durationBadge: {
    color: Colors.grey,
    fontSize: FontSizes.h7,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    maxWidth: 40,
    paddingVertical: Spacing.xs,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  episodeTitle: {
    color: Colors.white,
    fontSize: FontSizes.h4,
    fontWeight: 'bold',
  },
  downloadButton: {
    padding: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.black,
  },
  downloadIcon: {
    width: Spacing.xxl,
    height: Spacing.xxl,
  },
  progressOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressText: {
    color: Colors.white,
    fontSize: FontSizes.h7, // text-xs
  },
  episodeDescription: {
    color: Colors.grey,
    fontSize: FontSizes.h6,
    lineHeight: 16, // leading-4
  },
  episodeListContainer: {
    // No specific styles needed
  },
  seasonSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xxl, // mb-6
  },
  seasonTitle: {
    color: Colors.white,
    fontSize: FontSizes.h4,
    fontWeight: '600', // font-semibold
    marginRight: Spacing.sm,
  },
  dropdownIcon: {
    width: Spacing.lg,
    height: Spacing.lg,
  },
  noEpisodesText: {
    color: Colors.grey,
    textAlign: 'center',
    paddingVertical: Spacing.lg,
  },
});

export default EpisodeList;
