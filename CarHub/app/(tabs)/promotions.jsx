import React, { useEffect, useState, useContext } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';

export default function PromotionsScreen() {
    const [promotions, setPromotions] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        fetchPromotions();
    }, []);

    const fetchPromotions = async () => {
        try {
            const response = await api.get('/promotions');
            const data = response.data.data || response.data;
            setPromotions(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Failed to fetch promotions', error);
            Alert.alert('Error', 'Failed to fetch promotions. Check your connection.');
        } finally {
            setLoading(false);
        }
    };

    const renderItem = ({ item }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => router.push({ pathname: '/promotion-details', params: { id: item.code } })}
        >
            <View style={styles.cardHeader}>
                <Text style={styles.codeText}>{item.code}</Text>
                <View style={[styles.statusBadge, item.isActive ? styles.statusActive : styles.statusInactive]}>
                    <Text style={styles.statusText}>{item.isActive ? 'ACTIVE' : 'INACTIVE'}</Text>
                </View>
            </View>
            <View style={styles.cardBody}>
                <View style={styles.promoInfo}>
                    <MaterialCommunityIcons name="ticket-percent-outline" size={18} color="#666" />
                    <Text style={styles.discountText}>{item.discountPercent}% Discount</Text>
                </View>
                <View style={styles.promoActions}>
                    <Text style={styles.viewDetails}>Tap to view QR & stats</Text>
                    <MaterialCommunityIcons name="chevron-right" size={20} color="#0a7ea4" />
                </View>
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#0a7ea4" />
                <Text style={styles.loadingText}>Loading promotions...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Promotions</Text>
                    <Text style={styles.headerSub}>{user?.name} ({user?.role})</Text>
                </View>
                <TouchableOpacity onPress={fetchPromotions} style={styles.refreshButton}>
                    <MaterialCommunityIcons name="refresh" size={24} color="#0a7ea4" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={promotions}
                keyExtractor={(item) => item._id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContainer}
                refreshing={loading}
                onRefresh={fetchPromotions}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons name="ticket-outline" size={60} color="#ccc" />
                        <Text style={styles.emptyText}>No promotions available</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
    },
    loadingText: {
        fontSize: 15,
        color: '#666',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 60,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
    },
    headerSub: {
        fontSize: 14,
        color: '#888',
        marginTop: 2,
    },
    refreshButton: {
        padding: 5,
    },
    listContainer: {
        padding: 15,
        paddingBottom: 30,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 15,
        padding: 16,
        marginBottom: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    codeText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        letterSpacing: 1,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
    },
    statusActive: {
        backgroundColor: '#d4edda',
    },
    statusInactive: {
        backgroundColor: '#f8d7da',
    },
    statusText: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#333',
    },
    cardBody: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    promoInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    discountText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#28a745',
    },
    promoActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    viewDetails: {
        fontSize: 12,
        color: '#0a7ea4',
        fontWeight: '500',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingTop: 80,
        gap: 12,
    },
    emptyText: {
        textAlign: 'center',
        color: '#999',
        fontSize: 16,
    },
});
