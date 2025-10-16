import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ImageBackground, Image, ActivityIndicator } from 'react-native';
import { getCurrentWeather } from '../services/weatherApi';
import { weatherBackgrounds } from '../constants/weatherBackgrounds';
import { weatherIcons } from '../constants/weatherIcons';

const cities = ['London', 'New York', 'Tokyo', 'Paris', 'Sydney']; // multiple cities

const HomeScreen = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentCityIndex, setCurrentCityIndex] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const backgroundImages = Object.values(weatherBackgrounds);

  
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        setLoading(true);
        const city = cities[currentCityIndex];
        const data = await getCurrentWeather(city);
        setWeatherData(data);
      } catch (err) {
        setError(err.message || 'Error fetching weather');
      } finally {
        setLoading(false);
      }
    };
    fetchWeather();
  }, [currentCityIndex]);

  useEffect(() => {
    const cityInterval = setInterval(() => {
      setCurrentCityIndex((prev) => (prev + 1) % cities.length);
    }, 5000);
    return () => clearInterval(cityInterval);
  }, []);

  // rotate background every 2s
  useEffect(() => {
    const bgInterval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % backgroundImages.length);
    }, 2000);
    return () => clearInterval(bgInterval);
  }, []);

  if (loading || !weatherData) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1e40af" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  const weatherCondition = weatherData?.weather[0]?.main || 'Clear';
  const weatherIcon = weatherIcons[weatherCondition] || weatherIcons['Clear'];
  const backgroundImage = backgroundImages[currentImageIndex];

  return (
    <ImageBackground source={backgroundImage} style={styles.background}>
      <View style={styles.overlay}>
        <Image
          source={weatherIcon}
          style={{ width: 100, height: 100, tintColor: '#fff', marginBottom: 10 }}
        />
        <Text style={styles.city}>{weatherData?.name}</Text>
        <Text style={styles.temp}>{Math.round(weatherData?.main?.temp)}°C</Text>
        <Text style={styles.condition}>{weatherData?.weather[0]?.description}</Text>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: { flex: 1, resizeMode: 'cover' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
  city: { fontSize: 36, color: '#fff', fontWeight: 'bold' },
  temp: { fontSize: 28, color: '#fff', marginVertical: 8 },
  condition: { fontSize: 22, color: '#fff', fontStyle: 'italic' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: 'red', fontSize: 18 },
});

export default HomeScreen;
