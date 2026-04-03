import React, { useEffect, useState, useContext } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity,
    Alert,
} from 'react-native';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function PromotionsScreen() {
    const [promotions, setPromotions] = useState([]);
    const [loading, setLoading] = useState(true);
    const { logout } = useContext(AuthContext);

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
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <Text style={styles.codeText}>{item.code}</Text>
                <View style={[styles.statusBadge, item.status === 'active' ? styles.statusActive : styles.statusInactive]}>
                    <Text style={styles.statusText}>{item.status?.toUpperCase()}</Text>
                </View>
            </View>
            <View style={styles.cardBody}>
                <Text style={styles.typeText}>
                    <MaterialCommunityIcons name="tag" size={14} /> {item.type}
                </Text>
                {item.discountPercent ? (
                    <Text style={styles.discountText}>{item.discountPercent}% OFF</Text>
                ) : null}
                <Text style={styles.usageText}>Used {item.usageCount ?? 0} times</Text>
            </View>
        </View>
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
                <Text style={styles.headerTitle}>Promotions</Text>
                <TouchableOpacity onPress={logout} style={styles.logoutButton}>
                    <MaterialCommunityIcons name="logout" size={24} color="#dc3545" />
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
    logoutButton: {
        padding: 5,
    },
    listContainer: {
        padding: 15,
        paddingBottom: 30,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 14,
        padding: 16,
        marginBottom: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    codeText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0a7ea4',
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
        gap: 4,
    },
    typeText: {
        fontSize: 14,
        color: '#666',
        textTransform: 'capitalize',
    },
    discountText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#28a745',
    },
    usageText: {
        fontSize: 13,
        color: '#999',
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
