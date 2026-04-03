import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import api from '../services/api';

export default function CreatePromotion() {
    const [formData, setFormData] = useState({
        code: '',
        type: 'percentage',
        discountPercent: '',
        maxUsages: '',
        validFrom: '',
        validTo: '',
        priority: '0',
    });
    const [loading, setLoading] = useState(false);

    const handleInputChange = (name, value) => {
        setFormData({ ...formData, [name]: value });
    };

    const handleCreate = async () => {
        if (!formData.code || !formData.type) {
            Alert.alert('Error', 'Please fill in required fields (Code and Type)');
            return;
        }

        setLoading(true);
        try {
            const validFrom = formData.validFrom ? new Date(formData.validFrom) : undefined;
            const validTo = formData.validTo ? new Date(formData.validTo) : undefined;

            if (validFrom && isNaN(validFrom.getTime())) {
                Alert.alert('Error', 'Invalid Start Date format. Use YYYY-MM-DD');
                setLoading(false);
                return;
            }
            if (validTo && isNaN(validTo.getTime())) {
                Alert.alert('Error', 'Invalid Ex expiry Date format. Use YYYY-MM-DD');
                setLoading(false);
                return;
            }

            const payload = {
                ...formData,
                discountPercent: formData.discountPercent ? parseFloat(formData.discountPercent) : undefined,
                maxUsages: formData.maxUsages ? parseInt(formData.maxUsages) : undefined,
                priority: parseInt(formData.priority) || 0,
                validFrom,
                validTo,
            };

            await api.post('/promotions', payload);
            Alert.alert('Success', 'Promotion created successfully!');
            router.back();
        } catch (error) {
            console.error('Create promotion error:', error.response?.data || error.message);
            const data = error.response?.data;
            const msg = data?.error || data?.message || 'Failed to create promotion';
            Alert.alert('Error', msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>New Promotion</Text>
            </View>

            <View style={styles.form}>
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Promotion Code *</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. SUMMER2024"
                        value={formData.code}
                        onChangeText={(v) => handleInputChange('code', v)}
                        autoCapitalize="characters"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Type *</Text>
                    <View style={styles.typeSelector}>
                        {['percentage', 'fixed', 'buyX_getY'].map((type) => (
                            <TouchableOpacity
                                key={type}
                                style={[styles.typeOption, formData.type === type && styles.typeSelected]}
                                onPress={() => handleInputChange('type', type)}
                            >
                                <Text style={[styles.typeText, formData.type === type && styles.typeTextSelected]}>
                                    {type.replace('_', ' ')}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>
                        {formData.type === 'percentage' ? 'Discount Percentage (%)' : 'Discount Amount (Fixed Value)'}
                    </Text>
                    <TextInput
                        style={styles.input}
                        placeholder={formData.type === 'percentage' ? 'e.g. 20 for 20%' : 'e.g. 2000'}
                        value={formData.discountPercent}
                        onChangeText={(v) => handleInputChange('discountPercent', v)}
                        keyboardType="numeric"
                    />
                    <Text style={styles.helpText}>
                        {formData.type === 'percentage'
                            ? 'The order total will be reduced by this percentage.'
                            : 'This specific amount will be deducted from the total.'}
                    </Text>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Max Usages</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. 100"
                        value={formData.maxUsages}
                        onChangeText={(v) => handleInputChange('maxUsages', v)}
                        keyboardType="numeric"
                    />
                </View>

                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                        <Text style={styles.label}>Valid From</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="YYYY-MM-DD"
                            value={formData.validFrom}
                            onChangeText={(v) => handleInputChange('validFrom', v)}
                        />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Valid To</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="YYYY-MM-DD"
                            value={formData.validTo}
                            onChangeText={(v) => handleInputChange('validTo', v)}
                        />
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Priority</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="0"
                        value={formData.priority}
                        onChangeText={(v) => handleInputChange('priority', v)}
                        keyboardType="numeric"
                    />
                </View>

                <TouchableOpacity style={styles.createButton} onPress={handleCreate} disabled={loading}>
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Publish Promotion</Text>}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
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
    form: {
        padding: 20,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
        marginBottom: 8,
    },
    helpText: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
        fontStyle: 'italic',
    },
    input: {
        backgroundColor: '#f9f9f9',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 10,
        padding: 12,
        fontSize: 16,
    },
    typeSelector: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    typeOption: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#0a7ea4',
    },
    typeSelected: {
        backgroundColor: '#0a7ea4',
    },
    typeText: {
        color: '#0a7ea4',
        textTransform: 'capitalize',
    },
    typeTextSelected: {
        color: '#fff',
    },
    row: {
        flexDirection: 'row',
    },
    createButton: {
        backgroundColor: '#28a745',
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 40,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
