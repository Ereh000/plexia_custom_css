// features/profile.jsx

import { Icons } from '@/constants/icons';
import { BorderRadius, Colors, FontSizes, Spacing } from '@/constants/theme';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Helper component for a single setting item
const SettingItem = ({ icon, text, onPress }) => (
  <TouchableOpacity style={styles.settingItem} onPress={onPress}>
    <Image 
      source={icon} 
      style={styles.settingIcon} 
      tintColor={Colors.blue_accent} 
    />
    <Text style={styles.settingText}>{text}</Text>
    <Image 
      source={Icons.arrowBack} 
      style={styles.settingArrow} 
      tintColor={Colors.blue_accent} 
    />
  </TouchableOpacity>
);

// Helper component for a section header
const SectionHeader = ({ title }) => (
  <Text style={styles.sectionHeader}>{title}</Text>
);

// Helper component for a separator line
const Separator = () => (
  <View style={styles.separator} />
);

const Profile = () => {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <Text style={styles.profileTitle}>Profile</Text>
        </View>

        {/* Premium Member Card */}
        <View style={styles.premiumCard}>
          <Image 
            source={Icons.workspacePremiumBlack24dp1} 
            style={styles.premiumIcon} 
            tintColor={Colors.white} 
          />
          <View style={styles.premiumContent}>
            <Text style={styles.premiumTitle}>Premium Member</Text>
            <Text style={styles.premiumSubtitle}>
              New movies are coming for you,{'\n'}Download Now!
            </Text>
          </View>
        </View>

        {isLogin && (
          <Link href="/user/login" asChild>
            <TouchableOpacity style={styles.loginButton}>
              <Text style={styles.loginButtonText}>Log In</Text>
            </TouchableOpacity>
          </Link>
        )}

        {/* User Profile Card */}
        <View style={styles.userProfileCard}>
          <Image
            source={{ uri: 'https://randomuser.me/api/portraits/women/44.jpg' }} // Placeholder image
            style={styles.profileImage}
          />
          <View style={styles.userInfo}>
            <Text style={styles.userName}>Tiffany</Text>
            <Text style={styles.userEmail}>Tiffanyjearsey@gmail.com</Text>
          </View>
          <Link href={'/profiles/1'} asChild>
            <TouchableOpacity>
              <Image 
                source={Icons.Edit} 
                style={styles.editIcon} 
                tintColor={Colors.blue_accent} 
              />
            </TouchableOpacity>
          </Link>
        </View>

        {/* Account Settings */}
        <View style={styles.settingsCard}>
          <SectionHeader title="Account" />
          <SettingItem icon={Icons.person} text="Member" onPress={() => { }} />
          <Separator />
          <SettingItem icon={Icons.padlock1} text="Change Password" onPress={() => { }} />
        </View>

        {/* General Settings */}
        <View style={styles.settingsCard}>
          <SectionHeader title="General" />
          <SettingItem icon={Icons.notification61} text="Notification" onPress={() => { }} />
          <Separator />
          <SettingItem icon={Icons.globe} text="Language" onPress={() => { }} />
          <Separator />
          <SettingItem icon={Icons.flag} text="Country" onPress={() => { }} />
          <Separator />
          <SettingItem icon={Icons.trashBin1} text="Clear Cache" onPress={() => { }} />
        </View>

        {/* More Settings */}
        <View style={styles.moreSettingsCard}>
          <SectionHeader title="More" />
          <SettingItem icon={Icons.shield21} text="Legal and Policies" onPress={() => { }} />
          <Separator />
          <SettingItem icon={Icons.question21} text="Help & Feedback" onPress={() => { }} />
          <Separator />
          <SettingItem icon={Icons.profile} text="About Us" onPress={() => { }} />
        </View>

        {!isLogin && (
          <TouchableOpacity style={styles.logoutButton}>
            <Text style={styles.logoutButtonText}>Log Out</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark,
    paddingBottom: 80, // pb-20
  },
  scrollView: {
    flex: 1,
    backgroundColor: Colors.dark,
    paddingTop: Spacing.xxxl, // pt-8
  },
  profileHeader: {
    paddingVertical: Spacing.lg, // py-4
    paddingBottom: 0, // pb-0
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileTitle: {
    color: Colors.white,
    fontSize: FontSizes.h3,
    fontWeight: '600', // font-semibold
  },
  premiumCard: {
    marginHorizontal: Spacing.lg, // mx-4
    marginTop: Spacing.xxl, // mt-6
    padding: Spacing.lg, // p-4
    backgroundColor: Colors.orange,
    borderRadius: BorderRadius.xl,
    flexDirection: 'row',
    alignItems: 'center',
  },
  premiumIcon: {
    width: 40, // w-10 h-10
    height: 40,
    marginRight: Spacing.lg, // mr-4
  },
  premiumContent: {
    flex: 1,
  },
  premiumTitle: {
    color: Colors.white,
    fontSize: FontSizes.h3,
    fontWeight: 'bold',
  },
  premiumSubtitle: {
    color: Colors.white,
    fontSize: FontSizes.h5,
  },
  loginButton: {
    marginHorizontal: Spacing.lg, // mx-4
    marginTop: Spacing.xxl, // mt-6
    padding: Spacing.lg, // p-4
    marginBottom: 0, // mb-0
    backgroundColor: Colors.red, // bg-red-500
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.blue_accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginButtonText: {
    color: Colors.blue_accent,
    fontSize: FontSizes.h3,
    fontWeight: 'bold',
  },
  userProfileCard: {
    marginHorizontal: Spacing.lg, // mx-4
    marginTop: Spacing.xxl, // mt-6
    padding: Spacing.lg, // p-4
    backgroundColor: Colors.soft,
    borderRadius: BorderRadius.xl,
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: {
    width: 64, // w-16 h-16
    height: 64,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.lg, // mr-4
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: Colors.white,
    fontSize: FontSizes.h3,
    fontWeight: 'bold',
  },
  userEmail: {
    color: Colors.grey,
    fontSize: FontSizes.h5,
  },
  editIcon: {
    width: Spacing.xxl, // w-6 h-6
    height: Spacing.xxl,
  },
  settingsCard: {
    marginHorizontal: Spacing.lg, // mx-4
    marginTop: Spacing.xxl, // mt-6
    padding: Spacing.lg, // p-4
    backgroundColor: Colors.soft,
    borderRadius: BorderRadius.xl,
  },
  moreSettingsCard: {
    marginHorizontal: Spacing.lg, // mx-4
    marginTop: Spacing.xxl, // mt-6
    padding: Spacing.lg, // p-4
    marginBottom: 80, // mb-20
    backgroundColor: Colors.soft,
    borderRadius: BorderRadius.xl,
  },
  sectionHeader: {
    color: Colors.white,
    fontSize: FontSizes.h3,
    fontWeight: '600', // font-semibold
    marginBottom: Spacing.lg, // mb-4
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md, // py-3
  },
  settingIcon: {
    width: Spacing.xxl, // w-6 h-6
    height: Spacing.xxl,
    marginRight: Spacing.lg, // mr-4
  },
  settingText: {
    color: Colors.white,
    fontSize: FontSizes.h4,
    flex: 1,
  },
  settingArrow: {
    width: Spacing.xxl,
    transform: [{ rotate: '180deg' }], // rotate-180
  },
  separator: {
    height: 1, // h-[1px]
    backgroundColor: Colors.dark_gray, // Assuming gray-700 maps to dark_gray
    marginVertical: Spacing.sm, // my-2
  },
  logoutButton: {
    marginHorizontal: Spacing.lg, // mx-4
    marginTop: Spacing.xxl, // mt-6
    padding: Spacing.lg, // p-4
    marginBottom: 128, // mb-32
    backgroundColor: Colors.red, // bg-red-500
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutButtonText: {
    color: Colors.white,
    fontSize: FontSizes.h3,
    fontWeight: 'bold',
  },
});

export default Profile;
