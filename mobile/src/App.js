import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, Image,
  StyleSheet, StatusBar, ActivityIndicator, Alert,
  KeyboardAvoidingView, Platform
} from 'react-native';
import { NavigationContainer, useFocusEffect } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';

import api, {
  loginUser,
  registerUser,
  bookTrip,
  getMyBookings,
  cancelBooking,
  getMyTrips,
  searchGraphRoute
} from './src/services/api';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const C = {
  navy: '#050B20',
  blue: '#1769FF',
  lightBlue: '#172B52',
  background: '#070E22',
  white: '#F7FAFF',
  text: '#EAF1FF',
  muted: '#91A2C4',
  border: '#243657',
  green: '#2DD4A7',
  red: '#FF647C',
  surface: '#111D38',
  surfaceRaised: '#162544'
};

function Button({ title, onPress, secondary = false }) {
  return (
    <TouchableOpacity
      style={[styles.button, secondary && styles.secondaryButton]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Text style={[styles.buttonText, secondary && styles.secondaryText]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

function Field({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType }) {
  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || label}
        placeholderTextColor={C.muted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType || 'default'}
        autoCapitalize="none"
      />
    </View>
  );
}

function Header({ title, subtitle }) {
  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>{title}</Text>
      {!!subtitle && <Text style={styles.headerSubtitle}>{subtitle}</Text>}
    </View>
  );
}

function RideCard({ ride, onPress }) {
  return (
    <TouchableOpacity style={styles.rideCard} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.rideTop}>
        <View>
          <Text style={styles.city}>{ride.departure_city}</Text>
          <Text style={styles.rideTime}>
            {new Date(ride.departure_at).toLocaleString()}
          </Text>
        </View>
        <View style={styles.priceBadge}>
          <Text style={styles.priceText}>{Number(ride.price).toFixed(0)} DH</Text>
        </View>
      </View>

      <View style={styles.routeLine}>
        <View style={styles.dot} />
        <View style={styles.line} />
        <View style={[styles.dot, { backgroundColor: C.blue }]} />
      </View>

      <Text style={styles.city}>{ride.arrival_city}</Text>

      <View style={styles.cardFooter}>
        <Text style={styles.driverText}>
          Driver: {ride.driver_name || 'Tri9UNI member'}
        </Text>
        <Text style={styles.seatsText}>
          {ride.seats_available} seats
        </Text>
      </View>
    </TouchableOpacity>
  );
}

function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.welcome}>
      <Image source={require('./assets/icon.png')} style={styles.brandLogo} resizeMode="contain" />

      <Text style={styles.brand}>Tri9UNI</Text>
      <Text style={styles.welcomeTitle}>
        Your campus journey,{'\n'}made easier.
      </Text>
      <Text style={styles.welcomeDescription}>
        Share rides, meet students and travel smarter together.
      </Text>

      <View style={{ width: '100%', marginTop: 40 }}>
        <Button title="Get Started" onPress={() => navigation.navigate('Login')} />
        <Button
          title="Create an account"
          secondary
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </View>
  );
}

function LoginScreen({ navigation, signIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      return Alert.alert('Missing information', 'Enter your email and password.');
    }

    try {
      setLoading(true);
      const result = await loginUser(email.trim(), password);
      await signIn(result.user);
    } catch (error) {
      Alert.alert('Login failed', error.response?.data?.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.authContent}>
        <Text style={styles.authEmoji}>ðŸš˜</Text>
        <Text style={styles.authTitle}>Welcome back</Text>
        <Text style={styles.authSubtitle}>Sign in to your Tri9UNI account.</Text>

        <Field label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry />

        <Button
          title={loading ? 'Signing in...' : 'Sign In'}
          onPress={handleLogin}
        />

        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.linkText}>New here? Create an account</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function RegisterScreen({ navigation, signIn }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!fullName.trim() || !email.trim() || password.length < 8) {
      return Alert.alert('Check your information', 'Enter your name, email and a password of at least 8 characters.');
    }

    try {
      setLoading(true);
      const result = await registerUser({
        fullName: fullName.trim(),
        email: email.trim(),
        phone,
        password
      });
      await signIn(result.user);
    } catch (error) {
      Alert.alert('Registration failed', error.response?.data?.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.authContent}>
        <Text style={styles.authTitle}>Join Tri9UNI</Text>
        <Text style={styles.authSubtitle}>Create your student account.</Text>

        <Field label="Full name" value={fullName} onChangeText={setFullName} />
        <Field label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <Field label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Field label="Password (8 characters minimum)" value={password} onChangeText={setPassword} secureTextEntry />

        <Button title={loading ? 'Creating account...' : 'Create Account'} onPress={handleRegister} />

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.linkText}>Already have an account? Sign in</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function HomeScreen({ navigation }) {
  const [departure, setDeparture] = useState('');
  const [arrival, setArrival] = useState('');
  const [via, setVia] = useState('');
  const [rides, setRides] = useState([]);
  const [routeResult, setRouteResult] = useState(null);
  const [loading, setLoading] = useState(false);

  
const searchRides = async () => {
  if (!departure.trim() || !arrival.trim()) {
    return Alert.alert(
      'Missing information',
      'Please enter departure and destination cities.'
    );
  }

  try {
    setLoading(true);
    setRouteResult(null);
    setRides([]);

    if (via.trim()) {
      const result = await searchGraphRoute(
        departure.trim(),
        arrival.trim(),
        via.trim()
      );

      setRouteResult(result);
    } else {
      const response = await api.get('/trips', {
        params: {
          departure: departure.trim(),
          arrival: arrival.trim()
        }
      });

      setRides(response.data);
    }
  } catch (error) {
    Alert.alert(
      'Search failed',
      error.message || 'Could not load journeys.'
    );
  } finally {
    setLoading(false);
  }
};


  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <View style={styles.homeHero}>
        <Text style={styles.heroEyebrow}>TRI9UNI</Text>
        <Text style={styles.heroTitle}>Where are you{'\n'}heading today?</Text>
        <Text style={styles.heroSubtitle}>Find a ride. Share the journey.</Text>
      </View>

      
<View style={styles.searchBox}>
  <Field
    label="Leaving from"
    value={departure}
    onChangeText={setDeparture}
    placeholder="e.g. Casablanca"
  />

  <Field
    label="Intermediate city (optional)"
    value={via}
    onChangeText={setVia}
    placeholder="e.g. Mohammedia"
  />

  <Field
    label="Going to"
    value={arrival}
    onChangeText={setArrival}
    placeholder="e.g. Rabat"
  />

  <Button
    title={loading ? 'Searching...' : 'Search journeys'}
    onPress={searchRides}
  />
</View>


      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Available rides</Text>
        <Text style={styles.mutedText}>{rides.length} found</Text>
      </View>

      
{loading ? (
  <ActivityIndicator color={C.blue} size="large" />
) : routeResult ? (
  <View>
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>Your multi-stop journey</Text>
      <Text style={styles.mutedText}>
        {routeResult.hops} connections
      </Text>
    </View>

    <View style={styles.infoCard}>
      <Text style={styles.sectionTitle}>
        {routeResult.cities.join(' → ')}
      </Text>

      <Text style={styles.infoText}>
        Total connections: {routeResult.hops}
      </Text>

      <Text style={styles.infoText}>
        Estimated total: {routeResult.estimatedPrice != null
          ? `${Number(routeResult.estimatedPrice).toFixed(2)} DH`
          : 'Unavailable'}
      </Text>

      <Text style={styles.infoText}>
        Status: {routeResult.bookable ? 'Rides available' : 'Some legs have no available rides'}
      </Text>
    </View>

    {routeResult.legs.map((leg, index) => (
      <View key={`${leg.from}-${leg.to}-${index}`}>
        <Text style={styles.sectionTitle}>
          Leg {index + 1}: {leg.from} → {leg.to}
        </Text>

        {leg.rides.length === 0 ? (
          <Text style={styles.emptyText}>
            No available rides for this leg.
          </Text>
        ) : (
          leg.rides.map(ride => (
            <RideCard
              key={String(ride.id)}
              ride={ride}
              onPress={() =>
                navigation.navigate('RideDetails', { ride })
              }
            />
          ))
        )}
      </View>
    ))}
  </View>
) : (
  <View>
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>Available rides</Text>
      <Text style={styles.mutedText}>{rides.length} found</Text>
    </View>

    {rides.length === 0 ? (
      <Text style={styles.emptyText}>
        Search for a route to discover available rides.
      </Text>
    ) : (
      rides.map(ride => (
        <RideCard
          key={String(ride.id)}
          ride={ride}
          onPress={() =>
            navigation.navigate('RideDetails', { ride })
          }
        />
      ))
    )}
  </View>
)}

    </ScrollView>
  );
}

function RideDetailsScreen({ route }) {
  const { ride } = route.params;
  const [loading, setLoading] = useState(false);

  const reserve = async () => {
    try {
      setLoading(true);
      await bookTrip(ride.id);
      Alert.alert('Booking confirmed', 'Your seat has been reserved successfully.');
    } catch (error) {
      Alert.alert('Booking failed', error.response?.data?.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <Text style={styles.sectionTitle}>Your journey</Text>
      <RideCard ride={ride} onPress={() => {}} />
      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Ride information</Text>
        <Text style={styles.infoText}>Driver: {ride.driver_name || 'Tri9UNI member'}</Text>
        <Text style={styles.infoText}>Available seats: {ride.seats_available}</Text>
        <Text style={styles.infoText}>Price: {Number(ride.price).toFixed(2)} DH</Text>
      </View>
      <Button title={loading ? 'Reserving...' : 'Reserve my seat'} onPress={reserve} />
    </ScrollView>
  );
}


function PublishScreen() {
  const cities = [
    'Casablanca',
    'Rabat',
    'El Jadida',
    'Azemmour',
    'Berrechid',
    'Benslimane',
    'Mohammedia',
    'Marrakech',
    'FÃ¨s',
    'MeknÃ¨s',
    'Tanger',
    'Agadir'
  ];

  const prices = [30, 50, 80, 100, 120, 150, 200];
  const seatOptions = [1, 2, 3, 4, 5, 6];

  const [departureCity, setDepartureCity] = useState('');
  const [arrivalCity, setArrivalCity] = useState('');

  const [departureDate, setDepartureDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    date.setHours(9, 0, 0, 0);
    return date;
  });

  const [departureTime, setDepartureTime] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    date.setHours(9, 0, 0, 0);
    return date;
  });

  const [price, setPrice] = useState('80');
  const [seatsAvailable, setSeatsAvailable] = useState('3');

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const formatDate = (date) =>
    date.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

  const formatTime = (date) =>
    date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });

  const selectQuickDate = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setHours(
      departureTime.getHours(),
      departureTime.getMinutes(),
      0,
      0
    );
    setDepartureDate(date);
    setDepartureTime(date);
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');

    if (selectedDate) {
      const updated = new Date(selectedDate);
      updated.setHours(
        departureTime.getHours(),
        departureTime.getMinutes(),
        0,
        0
      );

      setDepartureDate(updated);
      setDepartureTime(updated);
    }
  };

  const onTimeChange = (event, selectedTime) => {
    setShowTimePicker(Platform.OS === 'ios');

    if (selectedTime) {
      const updated = new Date(departureDate);
      updated.setHours(
        selectedTime.getHours(),
        selectedTime.getMinutes(),
        0,
        0
      );

      setDepartureTime(updated);
      setDepartureDate(updated);
    }
  };

  const selectCity = (city, type) => {
    if (type === 'departure') {
      setDepartureCity(city);
    } else {
      setArrivalCity(city);
    }
  };

  const publish = async () => {
    if (!departureCity.trim() || !arrivalCity.trim()) {
      return Alert.alert(
        'Missing information',
        'Please choose departure and arrival cities.'
      );
    }

    if (
      departureCity.trim().toLowerCase() ===
      arrivalCity.trim().toLowerCase()
    ) {
      return Alert.alert(
        'Invalid route',
        'Departure and arrival cities must be different.'
      );
    }

    const finalDate = new Date(departureDate);
    finalDate.setHours(
      departureTime.getHours(),
      departureTime.getMinutes(),
      0,
      0
    );

    if (finalDate <= new Date()) {
      return Alert.alert(
        'Invalid departure',
        'Please choose a future date and time.'
      );
    }

    const parsedPrice = Number(price);
    const parsedSeats = Number(seatsAvailable);

    if (
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0 ||
      !Number.isInteger(parsedSeats) ||
      parsedSeats < 1 ||
      parsedSeats > 6
    ) {
      return Alert.alert(
        'Invalid information',
        'Check the price and number of seats.'
      );
    }

    try {
      setLoading(true);

      await api.post('/trips', {
        departureCity: departureCity.trim(),
        arrivalCity: arrivalCity.trim(),
        departureAt: finalDate.toISOString(),
        price: parsedPrice,
        seatsAvailable: parsedSeats
      });

      Alert.alert(
        'Ride published!',
        `${departureCity} â†’ ${arrivalCity}\n` +
        `${formatDate(finalDate)} at ${formatTime(finalDate)}\n` +
        `${parsedPrice} DH Â· ${parsedSeats} seats`
      );

      setDepartureCity('');
      setArrivalCity('');
      setPrice('80');
      setSeatsAvailable('3');

    } catch (error) {
      Alert.alert(
        'Publication failed',
        error.response?.data?.message ||
        error.message ||
        'Could not publish your ride.'
      );
    } finally {
      setLoading(false);
    }
  };

  const Suggestion = ({ value, selected, onPress }) => (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingVertical: 10,
        paddingHorizontal: 15,
        marginRight: 8,
        marginBottom: 8,
        borderRadius: 20,
        backgroundColor: selected ? C.blue : C.lightBlue
      }}
    >
      <Text
        style={{
          color: selected ? C.white : C.navy,
          fontWeight: '600'
        }}
      >
        {value}
      </Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      keyboardShouldPersistTaps="handled"
    >
      <Header
        title="Publish a ride"
        subtitle="Choose your route, date and departure time."
      />

      <View style={styles.formCard}>

        <Text style={styles.fieldLabel}>Departure city</Text>

        <Field
          label="Departure city"
          value={departureCity}
          onChangeText={setDepartureCity}
          placeholder="Choose or type a city"
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {cities.map(city => (
            <Suggestion
              key={`departure-${city}`}
              value={city}
              selected={departureCity === city}
              onPress={() => selectCity(city, 'departure')}
            />
          ))}
        </ScrollView>

        <Text style={styles.fieldLabel}>Arrival city</Text>

        <Field
          label="Arrival city"
          value={arrivalCity}
          onChangeText={setArrivalCity}
          placeholder="Choose or type a destination"
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {cities
            .filter(city => city !== departureCity)
            .map(city => (
              <Suggestion
                key={`arrival-${city}`}
                value={city}
                selected={arrivalCity === city}
                onPress={() => selectCity(city, 'arrival')}
              />
            ))}
        </ScrollView>

        <View style={{ marginTop: 15 }}>
          <Text style={styles.fieldLabel}>Departure date</Text>

          <TouchableOpacity
            onPress={() => setShowDatePicker(true)}
            style={[styles.input, { justifyContent: 'center' }]}
          >
            <Text style={{ color: C.text, fontSize: 15 }}>
              ðŸ“…  {formatDate(departureDate)}
            </Text>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
            <Suggestion
              value="Tomorrow"
              selected={false}
              onPress={() => selectQuickDate(1)}
            />
            <Suggestion
              value="In 2 days"
              selected={false}
              onPress={() => selectQuickDate(2)}
            />
            <Suggestion
              value="In 3 days"
              selected={false}
              onPress={() => selectQuickDate(3)}
            />
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={departureDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              minimumDate={new Date()}
              onChange={onDateChange}
            />
          )}
        </View>

        <View style={{ marginTop: 15 }}>
          <Text style={styles.fieldLabel}>Departure time</Text>

          <TouchableOpacity
            onPress={() => setShowTimePicker(true)}
            style={[styles.input, { justifyContent: 'center' }]}
          >
            <Text style={{ color: C.text, fontSize: 15 }}>
              ðŸ•’  {formatTime(departureTime)}
            </Text>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
            {['07:00', '08:00', '09:00', '10:00', '12:00', '14:00', '17:00', '18:00'].map(time => (
              <Suggestion
                key={time}
                value={time}
                selected={formatTime(departureTime) === time}
                onPress={() => {
                  const [hours, minutes] = time.split(':').map(Number);
                  const updated = new Date(departureDate);
                  updated.setHours(hours, minutes, 0, 0);
                  setDepartureTime(updated);
                  setDepartureDate(updated);
                }}
              />
            ))}
          </View>

          {showTimePicker && (
            <DateTimePicker
              value={departureTime}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onTimeChange}
            />
          )}
        </View>

        <View style={{ marginTop: 15 }}>
          <Text style={styles.fieldLabel}>Price (DH)</Text>

          <Field
            label="Price"
            value={price}
            onChangeText={setPrice}
            keyboardType="decimal-pad"
            placeholder="Enter your price"
          />

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
            {prices.map(amount => (
              <Suggestion
                key={amount}
                value={`${amount} DH`}
                selected={price === String(amount)}
                onPress={() => setPrice(String(amount))}
              />
            ))}
          </View>
        </View>

        <View style={{ marginTop: 15 }}>
          <Text style={styles.fieldLabel}>Available seats</Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
            {seatOptions.map(number => (
              <Suggestion
                key={number}
                value={`${number} ${number === 1 ? 'seat' : 'seats'}`}
                selected={seatsAvailable === String(number)}
                onPress={() => setSeatsAvailable(String(number))}
              />
            ))}
          </View>
        </View>

        <View style={{
          backgroundColor: C.lightBlue,
          padding: 15,
          borderRadius: 12,
          marginTop: 20,
          marginBottom: 15
        }}>
          <Text style={{ fontWeight: '700', color: C.navy, marginBottom: 6 }}>
            Your ride summary
          </Text>
          <Text style={{ color: C.text }}>
            {departureCity || 'Departure'} â†’ {arrivalCity || 'Destination'}
          </Text>
          <Text style={{ color: C.text }}>
            {formatDate(departureDate)} Â· {formatTime(departureTime)}
          </Text>
          <Text style={{ color: C.text }}>
            {price || '0'} DH Â· {seatsAvailable} seats
          </Text>
        </View>

        <Button
          title={loading ? 'Publishing...' : 'Publish my ride'}
          onPress={publish}
        />

      </View>
    </ScrollView>
  );
}


function MyTripsScreen() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setError('');
      const data = await getMyTrips();
      setTrips(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your rides.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const fetchTrips = async () => {
        try {
          setLoading(true);
          setError('');
          const data = await getMyTrips();
          if (active) setTrips(data);
        } catch (err) {
          if (active) setError(err.response?.data?.message || 'Unable to load rides.');
        } finally {
          if (active) setLoading(false);
        }
      };

      fetchTrips();
      return () => { active = false; };
    }, [])
  );

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <Header title="My published rides" subtitle="Manage the journeys you offer." />

      {loading ? <ActivityIndicator color={C.blue} size="large" /> :
        error ? <Text style={styles.emptyText}>{error}</Text> :
        trips.length === 0 ? <Text style={styles.emptyText}>You haven't published any rides yet.</Text> :
        trips.map(trip => (
          <RideCard
            key={String(trip.id)}
            ride={trip}
            onPress={() => Alert.alert('Ride', `${trip.departure_city} to ${trip.arrival_city}`)}
          />
        ))
      }
    </ScrollView>
  );
}

function ReservationsScreen() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const fetchBookings = async () => {
        try {
          setLoading(true);
          setError('');
          const data = await getMyBookings();
          if (active) setBookings(data);
        } catch (err) {
          if (active) setError(err.response?.data?.message || 'Unable to load reservations.');
        } finally {
          if (active) setLoading(false);
        }
      };

      fetchBookings();
      return () => { active = false; };
    }, [])
  );

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <Header title="My reservations" subtitle="Your upcoming shared journeys." />

      {loading ? <ActivityIndicator color={C.blue} size="large" /> :
        error ? <Text style={styles.emptyText}>{error}</Text> :
        bookings.length === 0 ? <Text style={styles.emptyText}>You have no reservations yet.</Text> :
        bookings.map(item => (
          <View key={String(item.booking_id)} style={styles.rideCard}>
            <Text style={styles.city}>{item.departure_city} â†’ {item.arrival_city}</Text>
            <Text style={styles.rideTime}>{new Date(item.departure_at).toLocaleString()}</Text>
            <Text style={styles.priceText}>{Number(item.price).toFixed(2)} DH</Text>
            <Text style={styles.driverText}>Driver: {item.driver_name}</Text>
            <Text style={styles.seatsText}>Status: {item.status}</Text>
            {item.status === 'confirmed' && new Date(item.departure_at) > new Date() && (
              <Button title="Cancel reservation" secondary onPress={() => {
                Alert.alert('Cancel reservation', 'Are you sure you want to cancel this booking?', [
                  { text: 'Keep it', style: 'cancel' },
                  { text: 'Cancel booking', style: 'destructive', onPress: async () => {
                    try {
                      await cancelBooking(item.booking_id);
                      setBookings(current => current.map(booking => booking.booking_id === item.booking_id ? { ...booking, status: 'cancelled' } : booking));
                      Alert.alert('Cancelled', 'Your seat has been released.');
                    } catch (err) {
                      Alert.alert('Cancellation failed', err.response?.data?.message || 'Please try again.');
                    }
                  }}
                ]);
              }} />
            )}
          </View>
        ))
      }
    </ScrollView>
  );
}

function ProfileScreen({ user, signOut }) {
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <View style={styles.profileHero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.full_name || user?.fullName || 'U').charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.profileName}>{user?.full_name || user?.fullName || 'Tri9UNI User'}</Text>
        <Text style={styles.profileEmail}>{user?.email || ''}</Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Account information</Text>
        <Text style={styles.infoText}>Name: {user?.full_name || user?.fullName || 'â€”'}</Text>
        <Text style={styles.infoText}>Email: {user?.email || 'â€”'}</Text>
      </View>

      <Button title="Log out" secondary onPress={signOut} />
    </ScrollView>
  );
}

function MainTabs({ user, signOut }) {
  const tabOptions = ({ route }) => ({
    headerShown: false,
    tabBarActiveTintColor: C.blue,
    tabBarInactiveTintColor: C.muted,
    tabBarStyle: styles.tabBar,
    tabBarLabelStyle: styles.tabLabel,
    tabBarIcon: () => {
      const icons = {
        Home: 'âŒ‚',
        Publish: '+',
        'My Trips': 'â–¤',
        Reservations: 'â—·',
        Profile: 'â—‹'
      };
      return <Text style={{ fontSize: 21, color: C.blue }}>{icons[route.name]}</Text>;
    }
  });

  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Publish" component={PublishScreen} />
      <Tab.Screen name="My Trips" component={MyTripsScreen} />
      <Tab.Screen name="Reservations" component={ReservationsScreen} />
      <Tab.Screen name="Profile">
        {props => <ProfileScreen {...props} user={user} signOut={signOut} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const restore = async () => {
      try {
        const token = await AsyncStorage.getItem('campusride_token');
        const savedUser = await AsyncStorage.getItem('campusride_user');
        if (token && savedUser) setUser(JSON.parse(savedUser));
      } catch (error) {
        console.log('Session restore failed:', error.message);
      } finally {
        setChecking(false);
      }
    };

    restore();
  }, []);

  const signIn = async (userData) => {
    await AsyncStorage.setItem('campusride_user', JSON.stringify(userData));
    setUser(userData);
  };

  const signOut = async () => {
    await AsyncStorage.removeItem('campusride_user');
    await AsyncStorage.removeItem('campusride_token');
    setUser(null);
  };

  if (checking) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={C.blue} />
        <Text style={styles.loadingText}>Loading Tri9UNI...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor={C.navy} />
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: C.navy },
          headerTintColor: C.white,
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: C.background }
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="Tri9UNI">
              {() => <MainTabs user={user} signOut={signOut} />}
            </Stack.Screen>
            <Stack.Screen name="RideDetails" component={RideDetailsScreen} options={{ title: 'Ride details' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Login">
              {props => <LoginScreen {...props} signIn={signIn} />}
            </Stack.Screen>
            <Stack.Screen name="Register">
              {props => <RegisterScreen {...props} signIn={signIn} />}
            </Stack.Screen>
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.background },
  pageContent: { padding: 20, paddingBottom: 40 },
  welcome: { flex: 1, backgroundColor: C.navy, justifyContent: 'center', alignItems: 'center', padding: 28 },
  brandLogo: { width: 184, height: 184, marginBottom: 8 },
  logoCircle: { width: 82, height: 82, borderRadius: 26, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 42, fontWeight: '900', color: C.white },
  brand: { color: C.white, fontSize: 22, fontWeight: '800', marginTop: 18 },
  welcomeTitle: { color: C.white, fontSize: 38, fontWeight: '900', textAlign: 'center', marginTop: 48, lineHeight: 46 },
  welcomeDescription: { color: '#C0CAE5', textAlign: 'center', fontSize: 15, lineHeight: 24, marginTop: 15 },
  button: { backgroundColor: C.blue, padding: 17, borderRadius: 16, alignItems: 'center', marginTop: 15 },
  buttonText: { color: C.white, fontWeight: '800', fontSize: 15 },
  secondaryButton: { backgroundColor: '#14284B', borderWidth: 1, borderColor: '#2B4A7C' },
  secondaryText: { color: '#8DB7FF' },
  authContent: { flexGrow: 1, padding: 25, justifyContent: 'center' },
  authEmoji: { fontSize: 40, marginBottom: 20 },
  authTitle: { color: C.white, fontSize: 30, fontWeight: '900' },
  authSubtitle: { color: C.muted, fontSize: 14, marginTop: 8, marginBottom: 25 },
  fieldContainer: { marginBottom: 16 },
  fieldLabel: { fontWeight: '700', color: C.white, fontSize: 13, marginBottom: 8 },
  input: { backgroundColor: C.surfaceRaised, borderWidth: 1, borderColor: C.border, borderRadius: 14, padding: 15, color: C.white, fontSize: 15 },
  linkText: { textAlign: 'center', color: C.blue, fontWeight: '700', marginTop: 25 },
  header: { marginBottom: 22 },
  headerTitle: { fontSize: 28, fontWeight: '900', color: C.white },
  headerSubtitle: { color: C.muted, marginTop: 7, fontSize: 14 },
  homeHero: { backgroundColor: C.navy, borderRadius: 24, padding: 24, marginBottom: 20 },
  heroEyebrow: { color: '#AFC0FF', fontSize: 11, letterSpacing: 3, fontWeight: '900' },
  heroTitle: { color: C.white, fontSize: 31, fontWeight: '900', lineHeight: 39, marginTop: 15 },
  heroSubtitle: { color: '#C0CAE5', marginTop: 12 },
  searchBox: { backgroundColor: C.surface, borderRadius: 22, padding: 18, marginBottom: 25, borderWidth: 1, borderColor: C.border, elevation: 3 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { color: C.white, fontWeight: '900', fontSize: 20 },
  mutedText: { color: C.muted },
  rideCard: { backgroundColor: C.surface, borderRadius: 20, padding: 18, marginBottom: 15, borderWidth: 1, borderColor: C.border, elevation: 2 },
  rideTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  city: { color: C.white, fontWeight: '900', fontSize: 17 },
  rideTime: { color: C.muted, fontSize: 12, marginTop: 5 },
  priceBadge: { backgroundColor: '#142B55', padding: 10, borderRadius: 12 },
  priceText: { color: C.blue, fontWeight: '900', fontSize: 16 },
  routeLine: { flexDirection: 'row', alignItems: 'center', marginVertical: 12, paddingLeft: 4 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: C.green },
  line: { width: 2, height: 25, backgroundColor: C.border, marginLeft: 3 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 12 },
  driverText: { color: C.muted, fontSize: 12 },
  seatsText: { color: C.green, fontWeight: '800', fontSize: 12 },
  emptyText: { textAlign: 'center', color: C.muted, padding: 25, lineHeight: 22 },
  formCard: { backgroundColor: C.surface, padding: 18, borderRadius: 20, borderWidth: 1, borderColor: C.border },
  infoCard: { backgroundColor: C.surface, padding: 20, borderRadius: 20, marginVertical: 18, borderWidth: 1, borderColor: C.border },
  infoText: { color: C.text, marginTop: 13, fontSize: 14 },
  profileHero: { backgroundColor: C.navy, padding: 30, borderRadius: 24, alignItems: 'center' },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: C.blue, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: C.white, fontSize: 34, fontWeight: '900' },
  profileName: { color: C.white, fontWeight: '900', fontSize: 21, marginTop: 15 },
  profileEmail: { color: '#C0CAE5', marginTop: 6 },
  tabBar: { height: 65, paddingBottom: 7, paddingTop: 7, borderTopColor: C.border, backgroundColor: C.navy },
  tabLabel: { fontSize: 10, fontWeight: '700' },
  loadingScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.background },
  loadingText: { color: C.muted, marginTop: 15 }
});
