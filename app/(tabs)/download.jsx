// download.jsx

import { Icons } from "@/constants/icons";
import { BorderRadius, Colors, FontSizes, Spacing } from "@/constants/theme";
import { useDownloads } from "@/contexts/DownloadContext";
import { router } from "expo-router";
import {
  FlatList,
  Image,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import HeaderScreen from "../../components/layout/HeaderScreen";
import DownloadCard from "../../components/ui/cards/DownloadCard";
import { usePullToRefresh } from "../../utils/hooks/usePullToRefresh";

const DownloadScreen = () => {
  const { downloads, clearCompleted, DOWNLOAD_STATES, loadDownloadsFromStorage } = useDownloads();
  const { refreshing, handleRefresh } = usePullToRefresh(loadDownloadsFromStorage);

  const isEmpty = downloads.length === 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F0F23" />
      {/* Header */}
      <HeaderScreen title="Downloads" />
      {isEmpty ? (
        // Empty State
        <View style={styles.emptyStateContainer}>
          <Image 
            source={Icons.noResults1} 
            style={styles.emptyStateIcon} 
          />
          <Text style={styles.emptyStateTitle}>
            No Downloads Yet!
          </Text>
          <Text style={styles.emptyStateSubtitle}>
            Start downloading your favorite movies and shows
          </Text>
          <Text style={styles.emptyStateSubtitle}>
            to watch them offline anytime
          </Text>
          <TouchableOpacity
            style={styles.browseButton}
            onPress={() => router.push("/(tabs)")}
          >
            <Text style={styles.browseButtonText}>Browse Content</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.downloadListContainer}>
          {/* Download List */}
          <FlatList
            style={styles.downloadList}
            data={downloads}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <DownloadCard item={item} />}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={Colors.blue_accent}
                colors={[Colors.blue_accent]}
              />
            }
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark,
    paddingHorizontal: Spacing.lg, // px-4
  },
  emptyStateContainer: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    marginTop: -90, // mt-[-90px]
    justifyContent: 'center',
  },
  emptyStateIcon: {
    width: 160, // w-40 h-40
    height: 160,
    marginBottom: Spacing.xxl, // mb-6
  },
  emptyStateTitle: {
    color: Colors.white,
    fontSize: FontSizes.h2, // text-xl equivalent
    fontWeight: 'bold',
    marginBottom: Spacing.sm, // mb-2
  },
  emptyStateSubtitle: {
    color: Colors.grey,
    textAlign: 'center',
  },
  browseButton: {
    marginTop: Spacing.xxxl, // mt-8
    backgroundColor: Colors.blue_accent,
    paddingVertical: Spacing.md, // py-3
    paddingHorizontal: Spacing.xxl, // px-6
    borderRadius: BorderRadius.full,
  },
  browseButtonText: {
    color: Colors.white,
    fontWeight: 'bold',
  },
  downloadListContainer: {
    flex: 1,
  },
  downloadList: {
    marginTop: Spacing.sm, // mt-2
  },
});

export default DownloadScreen;
