// DownloadCard.jsx

import { Icons } from '@/constants/icons';
import { BorderRadius, Colors, FontSizes, Spacing } from '@/constants/theme';
import { useDownloads } from '@/contexts/DownloadContext';
import { router } from 'expo-router';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const DownloadCard = ({ item }) => {
    const { pauseDownload, resumeDownload, cancelDownload, removeDownload, DOWNLOAD_STATES } = useDownloads();
    
    const isDownloading = item.status === DOWNLOAD_STATES.DOWNLOADING;
    const isPaused = item.status === DOWNLOAD_STATES.PAUSED;
    const isCompleted = item.status === DOWNLOAD_STATES.COMPLETED;
    const isFailed = item.status === DOWNLOAD_STATES.FAILED;
    
    const handlePauseResume = () => {
        if (isDownloading) {
            pauseDownload(item.id);
        } else if (isPaused) {
            resumeDownload(item.id);
        }
    };
    
    const handleCancel = () => {
        const action = (isDownloading || isPaused) ? 'cancel' : 'delete';
        const message = action === 'cancel' 
            ? 'Are you sure you want to cancel this download?' 
            : 'Are you sure you want to delete this download from your list?';
            
        Alert.alert(
            `${action.charAt(0).toUpperCase() + action.slice(1)} Download`,
            message,
            [
                {
                    text: 'No',
                    style: 'cancel'
                },
                {
                    text: 'Yes',
                    style: 'destructive',
                    onPress: async () => {
                        if (isDownloading || isPaused) {
                            cancelDownload(item.id);
                        } else {
                            await removeDownload(item.id);
                        }
                    }
                }
            ]
        );
    };
    
    const handlePlayDownload = () => {
        if (isCompleted && item.filePath) {
            // Use offline video player for downloaded content
            const encodedFilePath = encodeURIComponent(item.filePath);
            const encodedTitle = encodeURIComponent(item.title || 'Offline Video');
            const encodedImage = item.image ? encodeURIComponent(item.image) : '';
            
            router.push(`/media/player/offline/${encodedFilePath}?title=${encodedTitle}&image=${encodedImage}`);
        }
    };
    
    const getStatusText = () => {
        switch (item.status) {
            case DOWNLOAD_STATES.PENDING:
                return 'Pending...';
            case DOWNLOAD_STATES.DOWNLOADING:
                return 'Downloading...';
            case DOWNLOAD_STATES.PAUSED:
                return 'Paused';
            case DOWNLOAD_STATES.COMPLETED:
                return 'Completed';
            case DOWNLOAD_STATES.FAILED:
                return 'Failed';
            case DOWNLOAD_STATES.CANCELLED:
                return 'Cancelled';
            default:
                return 'Unknown';
        }
    };
    
    const getStatusColor = () => {
        switch (item.status) {
            case DOWNLOAD_STATES.DOWNLOADING:
                return styles.statusBlue;
            case DOWNLOAD_STATES.COMPLETED:
                return styles.statusBlue;
            case DOWNLOAD_STATES.FAILED:
                return styles.statusRed;
            case DOWNLOAD_STATES.PAUSED:
                return styles.statusYellow;
            default:
                return styles.statusGrey;
        }
    };

    const CardContent = () => (
        <>
            <View>
                <Image 
                    source={{ uri: item.image || 'https://via.placeholder.com/300x450' }} 
                    style={styles.thumbnailImage}
                />
            </View>
            <View style={styles.contentContainer}>
                <View style={styles.headerRow}>
                    <View style={styles.titleContainer}>
                        <Text style={styles.titleText}>{item.title}</Text>
                        {isCompleted && (
                            <Text style={styles.playHintText}>Tap to play</Text>
                        )}
                    </View>
                    <View style={styles.actionButtons}>
                        {(isDownloading || isPaused) && (
                            <TouchableOpacity onPress={handlePauseResume}>
                                <Image 
                                    source={isDownloading ? Icons.pause : Icons.PlayButton} 
                                    style={styles.actionIcon}
                                    tintColor={Colors.white}
                                />
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity onPress={handleCancel}>
                            <Image 
                                source={Icons.remove} 
                                style={styles.actionIcon}
                                tintColor={Colors.red}
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Progress bar - show for downloading, paused, and completed */}
                {(isDownloading || isPaused || isCompleted) && (
                    <View style={styles.progressBarContainer}>
                        <View
                            style={[styles.progressBar, { width: `${(item.progress || 0) * 100}%` }]}
                        />
                    </View>
                )}
                
                <View style={styles.footerRow}>
                    <Text style={styles.detailsText}>
                        {item.type || 'Video'} | {item.size || '0 MB'}
                        {(isDownloading || isPaused || isCompleted) && ` | ${Math.round((item.progress || 0) * 100)}%`}
                    </Text>
                    <Text style={[styles.statusText, getStatusColor()]}>
                        {getStatusText()}
                    </Text>
                </View>
            </View>
        </>
    );

    return (
        <View style={styles.cardContainer}>
            {isCompleted ? (
                <TouchableOpacity 
                    onPress={handlePlayDownload}
                    style={styles.cardContent}
                    activeOpacity={0.7}
                >
                    <CardContent />
                </TouchableOpacity>
            ) : (
                <View style={styles.cardContent}>
                    <CardContent />
                </View>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    cardContainer: {
        backgroundColor: Colors.soft,
        borderRadius: BorderRadius.xl,
        marginBottom: Spacing.lg, // mb-4
    },
    cardContent: {
        flexDirection: 'row',
        gap: Spacing.md, // gap-3
        alignItems: 'center',
        padding: Spacing.md, // p-3
    },
    thumbnailImage: {
        width: 'auto',
        height: 80, // h-[80px]
        borderRadius: BorderRadius.xl,
        aspectRatio: 2 / 2,
    },
    contentContainer: {
        flex: 1,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: Spacing.md, // mb-3
    },
    titleContainer: {
        flex: 1,
    },
    titleText: {
        color: Colors.white,
        fontSize: FontSizes.h3, // text-lg equivalent
        fontWeight: '600', // font-semibold
    },
    playHintText: {
        color: Colors.blue_accent,
        fontSize: FontSizes.h7, // text-xs
        marginTop: Spacing.xs, // mt-1
    },
    actionButtons: {
        flexDirection: 'row',
        gap: Spacing.sm, // gap-2
    },
    actionIcon: {
        width: Spacing.xxl, // w-6 h-6
        height: Spacing.xxl,
    },
    progressBarContainer: {
        height: 4, // h-1
        backgroundColor: Colors.dark_gray, // Assuming gray-700 maps to dark_gray
        borderRadius: BorderRadius.full,
        marginBottom: Spacing.sm, // mb-2
    },
    progressBar: {
        height: 4, // h-1
        backgroundColor: Colors.blue_accent,
        borderRadius: BorderRadius.full,
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    detailsText: {
        color: Colors.grey,
        fontSize: FontSizes.h7, // text-xs
    },
    statusText: {
        fontSize: FontSizes.h7, // text-xs
    },
    statusBlue: {
        color: Colors.blue_accent,
    },
    statusRed: {
        color: Colors.red, // Assuming red-500 maps to Colors.red
    },
    statusYellow: {
        color: Colors.orange, // Using orange as closest to yellow-500
    },
    statusGrey: {
        color: Colors.grey,
    },
});

export default DownloadCard;
