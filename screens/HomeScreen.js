import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Explore millions of movies and TV shows</Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.card, styles.cardMovies]}
          onPress={() =>
            navigation.navigate('MediaList', {
              mediaType: 'movie',
              title: 'Popular Movies',
            })
          }
        >
          <Text style={styles.cardLabel}>Movies</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.card, styles.cardTv]}
          onPress={() =>
            navigation.navigate('MediaList', {
              mediaType: 'tv',
              title: 'Popular TV Shows',
            })
          }
        >
          <Text style={styles.cardLabel}>TV Shows</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center', 
    alignItems: 'center',     
    backgroundColor: '#020617',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#e5e7eb',
    textAlign: 'center',
    marginBottom: 32,
  },
  buttonRow: {
    width: '100%',
    flexDirection: 'row',      
    justifyContent: 'space-between',
    gap: 16,
  },
  card: {
    flex: 1,                   
    paddingVertical: 40,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardMovies: {
    backgroundColor: '#1d4ed8',
  },
  cardTv: {
    backgroundColor: '#1d4ed8',
  },
  cardLabel: {
    color: '#f9fafb',
    fontSize: 20,
    fontWeight: '700',
  },
});
