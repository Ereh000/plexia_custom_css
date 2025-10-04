// HeaderScreen.jsx

import { BorderRadius, Colors, FontSizes, Spacing } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const HeaderScreen = ({ title }) => {
  const router = useRouter();
  return (
    <View style={styles.headerContainer}>
      <View style={styles.headerContent}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {decodeURIComponent(title)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg, // mb-4
    marginTop: Spacing.xxxl + Spacing.lg, // mt-12 (48px)
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: Spacing.lg, // mr-4
    padding: Spacing.sm, // p-2
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.soft, // Assuming card_dark maps to soft, or add to theme if different
  },
  headerTitle: {
    color: Colors.white,
    fontSize: FontSizes.h3, // text-xl equivalent
    fontWeight: 'bold',
  },
});

export default HeaderScreen;
