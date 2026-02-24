import { StyleSheet, Text, View } from 'react-native';
import APIResult from '../data/WeatherAPIResult';

export default function WeatherCard({ result }: { result: APIResult }) {

    return(<View style={styles.card}>
            <Text style={styles.cityName}>{result.name}</Text>
    
            <Text style={styles.temp}>
              {Math.round(result.main.temp - 273.15)}°C
            </Text>
    
            <Text style={styles.description}>
              {result.weather[0].description}
            </Text>
    
            <View style={styles.detailsRow}>
              <Text style={styles.detail}>Feels: {Math.round(result.main.feels_like - 273.15)}°C</Text>
              <Text style={styles.detail}>Humidity: {result.main.humidity}%</Text>
              <Text style={styles.detail}>Wind: {result.wind.speed} m/s</Text>
            </View>
          </View>
          );
        }

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginTop: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },

  cityName: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 8,
  },

  temp: {
    fontSize: 48,
    fontWeight: '700',
    marginBottom: 6,
  },

  description: {
    fontSize: 16,
    color: '#555',
    marginBottom: 14,
    textTransform: 'capitalize',
  },

  detailsRow: {
    gap: 6,
  },

  detail: {
    fontSize: 14,
    color: '#333',
  },

 
});