import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { LaunchDetail } from '../../domain/types';
import { getLaunchDetailOfflineFirst } from '../../data/repositories/launchRepository';
import { scaleHeight, scaleWidth } from '../../utlis/responsive';
import FastImage from 'react-native-fast-image';
import * as Animatable from 'react-native-animatable'; 
import Color from '../../utlis/Color';

type Props = NativeStackScreenProps<RootStackParamList, 'LaunchDetail'>;
  const AnimatableScrollView = Animatable.createAnimatableComponent(ScrollView);
export default function LaunchDetailScreen({ route }: Props) {

  const { id } = route.params;
  const [detail, setDetail] = useState<LaunchDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { cached, fresh } = await getLaunchDetailOfflineFirst(id);
      if (mounted) {
        if (cached) {
          setDetail(cached);
          setLoading(false);
        }
        fresh
          .then(d => mounted && setDetail(d))
          .finally(() => mounted && setLoading(false));
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading && !detail) {
    return (
      <Animatable.View animation="fadeIn" style={styles.center}>
        <ActivityIndicator size="large" color="#66fcf1" />
        <Animatable.Text
          animation="pulse"
          iterationCount="infinite"
          style={styles.loadingText}
        >
          Loading…
        </Animatable.Text>
      </Animatable.View>
    );
  }

  if (!detail) {
    return (
      <Animatable.View animation="fadeIn" style={styles.center}>
        <Text style={styles.loadingText}>No data available offline.</Text>
      </Animatable.View>
    );
  }

  const statusColor =
    detail.status === 'success'
      ? '#66fcf1'
      : detail.status === 'failed'
      ? '#ff6b6b'
      : '#f0ad4e';

  const launchpadLocation = detail.launchpad
    ? [detail.launchpad.locality, detail.launchpad.region]
        .filter(Boolean)
        .join(', ')
    : undefined;

  return (
<AnimatableScrollView
      animation="fadeInUp"
      duration={300}
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {detail.rocket?.flickr_images?.length ? (
        <Animatable.View animation="zoomIn" duration={700}>
          <FastImage
            source={{
              uri: detail.rocket.flickr_images[0],
              priority: FastImage.priority.high,
              cache: FastImage.cacheControl.immutable,
            }}
            style={styles.patch}
            resizeMode={FastImage.resizeMode.cover}
          />
        </Animatable.View>
      ) : null}

      <Animatable.Text animation="fadeInDown" style={styles.title}>
        {detail.missionName}
      </Animatable.Text>
      <Text style={styles.date}>
        {new Date(detail.launchDateUtc).toLocaleString()}
      </Text>
      <Text style={[styles.status, { color: statusColor }]}>
        {detail.status.toUpperCase()}
      </Text>

      {detail.missionDetails ? (
        <Animatable.Text animation="fadeIn" delay={200} style={styles.sectionText}>
          {detail.missionDetails}
        </Animatable.Text>
      ) : null}

      {detail.rocket ? (
        <Animatable.View animation="fadeInUp" delay={300} style={styles.section}>
          <Text style={styles.sectionTitle}>Rocket</Text>
          <Text style={styles.sectionText}>Name: {detail.rocket.name}</Text>
          <Text style={styles.sectionText}>Type: {detail.rocket.type}</Text>
          {detail.rocket.description ? (
            <Text style={styles.sectionText}>{detail.rocket.description}</Text>
          ) : null}
        </Animatable.View>
      ) : null}

      {detail.launchpad ? (
        <Animatable.View animation="fadeInUp" delay={400} style={styles.section}>
          <Text style={styles.sectionTitle}>Launch Site</Text>
          <Text style={styles.sectionText}>{detail.launchpad.name}</Text>
          {launchpadLocation ? (
            <Text style={styles.sectionText}>{launchpadLocation}</Text>
          ) : null}
          {detail.launchpad.details ? (
            <Text style={styles.sectionText}>{detail.launchpad.details}</Text>
          ) : null}
        </Animatable.View>
      ) : null}

      <Animatable.View animation="fadeInUp" delay={500} style={styles.section}>
        <Text style={styles.sectionTitle}>Links</Text>
        {detail.links.wikipedia ? (
          <Text
            style={styles.link}
            onPress={() => Linking.openURL(detail.links.wikipedia!)}
          >
            Wikipedia
          </Text>
        ) : null}
        {detail.links.article ? (
          <Text
            style={styles.link}
            onPress={() => Linking.openURL(detail.links.article!)}
          >
            Article
          </Text>
        ) : null}
        {detail.links.presskit ? (
          <Text
            style={styles.link}
            onPress={() => Linking.openURL(detail.links.presskit!)}
          >
            Presskit
          </Text>
        ) : null}
        {detail.links.webcast ? (
          <Text
            style={styles.link}
            onPress={() => Linking.openURL(detail.links.webcast!)}
          >
            Webcast
          </Text>
        ) : null}
      </Animatable.View>
   </AnimatableScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Color.background,
    padding: scaleWidth(16),
  },
  content: {
    padding: scaleWidth(16),
    marginBottom: scaleHeight(24),
  },
  patch: {
    width: '100%',
    height: scaleHeight(200),
    marginBottom: scaleHeight(16),
    borderRadius: scaleWidth(12),
  },
  title: {
    color: Color.text,
    fontSize: scaleWidth(22),
    fontWeight: '700',
  },
  date: {
    color: Color.secondaryText,
    marginTop: scaleHeight(4),
  },
  status: {
    marginTop: scaleHeight(8),
    fontWeight: '700',
    letterSpacing: 0.3,
    color: Color.primary,
  },
  section: {
    marginVertical: scaleHeight(25),
  },
  sectionTitle: {
    color: Color.primary,
    fontSize: scaleWidth(16),
    fontWeight: '700',
    marginBottom: scaleHeight(6),
  },
  sectionText: {
    color: Color.secondaryText,
    marginTop: scaleHeight(2),
  },
  link: {
    color: Color.notification,
    marginTop: scaleHeight(4),
    textDecorationLine: 'underline',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Color.background,
    padding: scaleWidth(20),
  },
  loadingText: {
    color: Color.secondaryText,
    marginTop: scaleHeight(12),
    fontSize: scaleWidth(16),
    fontWeight: '500',
    letterSpacing: 0.3,
  },
});

