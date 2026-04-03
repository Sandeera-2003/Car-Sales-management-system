import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { AuthContext } from '../../context/AuthContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function HomeScreen() {
  const { token, user, logout, isLoading } = useContext(AuthContext);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0a7ea4" />
      </View>
    );
  }

  const isAdminOrStaff = user && (user.role === 'admin' || user.role === 'staff');

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.brandContainer}>
          <MaterialCommunityIcons name="car-sports" size={32} color="#0a7ea4" />
          <Text style={styles.title}>Car Hub</Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.welcomeText}>Welcome {user ? user.name : 'to Car Hub'}</Text>
        <Text style={styles.subText}>
          Manage your cars, view exclusive promotions, and handle your sales seamlessly.
        </Text>

        {!token ? (
          // Not logged in — show auth buttons
          <View style={styles.authContainer}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => router.push('/login')}
            >
              <MaterialCommunityIcons name="login" size={20} color="#fff" />
              <Text style={styles.primaryButtonText}>Login to Account</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => router.push('/signup')}
            >
              <MaterialCommunityIcons name="account-plus" size={20} color="#0a7ea4" />
              <Text style={styles.secondaryButtonText}>Create an Account</Text>
            </TouchableOpacity>
          </View>
        ) : (
          // Logged in — show dashboard cards
          <View style={styles.dashboardActions}>
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push('/(tabs)/promotions')}
            >
              <MaterialCommunityIcons name="ticket-percent" size={40} color="#28a745" />
              <Text style={styles.cardTitle}>View All Promotions</Text>
              <Text style={styles.cardSubtitle}>Total active offers available</Text>
            </TouchableOpacity>

            {isAdminOrStaff && (
              <TouchableOpacity
                style={[styles.card, { marginTop: 10 }]}
                onPress={() => router.push('/create-promotion')}
              >
                <MaterialCommunityIcons name="plus-circle" size={40} color="#0a7ea4" />
                <Text style={styles.cardTitle}>Create New Promotion</Text>
                <Text style={styles.cardSubtitle}>Generate codes and QR</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.logoutButton} onPress={logout}>
              <MaterialCommunityIcons name="logout" size={18} color="#dc3545" />
              <Text style={styles.logoutButtonText}>Log Out</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#fff',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0a7ea4',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  subText: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  authContainer: {
    gap: 14,
  },
  primaryButton: {
    backgroundColor: '#0a7ea4',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#0a7ea4',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryButtonText: {
    color: '#0a7ea4',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dashboardActions: {
    width: '100%',
    alignItems: 'center',
    gap: 20,
  },
  card: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 12,
    color: '#333',
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 12,
  },
  logoutButtonText: {
    color: '#dc3545',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
