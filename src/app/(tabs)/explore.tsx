
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';

import { Picker } from '@react-native-picker/picker';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/firebaseConfig';

export default function ServiceBookingScreen() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [serviceType, setServiceType] = useState('General Service');
  const [problem, setProblem] = useState('');
  const [loading, setLoading] = useState(false);

  const bookService = async () => {
    if (!name.trim() || !phone.trim() || !address.trim() || !problem.trim()) {
      Alert.alert('Missing Details', 'Please fill in all the fields.');
      return;
    }

    if (!auth.currentUser) {
      Alert.alert('Login Required', 'Please log in before booking a service.');
      return;
    }

    if (!/^[0-9]{10}$/.test(phone.trim())) {
      Alert.alert('Invalid Phone', 'Enter a valid 10-digit phone number.');
      return;
    }

    try {
      setLoading(true);

      await addDoc(collection(db, 'services'), {
        userId: auth.currentUser.uid,
        customerName: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        serviceType,
        problem: problem.trim(),
        status: 'Pending',
        createdAt: serverTimestamp(),
      });

      Alert.alert('Success', 'Your service request has been submitted!');

      setName('');
      setPhone('');
      setAddress('');
      setServiceType('General Service');
      setProblem('');
    } catch (error) {
      console.log('Service booking error:', error);
      Alert.alert('Error', 'Unable to book service. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.logo}>💧 AquaPure</Text>
      <Text style={styles.heading}>Service Booking</Text>
      <Text style={styles.subtitle}>
        Book a water purifier service at your doorstep.
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>Customer Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter 10-digit phone number"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />

        <Text style={styles.label}>Address</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your address"
          value={address}
          onChangeText={setAddress}
          multiline
        />

        <Text style={styles.label}>Service Type</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={serviceType}
            onValueChange={setServiceType}
          >
            <Picker.Item label="General Service" value="General Service" />
            <Picker.Item label="Filter Replacement" value="Filter Replacement" />
            <Picker.Item label="Water Leakage" value="Water Leakage" />
            <Picker.Item label="Installation" value="Installation" />
            <Picker.Item label="Repair" value="Repair" />
          </Picker>
        </View>

        <Text style={styles.label}>Describe Your Problem</Text>
        <TextInput
          style={[styles.input, styles.problemInput]}
          placeholder="Explain the issue..."
          multiline
          value={problem}
          onChangeText={setProblem}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={bookService}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Submitting...' : 'Book Service'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F8FC',
    padding: 18,
  },
  logo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#087EBD',
    marginTop: 45,
  },
  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 20,
    color: '#222',
  },
  subtitle: {
    color: '#666',
    marginTop: 8,
    marginBottom: 20,
  },
  card: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 14,
    marginBottom: 30,
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 8,
    color: '#333',
  },
  input: {
    backgroundColor: '#F4F8FC',
    padding: 13,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 15,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    overflow: 'hidden',
  },
  problemInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#087EBD',
    padding: 16,
    borderRadius: 10,
    marginTop: 25,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
