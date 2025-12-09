import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Image,
} from 'react-native';
import { // api details
  TMDB_API_KEY,
  TMDB_BASE_URL,
  TMDB_IMAGE_BASE,
  TMDB_BACKDROP_BASE,
} from '../config/tmdb';

export default function DetailsScreen({ route }) {
    // id and media type from MediaListScreen
  const { id, mediaType = 'movie' } = route.params || {};

  const [details, setDetails] = useState(null); // full movie or show details
  const [loading, setLoading] = useState(true); // loading spinner
  const [error, setError] = useState(null); // error
  //fetch item details
  useEffect(() => {
    const controller = new AbortController();

    async function fetchDetails() {
      try {
        setLoading(true);
        setError(null);
         // api details endpoint
        const url = `${TMDB_BASE_URL}/${mediaType}/${id}?api_key=${TMDB_API_KEY}&language=en-US`;

        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) {
          throw new Error(`HTTP error ${response.status}`);
        }
        // convert json
        const data = await response.json();
        setDetails(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    }

    if (id) { // fetch if valid
      fetchDetails();
    } else {
      setError('No ID provided.');
      setLoading(false);
    }

    return () => controller.abort(); // cleanup when leaving screen
  }, [id, mediaType]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading details…</Text>
      </View>
    );
  }

  if (error || !details) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>
          {error || 'Could not load details.'}
        </Text>
      </View>
    );
  }
 
 // pull movie/show details
  const title = details.title || details.name;
  const posterUri = details.poster_path
    ? `${TMDB_IMAGE_BASE}${details.poster_path}`
    : null;
  const backdropUri = details.backdrop_path
    ? `${TMDB_BACKDROP_BASE}${details.backdrop_path}`
    : null;

  const releaseDate = details.release_date || details.first_air_date;
  const runtime =
    mediaType === 'movie'
      ? details.runtime
      : details.episode_run_time?.[0];
  const genres = details.genres?.map((g) => g.name).join(', ');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {backdropUri && (
        <Image source={{ uri: backdropUri }} style={styles.backdrop} />
      )}

      <View style={styles.topRow}>
        {posterUri && (
          <Image source={{ uri: posterUri }} style={styles.poster} />
        )}

        <View style={styles.topInfo}>
          <Text style={styles.title}>{title}</Text>

          {releaseDate && (
            <Text style={styles.metaText}>Release date: {releaseDate}</Text>
          )}

          {runtime && (
            <Text style={styles.metaText}>Runtime: {runtime} min</Text>
          )}

          {genres && (
            <Text style={styles.metaText}>Genres: {genres}</Text>
          )}

          {details.vote_average != null && (
            <Text style={styles.rating}>
              ⭐ {details.vote_average.toFixed(1)} ({details.vote_count} votes)
            </Text>
          )}
        </View>
      </View>

      {details.overview && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <Text style={styles.sectionText}>{details.overview}</Text>
        </View>
      )}

      {/* extra info for shows */}
      {mediaType === 'tv' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>TV Info</Text>
          <Text style={styles.sectionText}>
            Seasons: {details.number_of_seasons} | Episodes:{' '}
            {details.number_of_episodes}
          </Text>
          {details.status && (
            <Text style={styles.sectionText}>
              Status: {details.status}
            </Text>
          )}
        </View>
      )}

      {mediaType === 'movie' && details.status && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Movie Info</Text>
          <Text style={styles.sectionText}>Status: {details.status}</Text>
          {details.budget ? (
            <Text style={styles.sectionText}>
              Budget: ${details.budget.toLocaleString()}
            </Text>
          ) : null}
          {details.revenue ? (
            <Text style={styles.sectionText}>
              Revenue: ${details.revenue.toLocaleString()}
            </Text>
          ) : null}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#020617',
  },
  content: {
    paddingBottom: 24,
  },
  center: {
    flex: 1,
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
  backdrop: {
    width: '100%',
    height: 200,
  },
  topRow: { // poster and text
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: -40,
  },
  poster: {
    width: 120,
    height: 180,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#020617',
  },
  topInfo: { // info next to poster
    flex: 1,
    marginLeft: 12,
    justifyContent: 'flex-end',
  },
  title: {
    color: '#f9fafb',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 6,
  },
  metaText: { // small details text
    color: '#9ca3af',
    fontSize: 13,
    marginBottom: 2,
  },
  rating: { // star rating
    color: '#fbbf24',
    fontWeight: '600',
    marginTop: 6,
  },
  section: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    color: '#e5e7eb',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  sectionText: {
    color: '#d1d5db',
    fontSize: 14,
    lineHeight: 20,
  },
});
