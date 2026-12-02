
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';

import { Link } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

import { useCart } from '@/context/CartContext';
import { auth, db } from '@/firebaseConfig';

const products = [
  // Water Purifiers
  { id: 1, name: 'RO Water Purifier', price: 12500, icon: '💧', category: 'Purifiers' },
  { id: 2, name: 'UV Water Purifier', price: 8500, icon: '🚰', category: 'Purifiers' },
  { id: 3, name: 'UF Water Purifier', price: 7500, icon: '💦', category: 'Purifiers' },
  { id: 4, name: 'RO + UV Purifier', price: 14500, icon: '💧', category: 'Purifiers' },
  { id: 5, name: 'RO + UV + UF Purifier', price: 16500, icon: '🚰', category: 'Purifiers' },
  { id: 6, name: 'Copper RO Purifier', price: 18000, icon: '🫗', category: 'Purifiers' },
  { id: 7, name: 'Alkaline Water Purifier', price: 19500, icon: '💧', category: 'Purifiers' },
  { id: 8, name: 'Wall Mount Purifier', price: 11000, icon: '🚰', category: 'Purifiers' },
  { id: 9, name: 'Table Top Purifier', price: 9500, icon: '💦', category: 'Purifiers' },
  { id: 10, name: 'Commercial RO Purifier', price: 32000, icon: '🏭', category: 'Purifiers' },

  // Dispensers
  { id: 11, name: 'Water Dispenser', price: 6500, icon: '🧊', category: 'Dispensers' },
  { id: 12, name: 'Hot and Cold Dispenser', price: 8500, icon: '🚰', category: 'Dispensers' },
  { id: 13, name: 'Bottom Loading Dispenser', price: 9500, icon: '🧊', category: 'Dispensers' },
  { id: 14, name: 'Table Top Dispenser', price: 3500, icon: '🥤', category: 'Dispensers' },
  { id: 15, name: 'Bottle Water Dispenser', price: 2500, icon: '🫗', category: 'Dispensers' },
  { id: 16, name: 'Office Water Dispenser', price: 10500, icon: '🏢', category: 'Dispensers' },
  { id: 17, name: 'Mini Water Dispenser', price: 2800, icon: '🥤', category: 'Dispensers' },
  { id: 18, name: 'Stainless Steel Dispenser', price: 7500, icon: '🧊', category: 'Dispensers' },

  // Pumps
  { id: 19, name: 'RO Booster Pump', price: 1800, icon: '⚙️', category: 'Pumps' },
  { id: 20, name: 'RO High Pressure Pump', price: 2500, icon: '🔧', category: 'Pumps' },
  { id: 21, name: 'Water Feed Pump', price: 1500, icon: '⚙️', category: 'Pumps' },
  { id: 22, name: 'Automatic Water Pump', price: 3200, icon: '🔧', category: 'Pumps' },
  { id: 23, name: 'Booster Pump 100 GPD', price: 2200, icon: '⚙️', category: 'Pumps' },
  { id: 24, name: 'Booster Pump 200 GPD', price: 3500, icon: '🔧', category: 'Pumps' },
  { id: 25, name: 'Submersible Water Pump', price: 4500, icon: '💧', category: 'Pumps' },
  { id: 26, name: 'Pressure Pump', price: 2800, icon: '⚙️', category: 'Pumps' },

  // Filters
  { id: 27, name: 'RO Filter', price: 1200, icon: '⚙️', category: 'Filters' },
  { id: 28, name: 'Sediment Filter', price: 350, icon: '🔹', category: 'Filters' },
  { id: 29, name: 'Carbon Filter', price: 550, icon: '⚫', category: 'Filters' },
  { id: 30, name: 'Pre Carbon Filter', price: 450, icon: '⚫', category: 'Filters' },
  { id: 31, name: 'Post Carbon Filter', price: 650, icon: '⚙️', category: 'Filters' },
  { id: 32, name: 'UF Filter', price: 900, icon: '💧', category: 'Filters' },
  { id: 33, name: 'UV Filter', price: 1100, icon: '🔆', category: 'Filters' },
  { id: 34, name: 'Inline Filter', price: 750, icon: '⚙️', category: 'Filters' },
  { id: 35, name: 'Mineral Filter', price: 850, icon: '💎', category: 'Filters' },
  { id: 36, name: 'Alkaline Filter', price: 1400, icon: '💧', category: 'Filters' },
  { id: 37, name: 'Iron Removal Filter', price: 1800, icon: '⚙️', category: 'Filters' },
  { id: 38, name: 'Water Softener Filter', price: 2200, icon: '💦', category: 'Filters' },

  // Spare Parts
  { id: 39, name: 'RO Membrane 75 GPD', price: 1500, icon: '🔧', category: 'Spare Parts' },
  { id: 40, name: 'RO Membrane 100 GPD', price: 1900, icon: '🔧', category: 'Spare Parts' },
  { id: 41, name: 'RO Membrane Housing', price: 450, icon: '⚙️', category: 'Spare Parts' },
  { id: 42, name: 'Filter Housing', price: 350, icon: '🔩', category: 'Spare Parts' },
  { id: 43, name: 'Solenoid Valve', price: 650, icon: '🔧', category: 'Spare Parts' },
  { id: 44, name: 'Float Valve', price: 250, icon: '⚙️', category: 'Spare Parts' },
  { id: 45, name: 'SMPS Power Supply', price: 850, icon: '🔌', category: 'Spare Parts' },
  { id: 46, name: 'RO Connector Set', price: 300, icon: '🔩', category: 'Spare Parts' },
  { id: 47, name: 'Water Tap', price: 200, icon: '🚰', category: 'Spare Parts' },
  { id: 48, name: 'Storage Tank 8L', price: 1800, icon: '🛢️', category: 'Spare Parts' },
  { id: 49, name: 'Storage Tank 12L', price: 2500, icon: '🛢️', category: 'Spare Parts' },
  { id: 50, name: 'Flow Restrictor', price: 180, icon: '⚙️', category: 'Spare Parts' },
  { id: 51, name: 'Auto Shut Off Valve', price: 400, icon: '🔧', category: 'Spare Parts' },
  { id: 52, name: 'RO Pipe Set', price: 350, icon: '〰️', category: 'Spare Parts' },
  { id: 53, name: 'Water Level Sensor', price: 550, icon: '📡', category: 'Spare Parts' },
  { id: 54, name: 'TDS Controller', price: 950, icon: '⚙️', category: 'Spare Parts' },
];

const categories = ['All', 'Purifiers', 'Dispensers', 'Pumps', 'Filters', 'Spare Parts'];

export default function HomeScreen() {
  const { addToCart, totalItems, totalAmount } = useCart();

  const [isApprovedDealer, setIsApprovedDealer] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setIsApprovedDealer(false);
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));

        if (userDoc.exists()) {
          const data = userDoc.data();
          setIsApprovedDealer(
            data.role === 'DEALER' && data.status === 'APPROVED'
          );
        } else {
          setIsApprovedDealer(false);
        }
      } catch (error) {
        console.log('Dealer check error:', error);
        setIsApprovedDealer(false);
      }
    });

    return unsubscribe;
  }, []);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>💧 AquaPure</Text>
          <Text style={styles.subtitle}>Pure Water, Healthy Life</Text>
        </View>
        <Text style={styles.cartCount}>🛒 {totalItems}</Text>
      </View>

      {isApprovedDealer && (
        <View style={styles.dealerBanner}>
          <Text style={styles.dealerText}>
            🏪 Dealer Account – Wholesale Prices (10% OFF)
          </Text>
        </View>
      )}

      <Link href="/cart" asChild>
        <TouchableOpacity style={styles.cartButton}>
          <Text style={styles.cartButtonText}>Open My Cart 🛒</Text>
        </TouchableOpacity>
      </Link>

      <TextInput
        placeholder="Search products..."
        style={styles.search}
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Pure Water for Your Family</Text>
        <Text style={styles.bannerText}>
          Find the best water purifiers and accessories here!
        </Text>
      </View>

      <Text style={styles.heading}>Categories</Text>

      <View style={styles.categories}>
        {categories.map(category => (
          <TouchableOpacity
            key={category}
            style={[
              styles.category,
              selectedCategory === category && styles.selectedCategory,
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category && styles.selectedCategoryText,
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.heading}>
        Products ({filteredProducts.length})
      </Text>

      {filteredProducts.map(product => {
        const displayPrice = isApprovedDealer
          ? Math.round(product.price * 0.9)
          : product.price;

        const cartProduct = {
          id: product.id,
          name: product.name,
          price: displayPrice,
          icon: product.icon,
        };

        return (
          <View style={styles.productCard} key={product.id}>
            <Text style={styles.productIcon}>{product.icon}</Text>

            <View style={styles.productDetails}>
              <Text style={styles.productName}>{product.name}</Text>
              <Text style={styles.productCategory}>{product.category}</Text>

              {isApprovedDealer && (
                <Text style={styles.oldPrice}>
                  Regular Price: ₹{product.price.toLocaleString('en-IN')}
                </Text>
              )}

              <Text style={styles.price}>
                ₹{displayPrice.toLocaleString('en-IN')}
              </Text>

              <TouchableOpacity
                style={styles.addButton}
                onPress={() => {
                  addToCart(cartProduct);
                  Alert.alert('Success', 'Product added to cart!');
                }}
              >
                <Text style={styles.addButtonText}>Add to Cart</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      })}

      {filteredProducts.length === 0 && (
        <Text style={styles.noProducts}>No products found.</Text>
      )}

      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>Cart Summary</Text>
        <Text>Total Items: {totalItems}</Text>
        <Text style={styles.total}>
          Total Amount: ₹{totalAmount.toLocaleString('en-IN')}
        </Text>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 45,
  },
  logo: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#087EBD',
  },
  subtitle: {
    color: '#555',
    marginTop: 5,
  },
  cartCount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#087EBD',
  },
  dealerBanner: {
    backgroundColor: '#DDF5E5',
    padding: 12,
    borderRadius: 10,
    marginTop: 18,
  },
  dealerText: {
    color: '#166534',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  cartButton: {
    backgroundColor: '#087EBD',
    padding: 13,
    borderRadius: 10,
    marginTop: 20,
  },
  cartButtonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 16,
  },
  search: {
    backgroundColor: 'white',
    padding: 14,
    borderRadius: 10,
    marginTop: 20,
  },
  banner: {
    backgroundColor: '#087EBD',
    padding: 22,
    borderRadius: 15,
    marginTop: 20,
  },
  bannerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  bannerText: {
    color: 'white',
    marginTop: 8,
  },
  heading: {
    fontSize: 21,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 12,
    color: '#222',
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  category: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 10,
  },
  categoryText: {
    color: '#333',
    fontWeight: '500',
  },
  selectedCategory: {
    backgroundColor: '#087EBD',
  },
  selectedCategoryText: {
    color: 'white',
  },
  productCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  productIcon: {
    fontSize: 40,
    marginRight: 18,
  },
  productDetails: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  productCategory: {
    color: '#777',
    fontSize: 12,
    marginTop: 3,
  },
  oldPrice: {
    fontSize: 13,
    color: '#777',
    marginTop: 5,
  },
  price: {
    fontSize: 16,
    color: '#087EBD',
    marginTop: 5,
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#087EBD',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  addButtonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  noProducts: {
    textAlign: 'center',
    marginTop: 25,
    color: '#777',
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
    marginBottom: 10,
  },
  total: {
    fontWeight: 'bold',
    fontSize: 17,
    marginTop: 10,
    color: '#087EBD',
  },
});
