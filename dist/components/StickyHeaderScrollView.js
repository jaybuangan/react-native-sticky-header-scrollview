import React, { useState } from 'react';
import { View, RefreshControl } from 'react-native';
import Animated, { useSharedValue, useAnimatedScrollHandler, useAnimatedStyle, } from 'react-native-reanimated';
const StickyHeaderScrollView = ({ header, sticky, children, headerStyle, stickyStyle, bodyStyle, onRefresh, refreshing = false, }) => {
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
    return (React.createElement(View, { style: { flex: 1 } },
        React.createElement(Animated.View, { onLayout: ({ nativeEvent }) => setHeaderHeight(nativeEvent.layout.height), style: [
                { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 2 },
                headerAnimatedStyle,
                headerStyle,
            ] }, header),
        React.createElement(Animated.View, { onLayout: ({ nativeEvent }) => setStickyHeight(nativeEvent.layout.height), style: [
                { position: 'absolute', left: 0, right: 0, zIndex: 1 },
                stickyAnimatedStyle,
                stickyStyle,
            ] }, sticky),
        React.createElement(Animated.ScrollView, { contentContainerStyle: [{ paddingTop: headerHeight + stickyHeight }, bodyStyle], scrollEventThrottle: 16, onScroll: scrollHandler, refreshControl: onRefresh ? React.createElement(RefreshControl, { refreshing: refreshing, onRefresh: onRefresh }) : undefined }, children)));
};
export default StickyHeaderScrollView;
