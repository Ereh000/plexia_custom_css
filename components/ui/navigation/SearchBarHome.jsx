// SearchBarHome.jsx

import { Icons } from "@/constants/icons";
import { BorderRadius, Colors, FontSizes, Spacing } from "@/constants/theme";

import { useRouter } from "expo-router";
import { forwardRef } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const SearchBar = forwardRef(({ }, ref) => {
  const router = useRouter();
  return (
    <TouchableOpacity
      onPress={() => router.push("/search")}
      style={styles.searchContainer}
    >
      <Image
        source={Icons.search}
        style={styles.searchIcon}
        resizeMode="contain"
        tintColor="#fff"
      />
      {/* <TextInput
        ref={ref}
        style={styles.textInput}
        placeholder="Search a movie.."
        placeholderTextColor="#ccc"
        underlineColorAndroid="transparent"
      /> */}
      <Text style={styles.searchText}>Search</Text>

      <View style={styles.divider} />
      <Image
        source={Icons.options}
        style={styles.optionsIcon}
        resizeMode="contain"
        tintColor="rgb(221, 204, 142)"
      />
    </TouchableOpacity>
  );
});

export default SearchBar;

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.soft,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 18, // Custom spacing for px-[18px]
    paddingVertical: Spacing.lg,
    width: '100%',
  },
  searchIcon: {
    width: Spacing.xxl,
    height: Spacing.xxl,
    marginRight: Spacing.sm,
  },
  textInput: {
    flex: 1,
    fontSize: FontSizes.h6,
    color: Colors.grey,
  },
  searchText: {
    flex: 1,
    fontSize: FontSizes.h5,
    color: Colors.grey,
  },
  divider: {
    width: 1, // w-px
    height: Spacing.xxl,
    backgroundColor: '#4B5563', // bg-gray-600 equivalent (not in theme)
    marginHorizontal: Spacing.md,
    opacity: 0.4,
  },
  optionsIcon: {
    width: Spacing.xxl,
    height: Spacing.xxl,
  },
});
