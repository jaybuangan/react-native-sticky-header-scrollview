import React, { useState } from 'react';
import { View, RefreshControl, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';

export type StickyHeaderScrollViewProps = {
  /** The header component rendered at the top and which will scroll away */
  header: React.ReactNode;
  /** The section that will stick at the top once scrolled past */
  sticky: React.ReactNode;
  /** The main scrollable body content */
  children: React.ReactNode;
  /** Style for the header container */
  headerStyle?: StyleProp<ViewStyle>;
  /** Style for the sticky container */
  stickyStyle?: StyleProp<ViewStyle>;
  /** Style for the body/content container */
  bodyStyle?: StyleProp<ViewStyle>;
  /** Optional pull-to-refresh callback */
  onRefresh?: () => void;
  /** Whether the pull-to-refresh is active */
  refreshing?: boolean;
};

const StickyHeaderScrollView: React.FC<StickyHeaderScrollViewProps> = ({
  header,
  sticky,
  children,
  headerStyle,
  stickyStyle,
  bodyStyle,
  onRefresh,
  refreshing = false,
}) => {
  const [headerHeight, setHeaderHeight] = useState(0);
  const [stickyHeight, setStickyHeight] = useState(0);
  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler(event => {
    scrollY.value = event.contentOffset.y;
  });

  // Animate header sliding up and out
  const headerAnimatedStyle = useAnimatedStyle(() => {
    const translateY = -Math.min(scrollY.value, headerHeight);
    return { transform: [{ translateY }] };
  });

  // Animate sticky view moving up until it sticks
  const stickyAnimatedStyle = useAnimatedStyle(() => {
    const translateY = Math.max(headerHeight - scrollY.value, 0);
    return { transform: [{ translateY }] };
  });

  return (
    <View style={{ flex: 1 }}>
      <Animated.View
        onLayout={({ nativeEvent }) => setHeaderHeight(nativeEvent.layout.height)}
        style={[
          { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 2 },
          headerAnimatedStyle,
          headerStyle,
        ]}
      >
        {header}
      </Animated.View>

      <Animated.View
        onLayout={({ nativeEvent }) => setStickyHeight(nativeEvent.layout.height)}
        style={[
          { position: 'absolute', left: 0, right: 0, zIndex: 1 },
          stickyAnimatedStyle,
          stickyStyle,
        ]}
      >
        {sticky}
      </Animated.View>

      <Animated.ScrollView
        contentContainerStyle={[{ paddingTop: headerHeight + stickyHeight }, bodyStyle]}
        scrollEventThrottle={16}
        onScroll={scrollHandler}
        refreshControl={
          onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} /> : undefined
        }
      >
        {children}
      </Animated.ScrollView>
    </View>
  );
};

export default StickyHeaderScrollView; 