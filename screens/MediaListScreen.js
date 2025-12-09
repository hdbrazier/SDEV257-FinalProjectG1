import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Keyboard,
} from 'react-native';

// import api info
import {
  TMDB_API_KEY,
  TMDB_BASE_URL,
  TMDB_IMAGE_BASE,
} from '../config/tmdb';

// Movie Categories for browsing
const MOVIE_CATEGORIES = [
  { key: 'popular', label: 'Popular' },
  { key: 'now_playing', label: 'Now Playing' },
  { key: 'top_rated', label: 'Top Rated' },
  { key: 'upcoming', label: 'Upcoming' },
];

// TV Categories for browsing
const TV_CATEGORIES = [
  { key: 'popular', label: 'Popular' },
  { key: 'airing_today', label: 'Airing Today' },
  { key: 'on_the_air', label: 'On The Air' },
  { key: 'top_rated', label: 'Top Rated' },
];

export default function MediaListScreen({ route, navigation }) {
  // movies or tv shows selected?
  const { mediaType = 'movie' } = route.params || {};
  //List of returned items, loading indicator or error message
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // browsing vs searching
  const [category, setCategory] = useState('popular'); // default
  const [searchText, setSearchText] = useState(''); // user search
  const [searchQuery, setSearchQuery] = useState(''); // submitted search

  const isSearching = searchQuery.trim().length > 0; // if actively searching
  const categories = mediaType === 'movie' ? MOVIE_CATEGORIES : TV_CATEGORIES; // display movies or tv

  // fetch data when query changes
  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        let url;

        if (isSearching) {
          // Search endpoint
          const encoded = encodeURIComponent(searchQuery.trim());
          url = `${TMDB_BASE_URL}/search/${mediaType}?api_key=${TMDB_API_KEY}&language=en-US&query=${encoded}&page=1&include_adult=false`;
        } else {
          // Browsing by category (popular, top_rated, etc)
          url = `${TMDB_BASE_URL}/${mediaType}/${category}?api_key=${TMDB_API_KEY}&language=en-US&page=1`;
        }

        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) {
          throw new Error(`HTTP error ${response.status}`);
        }
        // convert json response
        const data = await response.json();
        setItems(data.results || []);
      } catch (err) {
        if (err.name !== 'AbortError') { // show errors
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchData();

    return () => controller.abort();
  }, [mediaType, category, searchQuery, isSearching]);
  // go or submit activates search
  const handleSearch = () => {
    const trimmed = searchText.trim();
    setSearchQuery(trimmed);
    Keyboard.dismiss();
  };
  // clear search text and display categories
  const clearSearch = () => {
    setSearchText('');
    setSearchQuery('');
  };

  const handleCategoryPress = (key) => { // click category
    setCategory(key);
    // exit search mode
    setSearchQuery('');
    setSearchText('');
  };
  // details screen when user clicks a card
  const handlePressItem = (item) => {
    const title = item.title || item.name;
    navigation.navigate('Details', {
        id: item.id,
        mediaType,
        title, 
    });
  };
  // display single card
  const renderItem = ({ item }) => {
    const title = item.title || item.name;
    // display poster
    const posterUri = item.poster_path
        ? `${TMDB_IMAGE_BASE}${item.poster_path}`
        : null;

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => handlePressItem(item)}
            >
        {posterUri ? (
          <Image source={{ uri: posterUri }} style={styles.poster} />
        ) : (
          <View style={styles.posterPlaceholder}>
            <Text style={styles.posterPlaceholderText}>No Image</Text>
          </View>
        )}

        <View style={styles.info}>
          <Text style={styles.title}>{title}</Text>

          {!!item.release_date && (
            <Text style={styles.subText}>Released: {item.release_date}</Text>
          )}
          {!!item.first_air_date && (
            <Text style={styles.subText}>First aired: {item.first_air_date}</Text>
          )}

          {!!item.vote_average && (
            <Text style={styles.rating}>⭐ {item.vote_average.toFixed(1)}</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };
  // loading spinner
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>
          {isSearching ? 'Searching TMDB…' : 'Loading from TMDB…'}
        </Text>
      </View>
    );
  }
  // error when api request fails 
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }
  // no results
  if (!items.length) {
    return (
      <View style={styles.screen}>
        {/* Search + categories still show at the top */}
        <SearchAndFilters
          mediaType={mediaType}
          categories={categories}
          category={category}
          isSearching={isSearching}
          searchText={searchText}
          setSearchText={setSearchText}
          onSearch={handleSearch}
          onClearSearch={clearSearch}
          onCategoryPress={handleCategoryPress}
        />
        <View style={[styles.center, { flex: 1 }]}>
          <Text style={styles.loadingText}>No results found.</Text>
        </View>
      </View>
    );
  }
  // main screen when results appear
  return (
    <View style={styles.screen}>
      <SearchAndFilters
        mediaType={mediaType}
        categories={categories}
        category={category}
        isSearching={isSearching}
        searchText={searchText}
        setSearchText={setSearchText}
        onSearch={handleSearch}
        onClearSearch={clearSearch}
        onCategoryPress={handleCategoryPress}
      />
    {/* returned items */}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}
// header and search bar
function SearchAndFilters({
  mediaType,
  categories,
  category,
  isSearching,
  searchText,
  setSearchText,
  onSearch,
  onClearSearch,
  onCategoryPress,
}) {
  const headerLabel = mediaType === 'movie' ? 'Movies' : 'TV Shows';

  return (
    <>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>{headerLabel}</Text>
        {isSearching && (
          <Text style={styles.headerSubtitle}>Search results</Text>
        )}
        {!isSearching && (
          <Text style={styles.headerSubtitle}>
            Browsing: {categories.find((c) => c.key === category)?.label}
          </Text>
        )}
      </View>
      {/* search bar, clear and go button */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search title…"
          placeholderTextColor="#6b7280"
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={onSearch}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.searchButton} onPress={onSearch}>
          <Text style={styles.searchButtonText}>Go</Text>
        </TouchableOpacity>
        {searchText.length > 0 && (
          <TouchableOpacity style={styles.clearButton} onPress={onClearSearch}>
            <Text style={styles.clearButtonText}>×</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.categoryRow}>
        {categories.map((cat) => {
          const active = cat.key === category && !isSearching;
          return (
            <TouchableOpacity
              key={cat.key}
              style={[styles.categoryChip, active && styles.categoryChipActive]}
              onPress={() => onCategoryPress(cat.key)}
            >
              <Text
                style={[
                  styles.categoryText,
                  active && styles.categoryTextActive,
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#020617',
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#020617',
    padding: 16,
  },
  loadingText: {
    marginTop: 12,
    color: '#e5e7eb',
  },
  errorText: {
    color: '#fecaca',
    fontWeight: '600',
  },
  headerRow: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  headerTitle: {
    color: '#f9fafb',
    fontSize: 22,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: '#9ca3af',
    fontSize: 13,
    marginTop: 2,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    color: '#f9fafb',
    fontSize: 14,
  },
  searchButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#2563eb',
  },
  searchButtonText: {
    color: '#f9fafb',
    fontWeight: '600',
    fontSize: 14,
  },
  clearButton: {
    width: 30,
    height: 30,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#374151',
  },
  clearButtonText: {
    color: '#e5e7eb',
    fontSize: 18,
    lineHeight: 18,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
    gap: 8,
  },
  categoryChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#4b5563',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  categoryChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  categoryText: {
    color: '#e5e7eb',
    fontSize: 13,
  },
  categoryTextActive: {
    color: '#f9fafb',
    fontWeight: '600',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#111827',
    borderRadius: 12,
    overflow: 'hidden',
  },
  poster: {
    width: 100,
    height: 150,
  },
  posterPlaceholder: {
    width: 100,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1f2937',
  },
  posterPlaceholderText: {
    color: '#9ca3af',
    fontSize: 12,
  },
  info: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  title: {
    color: '#f9fafb',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  subText: {
    color: '#9ca3af',
    fontSize: 13,
    marginBottom: 4,
  },
  rating: {
    color: '#fbbf24',
    fontWeight: '600',
    marginTop: 4,
  },
});
