import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  ImageBackground,
  Image,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { searchCities } from '../services/weatherApi';
import { addFavorite } from '../utils/storage';
import { weatherIcons } from '../constants/weatherIcons';

const SearchScreen = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]); // last 5 searches
  const [isCelsius, setIsCelsius] = useState(true);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleSearch = async (query) => {
    const city = query || searchQuery;
    if (!city.trim()) {
      setError('Please enter a city name');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await searchCities(city);
      if (data.cod && data.cod !== 200) {
        throw new Error(data.message || 'City not found');
      }
      setSearchResult(data);
      updateHistory(data.name);
    } catch (err) {
      setError(err.message || 'City not found');
      setSearchResult(null);
    } finally {
      setLoading(false);
    }
  };

  const updateHistory = (city) => {
    setHistory((prev) => {
      const newHistory = [city, ...prev.filter((c) => c !== city)];
      return newHistory.slice(0, 5); // keep only last 5
    });
  };

  const handleAddToFavorites = async () => {
    if (searchResult) {
      await addFavorite({
        id: searchResult.id,
        name: searchResult.name,
        country: searchResult.sys.country,
      });
      Alert.alert('Success', 'Added to favorites!');
    }
  };

  const toggleUnit = () => setIsCelsius((prev) => !prev);

  const convertTemp = (temp) => (isCelsius ? temp : temp * 9/5 + 32);

  const getWeatherImage = (condition) => weatherIcons[condition] || weatherIcons['Clear'];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.apiInfo}>
        <Text style={styles.apiLabel}>API Method: POST (Pattern)</Text>
        <Text style={styles.apiEndpoint}>Endpoint: /weather (with search query)</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Icon name="search" size={20} color="#6b7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search city name..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => handleSearch()}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="close-circle" size={20} color="#6b7280" />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={styles.searchButton}
          onPress={() => handleSearch()}
          disabled={loading}
        >
          {loading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.searchButtonText}>Search</Text>}
        </TouchableOpacity>

        {/* Last 5 Searches */}
        {history.length > 0 && (
          <View style={styles.historyContainer}>
            {history.map((city, index) => (
              <TouchableOpacity key={index} onPress={() => handleSearch(city)}>
                <Text style={styles.historyItem}>{city}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Toggle Unit */}
      <View style={styles.unitToggleContainer}>
        <Text style={{ color: '#1f2937' }}>Unit:</Text>
        <TouchableOpacity onPress={toggleUnit} style={styles.unitButton}>
          <Text style={styles.unitButtonText}>{isCelsius ? '°C' : '°F'}</Text>
        </TouchableOpacity>
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={24} color="#ef4444" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {searchResult && (
        <ImageBackground
          source={getWeatherImage(searchResult.weather[0].main)}
          style={styles.resultCard}
          imageStyle={{ borderRadius: 16, opacity: 0.2 }}
        >
          <View style={{ zIndex: 2 }}>
            <View style={styles.resultHeader}>
              <View>
                <Text style={styles.cityName}>
                  {searchResult.name}, {searchResult.sys.country}
                </Text>
                <Text style={styles.coordinates}>
                  Lat: {searchResult.coord.lat.toFixed(2)}, Lon: {searchResult.coord.lon.toFixed(2)}
                </Text>
              </View>
              <TouchableOpacity onPress={handleAddToFavorites}>
                <Icon name="heart" size={28} color="#ef4444" />
              </TouchableOpacity>
            </View>

            <View style={styles.mainWeather}>
              <Image
                source={getWeatherImage(searchResult.weather[0].main)}
                style={{ width: 80, height: 80 }}
              />
              <Text style={styles.temperature}>
                {Math.round(convertTemp(searchResult.main.temp))}°{isCelsius ? 'C' : 'F'}
              </Text>
              <Text style={styles.description}>{searchResult.weather[0].description}</Text>
            </View>
          </View>
        </ImageBackground>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  apiInfo: { backgroundColor: '#dbeafe', padding: 16, margin: 16, borderRadius: 8 },
  apiLabel: { fontSize: 14, fontWeight: 'bold', color: '#1e40af' },
  apiEndpoint: { fontSize: 12, color: '#1f2937', marginTop: 4 },
  searchContainer: { padding: 16 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12,
    marginBottom: 12, elevation: 3,
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 16, color: '#1f2937' },
  searchButton: { backgroundColor: '#1e40af', paddingVertical: 14, borderRadius: 12, alignItems: 'center', elevation: 3, marginBottom: 8 },
  searchButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  historyContainer: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  historyItem: { marginRight: 12, marginBottom: 8, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#e0e7ff', borderRadius: 16, color: '#1e40af' },
  unitToggleContainer: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 12 },
  unitButton: { marginLeft: 8, backgroundColor: '#1e40af', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  unitButtonText: { color: '#fff', fontWeight: 'bold' },
  errorContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fee2e2', padding: 16, marginHorizontal: 16, borderRadius: 8, marginBottom: 16 },
  errorText: { color: '#ef4444', fontSize: 14, marginLeft: 8, flex: 1 },
  resultCard: { margin: 16, borderRadius: 16, padding: 20, elevation: 5 },
  resultHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  cityName: { fontSize: 24, fontWeight: 'bold', color: '#1f2937' },
  coordinates: { fontSize: 12, color: '#6b7280', marginTop: 4 },
  mainWeather: { alignItems: 'center', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  temperature: { fontSize: 56, fontWeight: 'bold', color: '#1f2937', marginTop: 10 },
  description: { fontSize: 18, color: '#6b7280', textTransform: 'capitalize', marginTop: 5 },
});

export default SearchScreen;
