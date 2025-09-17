// import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Animatable from 'react-native-animatable'; // ✅ Import
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LaunchListItem } from '../../domain/types';
import LaunchItem from '../components/LaunchItem';
import {
  getLaunchesOfflineFirst,
  loadFavorites,
  toggleFavorite,
} from '../../data/repositories/launchRepository';
import { scaleHeight, scaleWidth } from '../../utlis/responsive';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Color from '../../utlis/Color';

export default function LaunchListScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [list, setList] = useState<LaunchListItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { cached, fresh } = await getLaunchesOfflineFirst();
    if (cached) setList(cached);
    setFavorites(await loadFavorites());
    fresh
      .then(freshList => setList(freshList))
      .finally(() => setLoading(false));
  }, []);

  const filteredList = useMemo(() => {
    if (!list) return [];
    return list.filter(item =>
      item.missionName.toLowerCase().includes(searchQuery.trim().toLowerCase()),
    );
  }, [list, searchQuery]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const fresh = await (await getLaunchesOfflineFirst()).fresh;
      setList(fresh);
    } finally {
      setRefreshing(false);
    }
  }, []);

  const renderItem = useCallback(
    ({ item, index }: { item: LaunchListItem; index: number }) => (
      <Animatable.View
        animation="fadeInUp"
        delay={index * 100} 
        duration={300}
      >
        <LaunchItem
          item={item}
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
      </Animatable.View>
    ),
    [favorites, navigation],
  );

  if (loading && !list) {
    return (
      <Animatable.View
        animation="fadeIn"
        duration={300}
        style={styles.center}
      >
        <ActivityIndicator size="large" color="#66fcf1" />
        <Animatable.Text
          animation="pulse"
          easing="ease-out"
          iterationCount="infinite"
          style={styles.loadingText}
        >
          Loading launches…
        </Animatable.Text>
      </Animatable.View>
    );
  }

  return (
    <Animatable.View animation="fadeIn" duration={600} style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Animatable.View animation="slideInDown" duration={600}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by mission name"
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </Animatable.View>

      <FlatList
        data={filteredList}
        keyExtractor={i => i.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            tintColor="#66fcf1"
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        }
        ListEmptyComponent={
          <Animatable.Text animation="fadeIn" style={styles.empty}>
            No launches found.
          </Animatable.Text>
        }
        contentContainerStyle={
          list && list.length > 0 ? undefined : styles.center
        }
      />
    </Animatable.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Color.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Color.background,
  },
  loadingText: {
    color: Color.secondaryText,
    marginTop: scaleHeight(12),
    fontSize: scaleWidth(14),
  },
  empty: {
    color: Color.secondaryText,
    padding: scaleWidth(24),
    fontSize: scaleWidth(14),
  },
  searchInput: {
    backgroundColor: Color.card,
    color: Color.text,
    margin: scaleWidth(12),
    padding: scaleWidth(12),
    borderRadius: scaleWidth(8),
    fontSize: scaleWidth(14),
  },
});

