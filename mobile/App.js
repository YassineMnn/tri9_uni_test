import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useState, useEffect, useCallback } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';

import {
  NavigationContainer,
  useFocusEffect
} from '@react-navigation/native';

import {
  createNativeStackNavigator
} from '@react-navigation/native-stack';

import {
  createBottomTabNavigator
} from '@react-navigation/bottom-tabs';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

import api, {
  loginUser,
  registerUser,
  bookTrip,
  getMyBookings,
  cancelBooking,
  getMyTrips,
  getProfile,
  updateProfile,
  getUserReviews,
  createTripReview
} from './src/services/api';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ==============================
// COLORS
// ==============================

const C = {
  navy: '#0A1224',
  blue: '#1D66E0',
  accent: '#7FB0FF',
  lightBlue: '#1A2747',
  background: '#0A1224',
  white: '#F2F6FF',
  text: '#F2F6FF',
  muted: '#9FB0D0',
  border: '#263659',
  green: '#34D399',
  greenSoft: '#10342E',
  red: '#FF647C',
  gold: '#FBBF24',
  card: '#121D36',
  surface: '#1A2747'
};

// ==============================
// BUTTON COMPONENT
// ==============================

// ==============================
// BUTTON COMPONENT
// ==============================

function Button({
  title,
  onPress,
  secondary = false,
  disabled = false
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.button,
        {
          minHeight: 54,
          justifyContent: 'center',
          borderRadius: 16,
          borderColor: C.blue,
          elevation: 0
        },
        secondary && styles.secondaryButton,
        disabled && { opacity: 0.65 }
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          {
            color: C.white,
            fontSize: 16,
            fontWeight: '700',
            textAlign: 'center'
          }
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

// ==============================
// INPUT COMPONENT
// ==============================

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>
        {label}
      </Text>

      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || label}
        placeholderTextColor={C.muted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType || 'default'}
        autoCapitalize="none"
        selectionColor={C.blue}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          {
            backgroundColor: C.surface,
            fontSize: 16,
            minHeight: 52,
            borderColor: focused ? C.blue : C.border
          }
        ]}
      />
    </View>
  );
}

// ==============================
// HEADER COMPONENT
// ==============================

function Header({ title, subtitle }) {
  return (
    <View style={styles.header}>
      <Text
        accessibilityRole="header"
        style={[
          styles.headerTitle,
          {
            fontWeight: '800',
            letterSpacing: -0.6
          }
        ]}
      >
        {title}
      </Text>

      {!!subtitle && (
        <Text
          style={[
            styles.headerSubtitle,
            {
              fontSize: 15,
              lineHeight: 22
            }
          ]}
        >
          {subtitle}
        </Text>
      )}
    </View>
  );
}

// ==============================
// SUGGESTION COMPONENT
// ==============================

function Suggestion({ value, selected, onPress }) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ selected }}
      activeOpacity={0.8}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 44,
        paddingHorizontal: 14,
        paddingVertical: 9,
        marginRight: 8,
        marginBottom: 8,
        borderRadius: 22,
        borderWidth: 1,
        backgroundColor: selected ? C.blue : C.surface,
        borderColor: selected ? C.blue : C.border
      }}
    >
      {selected && (
        <Ionicons
          name="checkmark"
          size={16}
          color={C.white}
          style={{ marginRight: 5 }}
        />
      )}

      <Text
        style={{
          color: C.white,
          fontWeight: '700',
          fontSize: 14
        }}
      >
        {value}
      </Text>
    </TouchableOpacity>
  );
}

// ==============================
// RIDE CARD COMPONENT
// ==============================
function RideCard({
  ride,
  onPress,
  isFavorite = false,
  onToggleFavorite,
  compact = false
}) {
  const date = new Date(ride.departure_at);
  const seats = Number(ride.seats_available);

  const time = date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit'
  });

  const day = date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });

  const driver = ride.driver_name || 'Tri9UNI member';

  const seatsLabel =
    seats > 0 ? `${seats} ${seats === 1 ? 'seat' : 'seats'}` : 'Full';

  const seatsPill = (
    <View style={[styles.pill, seats <= 0 && { backgroundColor: C.surface }]}>
      <Text style={[styles.pillText, seats <= 0 && { color: C.red }]}>
        {seatsLabel}
      </Text>
    </View>
  );

  if (compact) {
    return (
      <TouchableOpacity
        accessibilityRole="button"
        activeOpacity={0.85}
        onPress={onPress}
        style={[styles.rideCard, styles.row, { gap: 14 }]}
      >
        <View style={styles.dateBlock}>
          <Text style={styles.dateDay}>{date.getDate()}</Text>
          <Text style={styles.mutedText}>
            {date.toLocaleDateString('en-GB', { month: 'short' })}
          </Text>
        </View>

        <View style={{ flex: 1, gap: 6 }}>
          <Text style={styles.city}>
            {ride.departure_city} → {ride.arrival_city}
          </Text>
          <Text style={styles.mutedText}>
            {time} · {Number(ride.price)} DH
          </Text>
          {seatsPill}
        </View>

        <Ionicons name="chevron-forward" size={20} color={C.muted} />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      accessibilityRole="button"
      activeOpacity={0.85}
      onPress={onPress}
      style={styles.rideCard}
    >
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <View>
          <Text style={styles.bigTime}>{time}</Text>
          <Text style={styles.mutedText}>{day}</Text>
        </View>

        <View style={[styles.row, { gap: 10 }]}>
          <Text style={styles.bigPrice}>{Number(ride.price)} DH</Text>

          {onToggleFavorite && (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={
                isFavorite ? 'Remove from favourites' : 'Add to favourites'
              }
              onPress={onToggleFavorite}
              style={styles.heart}
            >
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={22}
                color={isFavorite ? C.red : C.muted}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Text style={[styles.city, { marginTop: 14 }]}>
        {ride.departure_city} → {ride.arrival_city}
      </Text>

      <View style={styles.cardFooter}>
        <View style={[styles.row, { gap: 8, flexShrink: 1 }]}>
          <View style={styles.miniAvatar}>
            <Text style={styles.miniAvatarText}>
              {driver.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={{ color: C.white, flexShrink: 1 }}>{driver}</Text>
        </View>

        {seatsPill}
      </View>
    </TouchableOpacity>
  );
}

// ==============================
// WELCOME SCREEN
// ==============================

function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.welcome}>
      <View style={styles.logoCircle}>
        <Ionicons
          name="car-sport"
          size={46}
          color={C.white}
        />
      </View>

      <Text style={styles.brand}>
        Tri9UNI
      </Text>

      <Text style={styles.welcomeTitle}>
        Your campus journey,{'\n'}made easier.
      </Text>

      <Text style={styles.welcomeDescription}>
        Share rides, meet students and travel smarter together.
      </Text>

      <View style={{ width: '100%', marginTop: 40 }}>
        <Button
          title="Get Started"
          onPress={() => navigation.navigate('Login')}
        />

        <Button
          title="Create an account"
          secondary
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </View>
  );
}

// ==============================
// LOGIN SCREEN
// ==============================

function LoginScreen({ navigation, signIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      return Alert.alert(
        'Missing information',
        'Enter your email and password.'
      );
    }

    try {
      setLoading(true);

      const result = await loginUser(
        email.trim(),
        password
      );

      await signIn(result.user);
    } catch (error) {
      Alert.alert(
        'Login failed',
        error.response?.data?.message ||
          error.message ||
          'Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.authContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.authEmoji}>🚘</Text>

        <Text style={styles.authTitle}>
          Welcome back
        </Text>

        <Text style={styles.authSubtitle}>
          Sign in to your Tri9UNI account.
        </Text>

        <Field
          label="Email address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />

        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Button
          title={loading ? 'Signing in...' : 'Sign In'}
          onPress={handleLogin}
          disabled={loading}
        />

        <TouchableOpacity
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.linkText}>
            New here? Create an account
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ==============================
// REGISTER SCREEN
// ==============================

function RegisterScreen({ navigation, signIn }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (
      !fullName.trim() ||
      !email.trim() ||
      password.length < 8
    ) {
      return Alert.alert(
        'Check your information',
        'Enter your name, email and a password of at least 8 characters.'
      );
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
      Alert.alert(
        'Registration failed',
        error.response?.data?.message ||
          error.message ||
          'Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.authContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.authTitle}>
          Join Tri9UNI
        </Text>

        <Text style={styles.authSubtitle}>
          Create your student account.
        </Text>

        <Field
          label="Full name"
          value={fullName}
          onChangeText={setFullName}
        />

        <Field
          label="Email address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />

        <Field
          label="Phone number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />

        <Field
          label="Password (8 characters minimum)"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Button
          title={
            loading
              ? 'Creating account...'
              : 'Create Account'
          }
          onPress={handleRegister}
          disabled={loading}
        />

        <TouchableOpacity
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.linkText}>
            Already have an account? Sign in
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ==============================
// HOME SCREEN
// ==============================

function HomeScreen({ navigation }) {
  const [departure, setDeparture] = useState('');
  const [arrival, setArrival] = useState('');
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(false);

  const [lastSearch, setLastSearch] = useState(null);
const [favorites, setFavorites] = useState([]);

useEffect(() => {
  const loadFavorites = async () => {
    try {
      const saved = await AsyncStorage.getItem(
        'tri9uni_favorites'
      );

      if (saved) {
        setFavorites(JSON.parse(saved));
      }
    } catch (error) {
      console.log('Could not load favorites:', error);
    }
  };

  loadFavorites();
}, []);

useEffect(() => {
  const loadLastSearch = async () => {
    try {
      const saved = await AsyncStorage.getItem('tri9uni_last_search');

      if (saved) {
        const parsed = JSON.parse(saved);
        setLastSearch(parsed);
        setDeparture(parsed.departure || '');
        setArrival(parsed.arrival || '');
      }
    } catch (error) {
      console.log('Could not load last search:', error);
    }
  };

  loadLastSearch();
}, []);

  const toggleFavorite = async (ride) => {
  try {
    const exists = favorites.some(
      item => String(item.id) === String(ride.id)
    );

    const updated = exists
      ? favorites.filter(
          item => String(item.id) !== String(ride.id)
        )
      : [...favorites, ride];

    setFavorites(updated);

    await AsyncStorage.setItem(
      'tri9uni_favorites',
      JSON.stringify(updated)
    );
  } catch (error) {
    Alert.alert('Error', 'Could not save favourite ride.');
  }
};
  const searchRides = async () => {
  try {
    setLoading(true);

    const searchData = {
      departure: departure.trim() || undefined,
      arrival: arrival.trim() || undefined
    };

    await AsyncStorage.setItem(
      'tri9uni_last_search',
      JSON.stringify({
        departure: departure.trim(),
        arrival: arrival.trim()
      })
    );

    setLastSearch({
      departure: departure.trim(),
      arrival: arrival.trim()
    });

    console.log('SEARCH REQUEST:', searchData);

    const response = await api.get('/trips', {
      params: searchData
    });

    console.log('SEARCH RESPONSE:', response.status, response.data);

    setRides(
      Array.isArray(response.data)
        ? response.data
        : []
    );

  } catch (error) {
    console.log('SEARCH ERROR MESSAGE:', error.message);
    console.log('SEARCH ERROR STATUS:', error.response?.status);
    console.log('SEARCH ERROR DATA:', error.response?.data);

    Alert.alert(
      'Search failed',
      error.message || 'Could not load rides.'
    );

  } finally {
    setLoading(false);
  }
};

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.heroEyebrow}>Tri9UNI</Text>
        <Text style={styles.headerTitle}>Where to today?</Text>
      </View>

      <View style={styles.searchBox}>
        <Field
          label="Leaving from"
          value={departure}
          onChangeText={setDeparture}
          placeholder="e.g. Casablanca"
        />

        <Field
          label="Going to"
          value={arrival}
          onChangeText={setArrival}
          placeholder="e.g. Rabat"
        />

        <Button
          title={loading ? 'Searching...' : 'Search rides →'}
          onPress={searchRides}
          disabled={loading}
        />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Available rides
        </Text>

        <Text style={styles.mutedText}>
          {rides.length} found
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator
          color={C.blue}
          size="large"
        />
      ) : rides.length === 0 ? (
        <Text style={styles.emptyText}>
          Search for a route to discover available rides.
        </Text>
   
   ) : (
  rides.map((ride) => (
    <RideCard
      key={String(ride.id)}
      ride={ride}
      isFavorite={favorites.some(
        item => String(item.id) === String(ride.id)
      )}
      onToggleFavorite={() => toggleFavorite(ride)}
      onPress={() =>
        navigation.navigate('RideDetails', { ride })
      }
    />
  ))
)}
    </ScrollView>
  );
}

// ==============================
// RIDE DETAILS SCREEN
// ==============================

function RideDetailsScreen({ route }) {
  const { ride } = route.params;
  const [loading, setLoading] = useState(false);

  const reserve = async () => {
    try {
      setLoading(true);

      await bookTrip(ride.id);

      Alert.alert(
        'Booking confirmed',
        'Your seat has been reserved successfully.'
      );
    } catch (error) {
      Alert.alert(
        'Booking failed',
        error.response?.data?.message ||
          'Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
    >
      <Text style={styles.headerTitle}>Your journey</Text>

      <View style={styles.infoCard}>
        <Text style={styles.mutedText}>
          {new Date(ride.departure_at).toLocaleString('en-GB', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </Text>

        <View style={[styles.row, { gap: 14, marginTop: 18 }]}>
          <View style={styles.dot} />
          <Text style={styles.bigCity}>{ride.departure_city}</Text>
        </View>

        <View style={styles.line} />

        <View style={[styles.row, { gap: 14 }]}>
          <View style={[styles.dot, { backgroundColor: C.accent }]} />
          <Text style={styles.bigCity}>{ride.arrival_city}</Text>
        </View>
      </View>

      <View style={[styles.rideCard, styles.row, { gap: 14 }]}>
        <View style={styles.miniAvatar}>
          <Text style={styles.miniAvatarText}>
            {(ride.driver_name || 'T').charAt(0).toUpperCase()}
          </Text>
        </View>
        <View>
          <Text style={styles.city}>
            {ride.driver_name || 'Tri9UNI member'}
          </Text>
          <Text style={styles.mutedText}>Your driver</Text>
        </View>
      </View>

      <View style={[styles.row, { gap: 12 }]}>
        <View style={styles.statTile}>
          <Text style={styles.mutedText}>Price per seat</Text>
          <Text style={styles.bigPrice}>{Number(ride.price).toFixed(2)} DH</Text>
        </View>
        <View style={styles.statTile}>
          <Text style={styles.mutedText}>Seats left</Text>
          <Text style={[styles.bigPrice, { color: C.green }]}>
            {ride.seats_available}
          </Text>
        </View>
      </View>

      <Button
        title={loading ? 'Reserving...' : 'Reserve my seat'}
        onPress={reserve}
        disabled={loading}
      />
    </ScrollView>
  );
}

// ==============================
// PUBLISH SCREEN
// ==============================

// ==============================
// PUBLISH SCREEN
// ==============================

function PublishScreen() {
  const cities = [
    'Casablanca',
    'Rabat',
    'Marrakech',
    'Tanger',
    'Fès',
    'Agadir',
    'Meknès',
    'Kénitra',
    'Mohammedia',
    'El Jadida',
    'Oujda',
    'Tétouan',
    'Safi',
    'Settat',
    'Salé',
    'Béni Mellal',
    'Khouribga',
    'Essaouira'
  ];

  const prices = [30, 50, 80, 100, 120, 150, 200];

  const seatOptions = [1, 2, 3, 4, 5, 6];

  const timeOptions = [
    '07:00',
    '08:00',
    '09:00',
    '10:00',
    '12:00',
    '14:00',
    '17:00',
    '18:00'
  ];

  const [departureCity, setDepartureCity] = useState('');

  const [arrivalCity, setArrivalCity] = useState('');

  const [departureDate, setDepartureDate] = useState(() => {
    const date = new Date();

    date.setDate(date.getDate() + 1);
    date.setHours(9, 0, 0, 0);

    return date;
  });

  const [price, setPrice] = useState('80');

  const [seatsAvailable, setSeatsAvailable] =
    useState('3');

  const [picker, setPicker] = useState(null);

  const [loading, setLoading] = useState(false);

  // ==============================
  // DATE AND TIME
  // ==============================

  const formatDate = date =>
    date.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

  const formatTime = date =>
    String(date.getHours()).padStart(2, '0') +
    ':' +
    String(date.getMinutes()).padStart(2, '0');

  const selectTime = (hours, minutes) => {
    const next = new Date(departureDate);

    next.setHours(hours, minutes, 0, 0);

    setDepartureDate(next);
  };

  const onPickerChange = (event, selected) => {
    if (Platform.OS !== 'ios') {
      setPicker(null);
    }

    if (!selected || event?.type === 'dismissed') {
      return;
    }

    if (picker === 'time') {
      selectTime(
        selected.getHours(),
        selected.getMinutes()
      );
    } else {
      const next = new Date(selected);

      next.setHours(
        departureDate.getHours(),
        departureDate.getMinutes(),
        0,
        0
      );

      setDepartureDate(next);
    }
  };

  // ==============================
  // PUBLICATION LOGIC
  // ==============================

  const from = departureCity.trim();

  const to = arrivalCity.trim();

  const parsedPrice = Number(
    price.trim().replace(',', '.')
  );

  const parsedSeats = Number(seatsAvailable);

  const publish = async () => {
    if (loading) return;

    if (!from || !to) {
      return Alert.alert(
        'Missing information',
        'Choose both cities.'
      );
    }

    if (from.toLowerCase() === to.toLowerCase()) {
      return Alert.alert(
        'Invalid route',
        'Choose two different cities.'
      );
    }

    if (departureDate <= new Date()) {
      return Alert.alert(
        'Invalid departure',
        'Choose a future date and time.'
      );
    }

    if (
      !price.trim() ||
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
      setPicker(null);

      await api.post('/trips', {
        departureCity: from,
        arrivalCity: to,
        departureAt: departureDate.toISOString(),
        price: parsedPrice,
        seatsAvailable: parsedSeats
      });

      Alert.alert(
        'Ride published!',
        `${from} → ${to}\n` +
          `${formatDate(departureDate)} at ${formatTime(departureDate)}\n` +
          `${parsedPrice} DH · ${parsedSeats} seats`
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

  // ==============================
  // LOCAL STYLES
  // ==============================

  const card = [
    styles.formCard,
    {
      marginBottom: 16
    }
  ];

  const heading = [
    styles.sectionTitle,
    {
      marginBottom: 18,
      fontSize: 19
    }
  ];

  const row = {
    flexDirection: 'row',
    alignItems: 'center'
  };

  // ==============================
  // USER INTERFACE
  // ==============================

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      <Header
        title="Publish a ride"
        subtitle="Share your route with other students."
      />

      {/* ROUTE CARD */}

      <View style={card}>
        <View
          style={[
            row,
            {
              justifyContent: 'space-between',
              marginBottom: 12
            }
          ]}
        >
          <Text style={styles.sectionTitle}>
            Route
          </Text>

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Swap departure and arrival"
            onPress={() => {
              setDepartureCity(arrivalCity);
              setArrivalCity(departureCity);
            }}
            style={{
              padding: 11,
              borderRadius: 22,
              backgroundColor: C.surface
            }}
          >
            <Ionicons
              name="swap-vertical"
              color={C.white}
              size={22}
            />
          </TouchableOpacity>
        </View>

        {[true, false].map(isFrom => {
          const value = isFrom
            ? departureCity
            : arrivalCity;

          const setValue = isFrom
            ? setDepartureCity
            : setArrivalCity;

          const other = isFrom ? to : from;

          return (
            <View
              key={isFrom ? 'from' : 'to'}
              style={{
                marginTop: isFrom ? 0 : 12
              }}
            >
              <Field
                label={
                  isFrom
                    ? 'Departure city'
                    : 'Arrival city'
                }
                value={value}
                onChangeText={setValue}
                placeholder="Choose or type a city"
              />

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {cities
                  .filter(
                    city =>
                      city.toLowerCase() !==
                      other.toLowerCase()
                  )
                  .map(city => (
                    <Suggestion
                      key={city}
                      value={city}
                      selected={
                        value.trim().toLowerCase() ===
                        city.toLowerCase()
                      }
                      onPress={() => setValue(city)}
                    />
                  ))}
              </ScrollView>
            </View>
          );
        })}
      </View>

      {/* DEPARTURE CARD */}

      <View style={card}>
        <Text style={heading}>
          Departure
        </Text>

        {['date', 'time'].map(mode => {
          const isDate = mode === 'date';

          return (
            <View
              key={mode}
              style={{
                marginTop: isDate ? 0 : 12
              }}
            >
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={{
                  expanded: picker === mode
                }}
                onPress={() =>
                  setPicker(
                    picker === mode ? null : mode
                  )
                }
                style={[
                  styles.input,
                  row,
                  {
                    backgroundColor: C.surface
                  }
                ]}
              >
                <Ionicons
                  name={
                    isDate
                      ? 'calendar-outline'
                      : 'time-outline'
                  }
                  size={21}
                  color={C.muted}
                />

                <Text
                  style={{
                    flex: 1,
                    marginHorizontal: 10,
                    fontSize: 16,
                    color: C.white,
                    fontWeight: '600'
                  }}
                >
                  {isDate
                    ? formatDate(departureDate)
                    : formatTime(departureDate)}
                </Text>

                <Ionicons
                  name={
                    picker === mode
                      ? 'chevron-up'
                      : 'chevron-down'
                  }
                  size={18}
                  color={C.muted}
                />
              </TouchableOpacity>

              {picker === mode && (
                <View>
                  <DateTimePicker
                    value={departureDate}
                    mode={mode}
                    minimumDate={
                      isDate ? new Date() : undefined
                    }
                    display={
                      Platform.OS === 'ios'
                        ? 'spinner'
                        : 'default'
                    }
                    themeVariant="dark"
                    textColor={C.white}
                    is24Hour
                    onChange={onPickerChange}
                  />

                  {Platform.OS === 'ios' && (
                    <Button
                      title="Done"
                      secondary
                      onPress={() => setPicker(null)}
                    />
                  )}
                </View>
              )}

              <View style={styles.suggestionsRow}>
                {isDate
                  ? [1, 2, 3].map(days => {
                      const date = new Date();

                      date.setDate(
                        date.getDate() + days
                      );

                      date.setHours(
                        departureDate.getHours(),
                        departureDate.getMinutes(),
                        0,
                        0
                      );

                      return (
                        <Suggestion
                          key={days}
                          value={
                            days === 1
                              ? 'Tomorrow'
                              : `In ${days} days`
                          }
                          selected={
                            date.toDateString() ===
                            departureDate.toDateString()
                          }
                          onPress={() => {
                            setDepartureDate(date);
                            setPicker(null);
                          }}
                        />
                      );
                    })
                  : timeOptions.map(time => (
                      <Suggestion
                        key={time}
                        value={time}
                        selected={
                          formatTime(departureDate) === time
                        }
                        onPress={() => {
                          selectTime(
                            ...time.split(':').map(Number)
                          );

                          setPicker(null);
                        }}
                      />
                    ))}
              </View>
            </View>
          );
        })}
      </View>

      {/* PRICE AND SEATS CARD */}

      <View style={card}>
        <Text style={heading}>
          Price and seats
        </Text>

        <Field
          label="Price per seat (DH)"
          value={price}
          onChangeText={setPrice}
          keyboardType="decimal-pad"
          placeholder="Enter a price"
        />

        <View style={styles.suggestionsRow}>
          {prices.map(amount => (
            <Suggestion
              key={amount}
              value={amount + ' DH'}
              selected={parsedPrice === amount}
              onPress={() => setPrice(String(amount))}
            />
          ))}
        </View>

        <Text
          style={[
            styles.fieldLabel,
            {
              marginTop: 16
            }
          ]}
        >
          Available seats
        </Text>

        <View style={styles.suggestionsRow}>
          {seatOptions.map(n => (
            <Suggestion
              key={n}
              value={n === 1 ? '1 seat' : n + ' seats'}
              selected={parsedSeats === n}
              onPress={() =>
                setSeatsAvailable(String(n))
              }
            />
          ))}
        </View>
      </View>

      {/* RIDE SUMMARY */}

      <View
        style={[
          styles.summaryCard,
          {
            backgroundColor: C.surface,
            marginTop: 0,
            marginBottom: 0,
            borderRadius: 20,
            padding: 18
          }
        ]}
      >
        <Text style={styles.summaryTitle}>
          {from || 'Departure'} → {to || 'Destination'}
        </Text>

        <Text style={styles.summaryText}>
          {formatDate(departureDate)} ·{' '}
          {formatTime(departureDate)}
        </Text>

        <Text
          style={[
            styles.summaryText,
            {
              color: C.green,
              fontWeight: '700'
            }
          ]}
        >
          {price || '0'} DH ·{' '}
          {parsedSeats === 1
            ? '1 seat'
            : parsedSeats + ' seats'}
        </Text>
      </View>

      {/* PUBLICATION BUTTON */}

      <Button
        title={
          loading
            ? 'Publishing...'
            : 'Publish my ride'
        }
        onPress={publish}
        disabled={loading}
      />
    </ScrollView>
  );
}

// ==============================
// MY TRIPS SCREEN
// ==============================

function MyTripsScreen({ navigation }) {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const fetchTrips = async () => {
        try {
          setLoading(true);
          setError('');

          const data = await getMyTrips();

          if (active) {
            setTrips(Array.isArray(data) ? data : []);
          }
        } catch (err) {
          if (active) {
            setError(
              err.response?.data?.message ||
                'Unable to load rides.'
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      };

      fetchTrips();

      return () => {
        active = false;
      };
    }, [])
  );

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
    >
      <Header
        title="My published rides"
        subtitle="Manage the journeys you offer."
      />

      {loading ? (
        <ActivityIndicator
          color={C.blue}
          size="large"
        />
      ) : error ? (
        <Text style={styles.emptyText}>
          {error}
        </Text>
      ) : trips.length === 0 ? (
        <Text style={styles.emptyText}>
          You haven't published any rides yet.
        </Text>
      
                ) : (
        trips.map((ride) => (
          <RideCard
            key={String(ride.id)}
            ride={ride}
            compact
            onPress={() =>
              navigation.navigate('RideDetails', { ride })
            }
          />
        ))
      )}
    </ScrollView>
  );
}

// ==============================
// RESERVATIONS SCREEN
// ==============================

function ReservationsScreen() {
  const [bookings, setBookings] = useState([]);

  const [reviewRatings, setReviewRatings] =
    useState({});

  const [reviewComments, setReviewComments] =
    useState({});

  const [reviewedTrips, setReviewedTrips] =
    useState({});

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

          if (active) {
            setBookings(Array.isArray(data) ? data : []);
          }
        } catch (err) {
          if (active) {
            setError(
              err.response?.data?.message ||
                'Unable to load reservations.'
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      };

      fetchBookings();

      return () => {
        active = false;
      };
    }, [])
  );

  const handleCancel = item => {
    Alert.alert(
      'Cancel reservation',
      'Are you sure you want to cancel this booking?',
      [
        {
          text: 'Keep it',
          style: 'cancel'
        },
        {
          text: 'Cancel booking',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelBooking(item.booking_id);

              setBookings(current =>
                current.map(booking =>
                  booking.booking_id === item.booking_id
                    ? {
                        ...booking,
                        status: 'cancelled'
                      }
                    : booking
                )
              );

              Alert.alert(
                'Cancelled',
                'Your seat has been released.'
              );
            } catch (err) {
              Alert.alert(
                'Cancellation failed',
                err.response?.data?.message ||
                  'Please try again.'
              );
            }
          }
        }
      ]
    );
  };

  const submitReview = async item => {
    const rating = reviewRatings[item.trip_id];

    if (!rating) {
      return Alert.alert(
        'Rating required',
        'Choose a rating from 1 to 5.'
      );
    }

    try {
      await createTripReview(
        item.trip_id,
        rating,
        reviewComments[item.trip_id] || ''
      );

      setReviewedTrips(current => ({
        ...current,
        [item.trip_id]: true
      }));

      Alert.alert(
        'Thank you',
        'Your review has been submitted.'
      );
    } catch (err) {
      Alert.alert(
        'Review failed',
        err.response?.data?.message ||
          err.message ||
          'Unable to submit review.'
      );
    }
  };

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      keyboardShouldPersistTaps="handled"
    >
      <Header
        title="My reservations"
        subtitle="Your upcoming shared journeys."
      />

      {loading ? (
        <ActivityIndicator
          color={C.blue}
          size="large"
        />
      ) : error ? (
        <Text style={styles.emptyText}>
          {error}
        </Text>
      ) : bookings.length === 0 ? (
        <Text style={styles.emptyText}>
          You have no reservations yet.
        </Text>
      ) : (
        bookings.map(item => (
          <View
            key={String(item.booking_id)}
            style={styles.rideCard}
          >
            <View style={[styles.row, { justifyContent: 'space-between' }]}>
              <View
                style={[
                  styles.pill,
                  item.status !== 'confirmed' && { backgroundColor: C.surface }
                ]}
              >
                <Text
                  style={[
                    styles.pillText,
                    item.status === 'cancelled' && { color: C.red }
                  ]}
                >
                  {item.status}
                </Text>
              </View>
              <Text style={styles.bigPrice}>
                {Number(item.price).toFixed(2)} DH
              </Text>
            </View>

            <Text style={[styles.city, { marginTop: 14 }]}>
              {item.departure_city} → {item.arrival_city}
            </Text>

            <Text style={styles.rideTime}>
              {new Date(item.departure_at).toLocaleString('en-GB')}
            </Text>

            <Text style={styles.driverText}>
              Driver: {item.driver_name}
            </Text>

            {item.status === 'confirmed' &&
              new Date(item.departure_at) > new Date() && (
                <Button
                  title="Cancel reservation"
                  secondary
                  onPress={() => handleCancel(item)}
                />
              )}

            {item.status === 'confirmed' &&
              new Date(item.departure_at) <= new Date() &&
              !reviewedTrips[item.trip_id] && (
                <View style={{ marginTop: 12 }}>
                  <Text style={styles.fieldLabel}>
                    Rate your driver
                  </Text>

                  <View
                    style={{
                      flexDirection: 'row',
                      flexWrap: 'wrap',
                      gap: 8,
                      marginBottom: 15
                    }}
                  >
                    {[1, 2, 3, 4, 5].map(score => (
                      <TouchableOpacity
                        key={score}
                        onPress={() =>
                          setReviewRatings(current => ({
                            ...current,
                            [item.trip_id]: score
                          }))
                        }
                        style={{
                          padding: 10,
                          borderRadius: 10,
                          backgroundColor:
                            reviewRatings[item.trip_id] === score
                              ? C.blue
                              : C.lightBlue
                        }}
                      >
                        <Text
                          style={{
                            color: C.white,
                            fontWeight: '800'
                          }}
                        >
                          {score}★
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Field
                    label="Comment (optional)"
                    value={
                      reviewComments[item.trip_id] || ''
                    }
                    onChangeText={value =>
                      setReviewComments(current => ({
                        ...current,
                        [item.trip_id]: value
                      }))
                    }
                    placeholder="Share your experience"
                  />

                  <Button
                    title="Submit review"
                    onPress={() => submitReview(item)}
                  />
                </View>
              )}

            {reviewedTrips[item.trip_id] && (
              <Text
                style={{
                  color: C.green,
                  marginTop: 12,
                  fontWeight: '700'
                }}
              >
                Review submitted successfully
              </Text>
            )}
          </View>
        ))
      )}
    </ScrollView>
  );
}

// ==============================
// PROFILE SCREEN
// ==============================

function ProfileScreen({ user, signOut }) {
  const [profile, setProfile] = useState(user || {});

  const [fullName, setFullName] = useState(
    user?.full_name || user?.fullName || ''
  );

  const [phone, setPhone] = useState('');

  const [preferences, setPreferences] = useState('');

  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const loadProfile = async () => {
        try {
          setLoading(true);

          const current = await getProfile();

          if (active && current) {
            setProfile(current);

            setFullName(
              current.full_name ||
                current.fullName ||
                ''
            );

            setPhone(current.phone || '');

            setPreferences(
              Array.isArray(current.preferences)
                ? current.preferences.join(', ')
                : current.preferences || ''
            );

            if (current.id) {
              const list = await getUserReviews(current.id);

              if (active) {
                setReviews(
                  Array.isArray(list) ? list : []
                );
              }
            }
          }
        } catch (error) {
          if (active) {
            Alert.alert(
              'Profile',
              error.response?.data?.message ||
                error.message ||
                'Unable to load profile.'
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      };

      loadProfile();

      return () => {
        active = false;
      };
    }, [])
  );

  const save = async () => {
    if (!fullName.trim()) {
      return Alert.alert(
        'Invalid name',
        'Please enter your name.'
      );
    }

    try {
      setSaving(true);

      const updated = await updateProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
        preferences: preferences
          .split(',')
          .map(value => value.trim())
          .filter(Boolean)
      });

      setProfile(updated);

      Alert.alert(
        'Profile updated',
        'Your information has been saved.'
      );
    } catch (error) {
      Alert.alert(
        'Update failed',
        error.response?.data?.message ||
          error.message ||
          'Unable to update your profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.profileHero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(
              profile?.full_name ||
              profile?.fullName ||
              'U'
            )
              .charAt(0)
              .toUpperCase()}
          </Text>
        </View>

        <Text style={styles.profileName}>
          {profile?.full_name ||
            profile?.fullName ||
            'Tri9UNI User'}
        </Text>

        <Text style={styles.profileEmail}>
          {profile?.email || ''}
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>
          Edit my profile
        </Text>

        <View style={{ marginTop: 20 }}>
          <Field
            label="Full name"
            value={fullName}
            onChangeText={setFullName}
          />

          <Field
            label="Phone number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <Field
            label="Preferences (separate with commas)"
            value={preferences}
            onChangeText={setPreferences}
            placeholder="Music, non-smoking, luggage"
          />

          <Button
            title={saving ? 'Saving...' : 'Save profile'}
            onPress={save}
            disabled={saving}
          />
        </View>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>
          Reviews received ({reviews.length})
        </Text>

                  {loading ? (
          <ActivityIndicator
            color={C.blue}
            size="large"
          />
        ) : reviews.length === 0 ? (
          <Text style={styles.emptyText}>
            No reviews received yet.
          </Text>
        ) : (
          reviews.map((review, index) => {
            const stars = Math.max(0, Math.min(5, Math.round(Number(review.rating) || 0)));

            return (
              <View key={String(review.id || index)} style={styles.reviewCard}>
                <View style={[styles.row, { justifyContent: 'space-between' }]}>
                  <Text style={styles.city}>
                    {review.reviewer_name || 'Tri9UNI member'}
                  </Text>
                  <Text
                    accessibilityLabel={`${stars} out of 5 stars`}
                    style={{ color: C.gold, fontSize: 16 }}
                  >
                    {'★'.repeat(stars) + '☆'.repeat(5 - stars)}
                  </Text>
                </View>
                <Text style={[styles.mutedText, { marginTop: 8, lineHeight: 21 }]}>
                  {review.comment || 'No comment.'}
                </Text>
              </View>
            );
          })
        )}
      </View>

      <Button
        title="Log out"
        secondary
        onPress={signOut}
      />
    </ScrollView>
  );
}

// ==============================
// BOTTOM NAVIGATION
// ==============================

function MainTabs({ user, signOut }) {
  const tabOptions = ({ route }) => ({
    headerShown: false,

    tabBarActiveTintColor: C.blue,

    tabBarInactiveTintColor: C.muted,

    tabBarStyle: styles.tabBar,

    tabBarLabelStyle: styles.tabLabel,

    tabBarIcon: ({ color, size, focused }) => {
      const icons = {
        Home: focused ? 'home' : 'home-outline',

        Publish: focused
          ? 'add-circle'
          : 'add-circle-outline',

        'My Trips': focused
          ? 'car-sport'
          : 'car-sport-outline',

        Reservations: focused
          ? 'ticket'
          : 'ticket-outline',

        Profile: focused
          ? 'person-circle'
          : 'person-circle-outline'
      };

      return (
        <Ionicons
          name={icons[route.name]}
          size={size + 2}
          color={color}
        />
      );
    }
  });

  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
      />

      <Tab.Screen
        name="Publish"
        component={PublishScreen}
      />

      <Tab.Screen
        name="My Trips"
        component={MyTripsScreen}
      />

      <Tab.Screen
        name="Reservations"
        component={ReservationsScreen}
      />

      <Tab.Screen name="Profile">
        {props => (
          <ProfileScreen
            {...props}
            user={user}
            signOut={signOut}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

// ==============================
// MAIN APPLICATION
// ==============================

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const restore = async () => {
      try {
        const token = await AsyncStorage.getItem(
          'tri9uni_token'
        );

        const savedUser = await AsyncStorage.getItem(
          'tri9uni_user'
        );

        if (token && savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (error) {
        console.log(
          'Session restore failed:',
          error.message
        );
      } finally {
        setChecking(false);
      }
    };

    restore();
  }, []);

  const signIn = async userData => {
    await AsyncStorage.setItem(
      'tri9uni_user',
      JSON.stringify(userData)
    );

    setUser(userData);
  };

  const signOut = async () => {
    await AsyncStorage.removeItem('tri9uni_user');

    await AsyncStorage.removeItem('tri9uni_token');

    setUser(null);
  };

  if (checking) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator
          size="large"
          color={C.blue}
        />

        <Text style={styles.loadingText}>
          Loading Tri9UNI...
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar
        barStyle="light-content"
        backgroundColor={C.navy}
      />

      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: C.navy
          },

          headerTintColor: C.white,

          headerTitleStyle: {
            fontWeight: 'bold'
          },

          contentStyle: {
            backgroundColor: C.background
          }
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="Tri9UNI">
              {() => (
                <MainTabs
                  user={user}
                  signOut={signOut}
                />
              )}
            </Stack.Screen>

            <Stack.Screen
              name="RideDetails"
              component={RideDetailsScreen}
              options={{ title: 'Ride details' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Welcome"
              component={WelcomeScreen}
              options={{ headerShown: false }}
            />

            <Stack.Screen name="Login">
              {props => (
                <LoginScreen
                  {...props}
                  signIn={signIn}
                />
              )}
            </Stack.Screen>

            <Stack.Screen name="Register">
              {props => (
                <RegisterScreen
                  {...props}
                  signIn={signIn}
                />
              )}
            </Stack.Screen>
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ==============================
// APPLICATION STYLES
// ==============================

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  bigTime: { color: C.white, fontSize: 26, fontWeight: '800' },
  bigPrice: { color: C.accent, fontSize: 21, fontWeight: '800' },
  bigCity: { color: C.white, fontSize: 24, fontWeight: '800', flex: 1 },
  heart: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: C.surface,
    alignItems: 'center', justifyContent: 'center'
  },
  miniAvatar: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: C.border,
    alignItems: 'center', justifyContent: 'center'
  },
  miniAvatarText: { color: C.white, fontWeight: '800' },
  pill: {
    alignSelf: 'flex-start', backgroundColor: C.greenSoft,
    borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6
  },
  pillText: { color: C.green, fontWeight: '700', fontSize: 13 },
  dateBlock: {
    width: 62, height: 70, borderRadius: 16, backgroundColor: C.surface,
    alignItems: 'center', justifyContent: 'center'
  },
  dateDay: { color: C.white, fontSize: 24, fontWeight: '800' },
  statTile: {
    flex: 1, backgroundColor: C.card, borderRadius: 20, padding: 18, gap: 6
  },
  reviewCard: {
    backgroundColor: C.surface, borderRadius: 18, padding: 16, marginTop: 12
  },
  page: {
    flex: 1,
    backgroundColor: C.background
  },

  pageContent: {
    padding: 20,
    paddingBottom: 40
  },

  welcome: {
    flex: 1,
    backgroundColor: C.navy,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28
  },

  logoCircle: {
    width: 90,
    height: 90,
    borderRadius: 28,
    backgroundColor: C.blue,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: C.blue,
    elevation: 12
  },

  logoText: {
    fontSize: 42,
    fontWeight: '900',
    color: C.white
  },

  brand: {
    color: C.white,
    fontSize: 25,
    fontWeight: '900',
    marginTop: 18,
    letterSpacing: 1
  },

  welcomeTitle: {
    color: C.white,
    fontSize: 36,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 48,
    lineHeight: 44
  },

  welcomeDescription: {
    color: C.muted,
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 24,
    marginTop: 15
  },

  button: {
    backgroundColor: C.blue,
    padding: 17,
    borderRadius: 17,
    alignItems: 'center',
    marginTop: 15,
    borderWidth: 1,
    borderColor: C.blue,
    elevation: 5
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 15
  },

  secondaryButton: {
    backgroundColor: C.card,
    borderColor: C.blue,
    borderWidth: 1
  },

  secondaryText: {
    color: C.accent
  },

  authContent: {
    flexGrow: 1,
    padding: 25,
    justifyContent: 'center'
  },

  authEmoji: {
    fontSize: 40,
    marginBottom: 20
  },

  authTitle: {
    color: C.white,
    fontSize: 30,
    fontWeight: '900'
  },

  authSubtitle: {
    color: C.muted,
    fontSize: 14,
    marginTop: 8,
    marginBottom: 25
  },

  fieldContainer: {
    marginBottom: 16
  },

  fieldLabel: {
    fontWeight: '800',
    color: C.white,
    fontSize: 13,
    marginBottom: 8
  },

  input: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 15,
    padding: 16,
    color: C.white,
    fontSize: 15
  },

  linkText: {
    textAlign: 'center',
    color: C.accent,
    fontWeight: '800',
    marginTop: 25
  },

  header: {
    marginBottom: 22
  },

  headerTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: C.white
  },

  headerSubtitle: {
    color: C.muted,
    marginTop: 7,
    fontSize: 14
  },

  homeHero: {
    backgroundColor: C.card,
    borderRadius: 25,
    padding: 25,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: C.border
  },

  heroEyebrow: {
    color: C.accent,
    fontSize: 11,
    letterSpacing: 3,
    fontWeight: '900'
  },

  heroTitle: {
    color: C.white,
    fontSize: 31,
    fontWeight: '900',
    lineHeight: 39,
    marginTop: 15
  },

  heroSubtitle: {
    color: C.muted,
    marginTop: 12
  },

  searchBox: {
    backgroundColor: C.card,
    borderRadius: 23,
    padding: 18,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: C.border
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },

  sectionTitle: {
    color: C.white,
    fontWeight: '900',
    fontSize: 20
  },

  mutedText: {
    color: C.muted
  },

  rideCard: {
    backgroundColor: C.card,
    borderRadius: 22,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: C.border,
    elevation: 3
  },

  rideTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },

  city: {
    color: C.white,
    fontWeight: '900',
    fontSize: 17
  },

  rideTime: {
    color: C.muted,
    fontSize: 12,
    marginTop: 5,
    marginBottom: 5
  },

  priceBadge: {
    backgroundColor: '#163568',
    padding: 10,
    borderRadius: 12
  },

  priceText: {
    color: C.accent,
    fontWeight: '900',
    fontSize: 16
  },

  routeLine: {
    alignItems: 'flex-start',
    marginVertical: 12,
    paddingLeft: 4
  },

  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: C.green
  },

  line: {
    width: 2,
    height: 25,
    backgroundColor: C.border,
    marginLeft: 3
  },

  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 12
  },

  driverText: {
    color: C.muted,
    fontSize: 12,
    marginTop: 5
  },

  seatsText: {
    color: C.green,
    fontWeight: '800',
    fontSize: 12,
    marginTop: 5
  },

  emptyText: {
    textAlign: 'center',
    color: C.muted,
    padding: 25,
    lineHeight: 22
  },

  formCard: {
    backgroundColor: C.card,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: C.border
  },

  suggestionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10
  },

  summaryCard: {
    backgroundColor: C.lightBlue,
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 15
  },

  summaryTitle: {
    fontWeight: '800',
    color: C.white,
    fontSize: 16,
    marginBottom: 10
  },

  summaryText: {
    color: C.text,
    fontSize: 14,
    lineHeight: 24
  },

  infoCard: {
    backgroundColor: C.card,
    padding: 20,
    borderRadius: 22,
    marginVertical: 18,
    borderWidth: 1,
    borderColor: C.border
  },

  infoText: {
    color: C.white,
    marginTop: 13,
    fontSize: 14
  },

  profileHero: {
    backgroundColor: C.card,
    padding: 30,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border
  },

  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: C.blue,
    justifyContent: 'center',
    alignItems: 'center'
  },

  avatarText: {
    color: C.white,
    fontSize: 34,
    fontWeight: '900'
  },

  profileName: {
    color: C.white,
    fontWeight: '900',
    fontSize: 21,
    marginTop: 15
  },

  profileEmail: {
    color: C.muted,
    marginTop: 6
  },

  tabBar: {
    height: 80,
    paddingBottom: 10,
    paddingTop: 9,
    borderTopColor: C.border,
    backgroundColor: C.card,
    elevation: 15
  },

  tabLabel: {
    fontSize: 10,
    fontWeight: '800',
    marginTop: 2
  },

  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.background
  },

  loadingText: {
    color: C.muted,
    marginTop: 15
  }
});