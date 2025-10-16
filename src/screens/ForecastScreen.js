import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Image,
} from 'react-native';
import { getForecast } from '../services/weatherApi';
import { weatherIcons } from '../constants/weatherIcons'; // your custom icons

const ForecastScreen = () => {
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchForecast = async () => {
    try {
      setError(null);
      setLoading(true);
      const data = await getForecast('London');
      const dailyData = processForecastData(data.list);
      setForecast(dailyData);
    } catch (err) {
      setError(err.message || 'Failed to fetch forecast');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast();
  }, []);

  const processForecastData = (list) => {
    const daily = {};
    list.forEach(item => {
      const date = new Date(item.dt * 1000).toLocaleDateString();
      if (!daily[date]) {
        daily[date] = {
          date,
          temp: item.main.temp,
          tempMin: item.main.temp_min,
          tempMax: item.main.temp_max,
          description: item.weather[0].description,
          icon: item.weather[0].main,
          humidity: item.main.humidity,
          windSpeed: item.wind.speed,
        };
      }
    });
    return Object.values(daily);
  };

  const renderForecastItem = ({ item }) => {
    const iconSource = weatherIcons[item.icon] || weatherIcons.Clear;

    return (
      <View style={styles.forecastCard}>
        <View style={styles.dateSection}>
          <Text style={styles.dateText}>{item.date}</Text>
          <Text style={styles.descriptionText}>{item.description}</Text>
        </View>

        <View style={styles.weatherSection}>
          <Image
            source={iconSource}
            style={styles.weatherIcon}
            resizeMode="contain"
          />
          <View style={styles.tempSection}>
            <Text style={styles.tempText}>{Math.round(item.temp)}°C</Text>
            <Text style={styles.minMaxText}>
              {Math.round(item.tempMin)}° / {Math.round(item.tempMax)}°
            </Text>
          </View>
        </View>

        <View style={styles.detailsSection}>
          <View style={styles.detailItem}>
            <Text style={styles.detailText}>💧 {item.humidity}%</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailText}>💨 {item.windSpeed} m/s</Text>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1e40af" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchForecast}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={forecast}
        renderItem={renderForecastItem}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 16,
  },
  forecastCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dateSection: {
    marginBottom: 12,
  },
  dateText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  descriptionText: {
    fontSize: 14,
    color: '#6b7280',
    textTransform: 'capitalize',
    marginTop: 4,
  },
  weatherSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  weatherIcon: {
    width: 60,
    height: 60,
  },
  tempSection: {
    alignItems: 'flex-end',
  },
  tempText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  minMaxText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  detailsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 14,
    color: '#6b7280',
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    marginTop: 16,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#1e40af',
    borderRadius: 8,
  },
  retryText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ForecastScreen;
