import React from 'react';
import { View, Text } from 'react-native';

export default function NativeWindTest() {
  return (
    <View className="bg-blue-500 p-4 m-4 rounded-lg">
      <Text className="text-white text-xl font-bold text-center">
        NativeWind Test - If this has blue background, NativeWind works!
      </Text>
    </View>
  );
}