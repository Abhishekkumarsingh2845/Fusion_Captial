import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { LaunchListItem } from '../../domain/types';
import FastImage from 'react-native-fast-image';
import ImgPath from '../../utlis/ImgPath';
import { scaleHeight, scaleWidth } from '../../utlis/responsive';
import * as Animatable from 'react-native-animatable';

type Props = {
  item: LaunchListItem;
  isFavorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
  index?: number; // ✅ optional for staggered animation
};

export default function LaunchItem({
  item,
  isFavorite,
  onPress,
  onToggleFavorite,
  index = 0,
}: Props) {
  const statusColor =
    item.status === 'success'
      ? '#66fcf1'
      : item.status === 'failed'
      ? '#ff6b6b'
      : '#f0ad4e';

  return (
    <Animatable.View
      animation="fadeInUp"
      duration={500}
      delay={index * 100} // ✅ stagger effect if list
      useNativeDriver
    >
      <Pressable
        onPress={onPress}
        style={styles.container}
        android_ripple={{ color: '#2b2f36' }}
      >
        <View style={styles.left}>
          {item.missionPatchSmall ? (
            <FastImage
              style={styles.patch}
              source={{ uri: item.missionPatchSmall || ImgPath.Sample }}
              resizeMode={FastImage.resizeMode.contain}
            />
          ) : (
            <Image
              style={styles.patch}
              source={ImgPath.Sample}
              resizeMode="contain"
            />
          )}
        </View>

        <View style={styles.center}>
          <Text style={styles.title} numberOfLines={1}>
            {item.missionName}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {new Date(item.launchDateUtc).toLocaleString()}
          </Text>
          <Text style={[styles.status, { color: statusColor }]}>
            {item.status.toUpperCase()}
          </Text>
          <Text style={styles.rocket} numberOfLines={1}>
            {item.rocketName ?? 'Unknown Rocket'}
          </Text>
        </View>

        <Pressable onPress={onToggleFavorite} hitSlop={10} style={styles.right}>
          <Animatable.Text
            animation={isFavorite ? 'bounceIn' : undefined}
            style={[styles.bookmark, isFavorite && styles.bookmarked]}
          >
            {isFavorite ? '★' : '☆'}
          </Animatable.Text>
        </Pressable>
      </Pressable>
    </Animatable.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: scaleWidth(12),
    alignItems: 'center',
    backgroundColor: '#1f2833',
    borderRadius: scaleWidth(12),
    marginHorizontal: scaleWidth(12),
    marginVertical: scaleHeight(6),
  },
  left: {
    width: scaleWidth(56),
    height: scaleHeight(56),
    borderRadius: scaleWidth(8),
    overflow: 'hidden',
    marginRight: scaleWidth(12),
  },
  patch: {
    width: '100%',
    height: '100%',
    backgroundColor: '#0b0c10',
  },
  patchPlaceholder: {
    opacity: 0.3,
  },
  center: {
    flex: 1,
  },
  title: {
    color: '#ffffff',
    fontSize: scaleWidth(16),
    fontWeight: '600',
  },
  subtitle: {
    color: '#c5c6c7',
    marginTop: scaleHeight(2),
    fontSize: scaleWidth(12),
  },
  status: {
    marginTop: scaleHeight(6),
    fontSize: scaleWidth(12),
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  rocket: {
    color: '#c5c6c7',
    marginTop: scaleHeight(2),
    fontSize: scaleWidth(12),
  },
  right: {
    paddingHorizontal: scaleWidth(8),
    paddingVertical: scaleHeight(4),
  },
  bookmark: {
    fontSize: scaleWidth(20),
    color: '#c5c6c7',
  },
  bookmarked: {
    color: '#ffd166',
  },
});
