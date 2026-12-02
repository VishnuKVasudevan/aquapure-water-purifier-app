
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

import { useCart } from '@/context/CartContext';
import { Link } from 'expo-router';

export default function CartScreen() {
  const {
    cart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    totalItems,
    totalAmount,
  } = useCart();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>🛒 My Cart</Text>

      {cart.length === 0 ? (
        <Text style={styles.empty}>
          Your cart is empty!
        </Text>
      ) : (
        <>
          {cart.map((item) => (
            <View style={styles.card} key={item.id}>
              <Text style={styles.icon}>{item.icon}</Text>

              <View style={styles.details}>
                <Text style={styles.name}>
                  {item.name}
                </Text>

                <Text style={styles.price}>
                  ₹{item.price.toLocaleString('en-IN')}
                </Text>

                <View style={styles.quantityRow}>
                  <TouchableOpacity
                    style={styles.quantityButton}
                    onPress={() => decreaseQuantity(item.id)}
                  >
                    <Text style={styles.buttonText}>−</Text>
                  </TouchableOpacity>

                  <Text style={styles.quantity}>
                    {item.quantity}
                  </Text>

                  <TouchableOpacity
                    style={styles.quantityButton}
                    onPress={() => increaseQuantity(item.id)}
                  >
                    <Text style={styles.buttonText}>+</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={() => removeFromCart(item.id)}
                >
                  <Text style={styles.remove}>
                    Remove
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>
              Order Summary
            </Text>

            <Text>Total Items: {totalItems}</Text>

            <Text style={styles.total}>
              Total Amount: ₹{totalAmount.toLocaleString('en-IN')}
            </Text>

            <Link href="/checkout" asChild>
                <TouchableOpacity style={styles.checkout}>
                    <Text style={styles.checkoutText}>
                        Proceed to Checkout
                    </Text>
                </TouchableOpacity>
            </Link>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F8FC',
    padding: 18,
  },
  heading: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#087EBD',
    marginTop: 45,
    marginBottom: 25,
  },
  empty: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 50,
    color: '#777',
  },
  card: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    flexDirection: 'row',
  },
  icon: {
    fontSize: 40,
    marginRight: 15,
  },
  details: {
    flex: 1,
  },
  name: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  price: {
    color: '#087EBD',
    fontSize: 16,
    marginTop: 5,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 15,
  },
  quantityButton: {
    backgroundColor: '#087EBD',
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
  },
  quantity: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  remove: {
    color: 'red',
    marginTop: 12,
  },
  summary: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 30,
  },
  summaryTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  total: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#087EBD',
    marginTop: 12,
  },
  checkout: {
    backgroundColor: '#087EBD',
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },
  checkoutText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16,
  },
});
