// SearchBar.jsx

import { Icons } from "@/constants/icons";
import { BorderRadius, Colors, FontSizes, Spacing } from "@/constants/theme";
import { useRouter } from "expo-router";
import { forwardRef, useState } from "react";
import { Image, StyleSheet, TextInput, TouchableOpacity, View } from "react-native";

const SearchBar = forwardRef(({ onSearch, value, onChangeText, editable = true }, ref) => {
  const router = useRouter();
  const [localValue, setLocalValue] = useState("");
  
  const handleTextChange = (text) => {
    if (onChangeText) {
      onChangeText(text);
    } else {
      setLocalValue(text);
    }
    
    // Trigger search on text change with debouncing
    if (onSearch) {
      onSearch(text);
    }
  };
  
  const handlePress = () => {
    if (!editable) {
      router.push("/search");
    }
  };
  
  return (
    <TouchableOpacity
      onPress={handlePress}
      style={styles.searchContainer}
      disabled={editable}
    >
      <Image
        source={Icons.search}
        style={styles.searchIcon}
        resizeMode="contain"
        tintColor={Colors.white}
      />
      <TextInput
        ref={ref}
        style={styles.textInput}
        placeholder="Search a movie or series.."
        placeholderTextColor={Colors.white_grey}
        underlineColorAndroid="transparent"
        value={value !== undefined ? value : localValue}
        onChangeText={handleTextChange}
        editable={editable}
      />
      <View style={styles.divider} />
      <Image
        source={Icons.options}
        style={styles.optionsIcon}
        resizeMode="contain"
        tintColor={Colors.blue_accent}
      />
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.soft,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 18, // px-[18px]
    paddingVertical: Spacing.sm, // py-2
    width: '100%',
  },
  searchIcon: {
    width: Spacing.xxl, // w-6 h-6
    height: Spacing.xxl,
    marginRight: Spacing.sm, // mr-2
  },
  textInput: {
    flex: 1,
    fontSize: FontSizes.h6,
    color: Colors.grey,
  },
  divider: {
    width: 1, // w-px
    height: Spacing.xxl, // h-6
    backgroundColor: Colors.dark_gray, // Assuming gray-600 maps to dark_gray
    marginHorizontal: Spacing.md, // mx-3
    opacity: 0.4,
  },
  optionsIcon: {
    width: Spacing.xxl, // w-6 h-6
    height: Spacing.xxl,
  },
});

export default SearchBar;
