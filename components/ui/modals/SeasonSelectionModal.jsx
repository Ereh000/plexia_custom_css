// SeasonSelectionModal.jsx

import { Icons } from '@/constants/icons';
import { BorderRadius, Colors, FontSizes, Spacing } from '@/constants/theme';
import { FlatList, Image, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const SeasonSelectionModal = ({ visible, onClose, onSelectSeason, currentSeason, seasons = [] }) => {
    const renderItem = ({ item }) => {
        const isSelected = currentSeason?.Id === item.Id;
        return (
            <TouchableOpacity
                style={styles.seasonItem}
                onPress={() => {
                    onSelectSeason(item);
                    onClose();
                }}
            >
                <Text style={[
                    styles.seasonText,
                    isSelected ? styles.selectedSeasonText : styles.unselectedSeasonText
                ]}>
                    {item.Name}
                </Text>
            </TouchableOpacity>
        );
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Image 
                            source={Icons.remove} 
                            style={styles.closeIcon} 
                            tintColor={Colors.white} 
                        />
                    </TouchableOpacity>
                    {seasons.length > 0 ? (
                        <FlatList
                            data={seasons}
                            renderItem={renderItem}
                            keyExtractor={(item) => item.Id}
                            ItemSeparatorComponent={() => <View style={styles.separator} />}
                        />
                    ) : (
                        <Text style={styles.noSeasonsText}>No seasons available</Text>
                    )}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)', // bg-black/50
    },
    modalContent: {
        backgroundColor: Colors.soft,
        borderRadius: BorderRadius.xl,
        padding: Spacing.xxl, // p-6
        width: '75%', // w-3/4
    },
    closeButton: {
        position: 'absolute',
        top: Spacing.md, // top-3
        right: Spacing.md, // right-3
        padding: Spacing.sm,
    },
    closeIcon: {
        width: Spacing.xl, // w-5 h-5
        height: Spacing.xl,
    },
    seasonItem: {
        paddingVertical: Spacing.md, // py-3
        alignItems: 'center',
    },
    seasonText: {
        fontSize: FontSizes.h4,
    },
    selectedSeasonText: {
        color: Colors.white,
        fontWeight: 'bold',
    },
    unselectedSeasonText: {
        color: Colors.grey,
    },
    separator: {
        height: 1, // h-[1px]
        backgroundColor: Colors.dark_gray, // Assuming gray-700 maps to dark_gray
        marginVertical: Spacing.sm, // my-2
    },
    noSeasonsText: {
        color: Colors.grey,
        textAlign: 'center',
        paddingVertical: Spacing.lg, // py-4
    },
});

export default SeasonSelectionModal;
