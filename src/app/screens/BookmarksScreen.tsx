import React, { useEffect, useState, useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { LaunchListItem } from '../../domain/types';
import LaunchItem from '../components/LaunchItem';
import {
  getLaunchesOfflineFirst,
  loadFavorites,
  toggleFavorite,
} from '../../data/repositories/launchRepository';
import { scaleHeight, scaleWidth } from '../../utlis/responsive';
import * as Animatable from 'react-native-animatable';
import Color from '../../utlis/Color';

export default function BookmarksScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [allLaunches, setAllLaunches] = useState<LaunchListItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { cached } = await getLaunchesOfflineFirst();
    if (cached) setAllLaunches(cached);
    setFavorites(await loadFavorites());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const favoriteList = allLaunches.filter(item => favorites.has(item.id));

  if (loading) {
    return (
      <Animatable.View animation="fadeIn" style={styles.center}>
        <ActivityIndicator size="large" color={Color.primary} />
        <Animatable.Text
          animation="pulse"
          iterationCount="infinite"
          style={styles.loadingText}
        >
          Loading favorites…
        </Animatable.Text>
      </Animatable.View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <FlatList
        data={favoriteList}
        keyExtractor={i => i.id}
        renderItem={({ item, index }) => (
          <LaunchItem
            item={item}
            index={index} 
            isFavorite={favorites.has(item.id)}
            onPress={() =>
              navigation.navigate('LaunchDetail', {
                id: item.id,
                missionName: item.missionName,
              })
            }
            onToggleFavorite={async () =>
              setFavorites(await toggleFavorite(item.id))
            }
          />
        )}
        ListEmptyComponent={
          <Animatable.Text animation="fadeIn" style={styles.empty}>
            No bookmarks yet.
          </Animatable.Text>
        }
        contentContainerStyle={
          favoriteList.length > 0 ? undefined : styles.center
        }
        refreshControl={
          <RefreshControl
            tintColor="#66fcf1"
            refreshing={loading}
            onRefresh={load}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1,  backgroundColor: Color.background },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Color.background,
  },
  loadingText: {
   color: Color.secondaryText,
    marginTop: scaleHeight(12),
    fontSize: scaleWidth(16),
    fontWeight: '500',
  },
  empty: {
 color: Color.secondaryText,
    padding: scaleWidth(24),
    fontSize: scaleWidth(14),
  },
});
