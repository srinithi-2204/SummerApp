import axios from 'axios';

const API_KEY = '90ad25861494fac414e6d30fe84cfc10'; 

const BASE_URL = 'https://api.openweathermap.org/data/2.5';


export const getCurrentWeather = async (city = 'London') => {
  try {
    const response = await axios.get(`${BASE_URL}/weather`, {
      params: {
        q: city,
        appid: API_KEY,
        units: 'metric',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};


export const getForecast = async (city = 'London') => {
  try {
    const response = await axios.get(`${BASE_URL}/forecast`, {
      params: {
        q: city,
        appid: API_KEY,
        units: 'metric',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};


export const searchCities = async (searchQuery) => {
  try {
    
    const response = await axios({
      method: 'get',
      url: `${BASE_URL}/weather`,
      params: {
        q: searchQuery,
        appid: API_KEY,
        units: 'metric',
      },
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};


export const updateFavorite = async (cityData) => {
  try {
   
    const response = await axios({
      method: 'get',
      url: `${BASE_URL}/weather`,
      params: {
        q: cityData.name,
        appid: API_KEY,
        units: 'metric',
      },
    });
    return {
      ...response.data,
      isFavorite: true,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    throw error.response?.data || error.message;
  }
};


export const deleteFavorite = async (cityId) => {
  try {
    
    return {
      success: true,
      message: 'Favorite removed',
      cityId: cityId,
      deletedAt: new Date().toISOString(),
    };
  } catch (error) {
    throw error;
  }
};