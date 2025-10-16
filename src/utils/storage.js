import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = '@summer_app_favorites';

export const saveFavorites = async (favorites) => {
  try {
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch (error) {
    console.error('Error saving favorites:', error);
  }
};

export const getFavorites = async () => {
  try {
    const favorites = await AsyncStorage.getItem(FAVORITES_KEY);
    return favorites ? JSON.parse(favorites) : [];
  } catch (error) {
    console.error('Error getting favorites:', error);
    return [];
  }
};

export const addFavorite = async (city) => {
  try {
    const favorites = await getFavorites();
    const newFavorites = [...favorites, city];
    await saveFavorites(newFavorites);
    return newFavorites;
  } catch (error) {
    console.error('Error adding favorite:', error);
  }
};

export const removeFavorite = async (cityId) => {
  try {
    const favorites = await getFavorites();
    const newFavorites = favorites.filter(fav => fav.id !== cityId);
    await saveFavorites(newFavorites);
    return newFavorites;
  } catch (error) {
    console.error('Error removing favorite:', error);
  }
};