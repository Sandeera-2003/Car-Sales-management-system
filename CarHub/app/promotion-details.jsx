import React, { useEffect, useState, useContext } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Share } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function PromotionDetails() {
    const { id } = useLocalSearchParams();
    const [promotion, setPromotion] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        fetchDetails();
    }, [id]);

    const fetchDetails = async () => {
        try {
            const response = await api.post('/promotions/scan', { code: id }); // Using code as ID for scan or just fetch by ID if we had endpoint
            // Actually the scan endpoint returns { promotion, valid }
            setPromotion(response.data.promotion);
        } catch (error) {
            console.error('Failed to fetch promotion details', error);
            Alert.alert('Error', 'Could not load promotion details');
            router.back();
        } finally {
            setLoading(false);
        }
    };

    const handleShare = async () => {
        try {
            await Share.share({
                message: `Check out this promotion on Car Hub: ${promotion.code} for ${promotion.discountPercent}% OFF!`,
                url: promotion.qrCodeUrl, // This is a data URL usually
            });
        } catch (error) {
            Alert.alert('Error', 'Failed to share');
        }
    };

    const handleDelete = async () => {
        Alert.alert(
            'Disable Promotion',
            'Are you sure you want to disable this promotion? It will no longer be usable by customers.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Disable',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.delete(`/promotions/${promotion._id}`);
                            Alert.alert('Success', 'Promotion disabled');
                            router.back();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to disable promotion');
                        }
                    }
                }
            ]
        );
    };

    if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#0a7ea4" /></View>;
    if (!promotion) return <View style={styles.center}><Text>Promotion not found</Text></View>;

    const isAdmin = user && (user.role === 'admin');

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Promotion Details</Text>
            </View>

            <View style={styles.content}>
                <View style={[styles.statusBadge, promotion.isActive ? styles.statusActive : styles.statusInactive]}>
                    <Text style={styles.statusText}>{promotion.isActive ? 'ACTIVE' : 'INACTIVE'}</Text>
                </View>

                <Text style={styles.promoCode}>{promotion.code}</Text>
                <Text style={styles.promoType}>{promotion.type.toUpperCase()}</Text>

                <View style={styles.qrContainer}>
                    {promotion.qrCodeUrl ? (
                        <Image source={{ uri: promotion.qrCodeUrl }} style={styles.qrImage} />
                    ) : (
                        <MaterialCommunityIcons name="qrcode-remove" size={100} color="#ccc" />
                    )}
                    <Text style={styles.qrHint}>Scan this code at checkout</Text>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Text style={styles.statVal}>{promotion.analytics.views}</Text>
                        <Text style={styles.statLab}>Views</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statVal}>{promotion.analytics.redemptions}</Text>
                        <Text style={styles.statLab}>Redeemed</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statVal}>{promotion.usagesUsed}</Text>
                        <Text style={styles.statLab}>Usages</Text>
                    </View>
                </View>

                <View style={styles.detailsCard}>
                    <View style={styles.detailItem}>
                        <Text style={styles.detailLab}>Discount</Text>
                        <Text style={styles.detailVal}>{promotion.discountPercent}% OFF</Text>
                    </View>
                    {promotion.validFrom && (
                        <View style={styles.detailItem}>
                            <Text style={styles.detailLab}>Starts</Text>
                            <Text style={styles.detailVal}>{new Date(promotion.validFrom).toLocaleDateString()}</Text>
                        </View>
                    )}
                    {promotion.validTo && (
                        <View style={styles.detailItem}>
                            <Text style={styles.detailLab}>Expires</Text>
                            <Text style={styles.detailVal}>{new Date(promotion.validTo).toLocaleDateString()}</Text>
                        </View>
                    )}
                </View>

                <View style={styles.actions}>
                    <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
                        <MaterialCommunityIcons name="share-variant" size={20} color="#fff" />
                        <Text style={styles.actionText}>Share Promo</Text>
                    </TouchableOpacity>

                    {isAdmin && promotion.isActive && (
                        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                            <MaterialCommunityIcons name="trash-can-outline" size={20} color="#dc3545" />
                            <Text style={[styles.actionText, { color: '#dc3545' }]}>Disable Promotion</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    backButton: {
        marginRight: 15,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    content: {
        padding: 20,
        alignItems: 'center',
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
        marginBottom: 15,
    },
    statusActive: {
        backgroundColor: '#d4edda',
    },
    statusInactive: {
        backgroundColor: '#f8d7da',
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#333',
    },
    promoCode: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#0a7ea4',
    },
    promoType: {
        fontSize: 14,
        color: '#666',
        letterSpacing: 2,
        marginVertical: 5,
    },
    qrContainer: {
        backgroundColor: '#f9f9f9',
        padding: 30,
        borderRadius: 20,
        alignItems: 'center',
        marginVertical: 25,
        width: '100%',
    },
    qrImage: {
        width: 200,
        height: 200,
        backgroundColor: '#fff',
    },
    qrHint: {
        marginTop: 15,
        color: '#888',
        fontSize: 14,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 25,
    },
    statBox: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#eee',
        borderRadius: 12,
        padding: 15,
        alignItems: 'center',
        width: '30%',
    },
    statVal: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    statLab: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
    },
    detailsCard: {
        backgroundColor: '#f8f9fa',
        borderRadius: 15,
        padding: 20,
        width: '100%',
        marginBottom: 30,
    },
    detailItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    detailLab: {
        color: '#666',
        fontSize: 15,
    },
    detailVal: {
        fontWeight: '600',
        color: '#333',
        fontSize: 15,
    },
    actions: {
        width: '100%',
        gap: 15,
        marginBottom: 40,
    },
    shareButton: {
        backgroundColor: '#0a7ea4',
        paddingVertical: 15,
        borderRadius: 10,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
    },
    deleteButton: {
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#dc3545',
        paddingVertical: 15,
        borderRadius: 10,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
    },
    actionText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
