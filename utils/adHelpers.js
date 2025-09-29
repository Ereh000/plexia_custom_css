import { Alert, Platform } from 'react-native';
import { AdEventType, InterstitialAd, RewardedAd, RewardedAdEventType, TestIds } from 'react-native-google-mobile-ads';

/**
 * Ad unit IDs configuration
 */
export const AD_UNIT_IDS = {
  banner: __DEV__ ? TestIds.ADAPTIVE_BANNER : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyyyyyy',
  interstitial: __DEV__ ? TestIds.INTERSTITIAL : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyyyyyy',
  rewarded: __DEV__ ? TestIds.REWARDED : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyyyyyy',
};

/**
 * Default ad request configuration
 */
export const DEFAULT_AD_REQUEST_CONFIG = {
  keywords: ['fashion', 'clothing'],
};

/**
 * Creates and configures an interstitial ad instance
 * @param {string} adUnitId - The ad unit ID for the interstitial ad
 * @param {Object} requestConfig - Configuration for the ad request
 * @returns {InterstitialAd} Configured interstitial ad instance
 */
export const createInterstitialAd = (adUnitId = AD_UNIT_IDS.interstitial, requestConfig = DEFAULT_AD_REQUEST_CONFIG) => {
  return InterstitialAd.createForAdRequest(adUnitId, requestConfig);
};

/**
 * Sets up event listeners for an interstitial ad
 * @param {InterstitialAd} interstitialAd - The interstitial ad instance
 * @param {Function} onLoaded - Callback when ad is loaded
 * @param {Function} onClosed - Callback when ad is closed
 * @param {Function} onError - Callback when ad encounters an error
 * @returns {Function} Cleanup function to remove all event listeners
 */
export const setupInterstitialAdListeners = (interstitialAd, onLoaded, onClosed, onError) => {
  const unsubscribeLoaded = interstitialAd.addAdEventListener(AdEventType.LOADED, () => {
    console.log('Interstitial ad loaded successfully');
    onLoaded();
  });

  const unsubscribeClosed = interstitialAd.addAdEventListener(AdEventType.CLOSED, () => {
    console.log('Interstitial ad closed');
    onClosed();
    // Automatically load a new ad for next time
    interstitialAd.load();
  });

  const unsubscribeError = interstitialAd.addAdEventListener(AdEventType.ERROR, (error) => {
    console.log('Interstitial ad error:', error);
    onError(error);
  });

  // Return cleanup function
  return () => {
    unsubscribeLoaded();
    unsubscribeClosed();
    unsubscribeError();
  };
};

/**
 * Initializes an interstitial ad with default event handlers
 * @param {Function} setInterstitialLoaded - State setter for ad loaded status
 * @param {Function} setInterstitial - State setter for ad instance
 * @returns {Function} Cleanup function for the ad
 */
export const initializeInterstitialAd = (setInterstitialLoaded, setInterstitial) => {
  const interstitialAd = createInterstitialAd();

  const cleanup = setupInterstitialAdListeners(
    interstitialAd,
    () => setInterstitialLoaded(true), // onLoaded
    () => setInterstitialLoaded(false), // onClosed
    () => setInterstitialLoaded(false)  // onError
  );

  setInterstitial(interstitialAd);
  interstitialAd.load();

  return cleanup;
};

/**
 * Shows an interstitial ad if it's loaded, otherwise shows an alert
 * @param {InterstitialAd|null} interstitial - The interstitial ad instance
 * @param {boolean} isLoaded - Whether the ad is loaded and ready to show
 * @param {string} notReadyTitle - Title for the not ready alert
 * @param {string} notReadyMessage - Message for the not ready alert
 */
export const showInterstitialAd = (
  interstitial, 
  isLoaded, 
  notReadyTitle = 'Ad Not Ready', 
  notReadyMessage = 'Interstitial ad is still loading. Please try again in a moment.'
) => {
  if (isLoaded && interstitial) {
    console.log('Showing interstitial ad');
    interstitial.show();
  } else {
    console.log('Interstitial ad not ready');
    Alert.alert(notReadyTitle, notReadyMessage);
  }
};

/**
 * Handles banner ad foreground refresh for iOS
 * @param {Object} bannerRef - React ref to the banner ad component
 */
export const handleBannerForegroundRefresh = (bannerRef) => {
  if (Platform.OS === 'ios' && bannerRef.current) {
    console.log('Refreshing banner ad for iOS foreground');
    bannerRef.current.load();
  }
};

/**
 * Gets the appropriate ad unit ID based on environment
 * @param {'banner'|'interstitial'} adType - Type of ad
 * @returns {string} The ad unit ID
 */
export const getAdUnitId = (adType) => {
  return AD_UNIT_IDS[adType] || AD_UNIT_IDS.banner;
};

/**
 * Validates if an ad is ready to be shown
 * @param {Object|null} adInstance - The ad instance
 * @param {boolean} isLoaded - Whether the ad is loaded
 * @returns {boolean} True if ad is ready to show
 */
export const isAdReady = (adInstance, isLoaded) => {
  return Boolean(adInstance && isLoaded);
};

/**
 * Creates and configures a rewarded ad instance
 * @param {string} adUnitId - The ad unit ID for the rewarded ad
 * @param {Object} requestConfig - Configuration for the ad request
 * @returns {RewardedAd} Configured rewarded ad instance
 */
export const createRewardedAd = (adUnitId = AD_UNIT_IDS.rewarded, requestConfig = DEFAULT_AD_REQUEST_CONFIG) => {
  return RewardedAd.createForAdRequest(adUnitId, requestConfig);
};

/**
 * Sets up event listeners for a rewarded ad
 * @param {RewardedAd} rewardedAd - The rewarded ad instance
 * @param {Function} onLoaded - Callback when ad is loaded
 * @param {Function} onEarnedReward - Callback when user earns reward
 * @param {Function} onClosed - Callback when ad is closed
 * @param {Function} onError - Callback when ad encounters an error
 * @returns {Function} Cleanup function to remove all event listeners
 */
export const setupRewardedAdListeners = (rewardedAd, onLoaded, onEarnedReward, onClosed, onError) => {
  const unsubscribeLoaded = rewardedAd.addAdEventListener(RewardedAdEventType.LOADED, () => {
    console.log('Rewarded ad loaded successfully');
    onLoaded();
  });

  const unsubscribeEarnedReward = rewardedAd.addAdEventListener(RewardedAdEventType.EARNED_REWARD, (reward) => {
    console.log('User earned reward:', reward);
    onEarnedReward(reward);
  });

  const unsubscribeClosed = rewardedAd.addAdEventListener(AdEventType.CLOSED, () => {
    console.log('Rewarded ad closed');
    onClosed();
    // Automatically load a new ad for next time
    rewardedAd.load();
  });

  const unsubscribeError = rewardedAd.addAdEventListener(AdEventType.ERROR, (error) => {
    console.log('Rewarded ad error:', error);
    onError(error);
  });

  // Return cleanup function
  return () => {
    unsubscribeLoaded();
    unsubscribeEarnedReward();
    unsubscribeClosed();
    unsubscribeError();
  };
};

/**
 * Initializes a rewarded ad with default event handlers
 * @param {Function} setRewardedLoaded - State setter for ad loaded status
 * @param {Function} setRewarded - State setter for ad instance
 * @param {Function} onRewardEarned - Callback when user earns reward (optional)
 * @returns {Function} Cleanup function for the ad
 */
export const initializeRewardedAd = (setRewardedLoaded, setRewarded, onRewardEarned = null) => {
  const rewardedAd = createRewardedAd();

  const defaultRewardHandler = (reward) => {
    Alert.alert(
      'Reward Earned!', 
      `You earned ${reward.amount} ${reward.type}!`,
      [{ text: 'OK', style: 'default' }]
    );
  };

  const cleanup = setupRewardedAdListeners(
    rewardedAd,
    () => setRewardedLoaded(true), // onLoaded
    onRewardEarned || defaultRewardHandler, // onEarnedReward
    () => setRewardedLoaded(false), // onClosed
    (error) => {
      console.log('Rewarded ad initialization error:', error);
      setRewardedLoaded(false);
    }  // onError
  );

  setRewarded(rewardedAd);
  rewardedAd.load();

  return cleanup;
};

/**
 * Shows a rewarded ad if it's loaded, otherwise shows an alert
 * @param {RewardedAd|null} rewarded - The rewarded ad instance
 * @param {boolean} isLoaded - Whether the ad is loaded and ready to show
 * @param {string} notReadyTitle - Title for the not ready alert
 * @param {string} notReadyMessage - Message for the not ready alert
 */
export const showRewardedAd = (
  rewarded, 
  isLoaded, 
  notReadyTitle = 'Ad Not Ready', 
  notReadyMessage = 'Rewarded ad is still loading. Please try again in a moment.'
) => {
  if (isLoaded && rewarded) {
    console.log('Showing rewarded ad');
    rewarded.show();
  } else {
    console.log('Rewarded ad not ready');
    Alert.alert(notReadyTitle, notReadyMessage);
  }
};