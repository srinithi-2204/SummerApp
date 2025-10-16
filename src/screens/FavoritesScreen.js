import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {getFavorites, removeFavorite} from '../utils/storage';
import {updateFavorite, deleteFavorite} from '../services/weatherApi';

const FavoritesScreen = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      const savedFavorites = await getFavorites();
      setFavorites(savedFavorites);
    } catch (error) {
      console.error('Error loading favorites:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleUpdateFavorite = async (city) => {
    try {
      setUpdatingId(city.id);
      // PUT request simulation
      const updatedData = await updateFavorite(city);
      
      Alert.alert(
        'Updated!',
        `Weather data for ${city.name} has been refreshed.\nTemp: ${Math.round(
          updatedData.main.temp,
        )}°C\nUpdated at: ${new Date(
          updatedData.updatedAt,
        ).toLocaleTimeString()}`,
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to update weather data');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteFavorite = async (city) => {
    Alert.alert(
      'Remove Favorite',
      `Are you sure you want to remove ${city.name} from favorites?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
             
              await deleteFavorite(city.id);
              
             
              const updatedFavorites = await removeFavorite(city.id);
              setFavorites(updatedFavorites);
              
              Alert.alert(
                'Removed',
                `${city.name} has been removed from favorites`,
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to remove favorite');
            }
          },
        },
      ],
    );
  };

  const renderFavoriteItem = ({item}) => (
    <View style={styles.favoriteCard}>
      <View style={styles.cityInfo}>
        <Icon name="location" size={24} color="#1e40af" />
        <View style={styles.cityDetails}>
          <Text style={styles.cityName}>{item.name}</Text>
          <Text style={styles.countryName}>{item.country}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.updateButton}
          onPress={() => handleUpdateFavorite(item)}
          disabled={updatingId === item.id}>
          {updatingId === item.id ? (
            <ActivityIndicator size="small" color="#1e40af" />
          ) : (
            <>
              <Icon name="refresh" size={20} color="#1e40af" />
              <Text style={styles.updateText}>Update</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteFavorite(item)}>
          <Icon name="trash" size={20} color="#ef4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1e40af" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.apiInfo}>
        <Text style={styles.apiLabel}>API Methods: PUT & DELETE</Text>
        <Text style={styles.apiEndpoint}>
          PUT: Update favorite weather data
        </Text>
        <Text style={styles.apiEndpoint}>DELETE: Remove from favorites</Text>
      </View>

      {favorites.length === 0 ? (
        <View style={styles.emptyState}>
          <Icon name="heart-outline" size={80} color="#d1d5db" />
          <Text style={styles.emptyText}>No favorites yet</Text>
          <Text style={styles.emptySubtext}>
            Add cities to your favorites from the Home or Search screen
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.header}>
            <Text style={styles.headerText}>
              {favorites.length} Favorite{favorites.length !== 1 ? 's' : ''}
            </Text>
            <TouchableOpacity onPress={loadFavorites}>
              <Icon name="refresh" size={24} color="#1e40af" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={favorites}
            renderItem={renderFavoriteItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContainer}
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadFavorites();
            }}
          />
        </>
      )}

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <Icon name="refresh" size={18} color="#1e40af" />
          <Text style={styles.legendText}>PUT - Update weather data</Text>
        </View>
        <View style={styles.legendItem}>
          <Icon name="trash" size={18} color="#ef4444" />
          <Text style={styles.legendText}>DELETE - Remove favorite</Text>
        </View>
      </View>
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
    backgroundColor: '#f9fafb',
  },
  apiInfo: {
    backgroundColor: '#dbeafe',
    padding: 16,
    margin: 16,
    borderRadius: 8,
  },
  apiLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e40af',
  },
  apiEndpoint: {
    fontSize: 12,
    color: '#1f2937',
    marginTop: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  listContainer: {
    padding: 16,
  },
  favoriteCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cityDetails: {
    marginLeft: 12,
    flex: 1,
  },
  cityName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  countryName: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 12,
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dbeafe',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    flex: 1,
    marginRight: 8,
    justifyContent: 'center',
  },
  updateText: {
    color: '#1e40af',
    fontWeight: '600',
    marginLeft: 6,
    fontSize: 14,
  },
  deleteButton: {
    backgroundColor: '#fee2e2',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 48,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6b7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 8,
    textAlign: 'center',
  },
  legend: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendText: {
    marginLeft: 8,
    fontSize: 13,
    color: '#6b7280',
  },
});

export default FavoritesScreen; 