
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';

import { useCart } from '@/context/CartContext';
import { db, auth } from '@/firebaseConfig';

import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  getDoc,
} from 'firebase/firestore';

export default function CheckoutScreen() {
  const { cart, totalItems, totalAmount } = useCart();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState('Cash on Delivery');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      const currentUser = auth.currentUser;

      if (!currentUser) return;

      try {
        const profileRef = doc(db, 'users', currentUser.uid);
        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {
          const data = profileSnap.data();

          setName(data.name || '');
          setPhone(data.phone || '');
          setAddress(data.address || '');
        }
      } catch (error) {
        console.log('Profile loading error:', error);
      }
    };

    loadProfile();
  }, []);

  const placeOrder = async () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      Alert.alert('Required', 'Please fill all customer details.');
      return;
    }

    if (cart.length === 0) {
      Alert.alert('Empty Cart', 'Please add products first.');
      return;
    }

    const currentUser = auth.currentUser;

    if (!currentUser) {
      Alert.alert('Login Required', 'Please login before ordering.');
      return;
    }

    try {
      setLoading(true);

      const docRef = await addDoc(collection(db, 'orders'), {
        userId: currentUser.uid,
        customerName: name,
        phone: phone,
        address: address,
        paymentMethod: payment,

        items: cart.map(item => ({
          productId: item.id,
          productName: item.name,
          price: item.price,
          quantity: item.quantity,
        })),

        totalItems: totalItems,
        totalAmount: totalAmount,
        status: 'Pending',
        createdAt: serverTimestamp(),
      });

      console.log('Order saved:', docRef.id);

      Alert.alert(
        'Order Successful!',
        'Your order has been placed successfully.'
      );

      setName('');
      setPhone('');
      setAddress('');

    } catch (error) {
      console.log('Order Error:', error);

      Alert.alert('Error', 'Could not save your order.');

    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Checkout</Text>

      <Text style={styles.section}>Customer Details</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your full name"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Enter phone number"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      <TextInput
        style={[styles.input, styles.address]}
        placeholder="Enter delivery address"
        multiline
        value={address}
        onChangeText={setAddress}
      />

      <Text style={styles.section}>Payment Method</Text>

      <TouchableOpacity
        style={styles.payment}
        onPress={() => setPayment('Cash on Delivery')}
      >
        <Text>
          {payment === 'Cash on Delivery' ? '🔘' : '⚪'} Cash on Delivery
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.payment}
        onPress={() => setPayment('UPI')}
      >
        <Text>
          {payment === 'UPI' ? '🔘' : '⚪'} UPI
        </Text>
      </TouchableOpacity>

      <View style={styles.summary}>
        <Text style={styles.section}>Order Summary</Text>
        <Text>Total Items: {totalItems}</Text>

        <Text style={styles.total}>
          Total Amount: ₹{totalAmount.toLocaleString('en-IN')}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={placeOrder}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Placing Order...' : 'Place Order'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F8FC',
    padding: 20,
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#087EBD',
    marginTop: 45,
    marginBottom: 25,
  },
  section: {
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 15,
    marginTop: 15,
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 16,
  },
  address: {
    height: 100,
    textAlignVertical: 'top',
  },
  payment: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  summary: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 12,
    marginTop: 20,
  },
  total: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#087EBD',
    marginTop: 12,
  },
  button: {
    backgroundColor: '#087EBD',
    padding: 17,
    borderRadius: 10,
    marginTop: 25,
    marginBottom: 40,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 17,
    textAlign: 'center',
  },
});
