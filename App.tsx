import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import APIResult from './data/WeatherAPIResult';
import WeatherCard from './components/WeatherCard';

export default function App() {
  const [result, setResult] = useState<APIResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [city, setCity] = useState('');
  const API_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;

  const fetchData = async (targetCity: string | null) => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();
    setLoading(true);
    setError(null);

    let lat: number | null = null;
    let lon: number | null = null;

    if (!targetCity) {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission denied');
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      lat = location.coords.latitude;
      lon = location.coords.longitude;
    }

    const cityQuery = `https://api.openweathermap.org/data/2.5/weather?q=${targetCity}&appid=${API_KEY}`;
    const locationQuery = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}`;

    try {
      const response = await fetch(targetCity ? cityQuery : locationQuery, {
        signal: abortControllerRef.current?.signal
      });
      const data = await response.json();
      if (!response.ok) {
        setResult(null);
        setError(data.message || 'Invalid location');
        return;
      }
      setResult(data);
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('Fetch aborted');
        return;
      }
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      console.error('Error fetching data:', error);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Weather App</Text>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Enter city name"
          placeholderTextColor="#999"
          onChangeText={(text) => setCity(text)}
          maxLength={50}
        />

        <TouchableOpacity style={styles.button} onPress={() => fetchData(city)}>
          <Text style={styles.buttonText}>Search</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={() => fetchData(null)} activeOpacity={0.8} style={styles.locationButton} >
        <Text style={styles.locationIcon}>📍</Text>
        <Text style={styles.locationText}>Use my location</Text>
      </TouchableOpacity>

      {loading && <ActivityIndicator size="large" color="#007AFF" />}
      {error && <Text style={styles.errorText}>{error}</Text>}

      {result && !error && (
        <WeatherCard result={result} />
      )}

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F4F8',
    paddingHorizontal: 20,
    paddingTop: 60,
  },

  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 24,
    textAlign: 'center',
    color: '#111',
  },

  searchRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },

  input: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    fontSize: 16,
    marginRight: 10,
  },

  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    justifyContent: 'center',
    borderRadius: 12,
  },

  buttonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 16,
  },

  errorText: {
    color: '#D00',
    textAlign: 'center',
    marginVertical: 10,
  },

  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: '#007AFF',
    borderWidth: 1,
    borderColor: '#007AFF',
  },

  locationIcon: {
    fontSize: 18,
    marginRight: 8,
  },

  locationText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});