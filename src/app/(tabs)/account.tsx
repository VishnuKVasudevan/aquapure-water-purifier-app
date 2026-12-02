
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';

import {
  doc,
  getDoc,
  setDoc,
} from 'firebase/firestore';

import { auth, db } from '@/firebaseConfig';

export default function AccountScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [isRegister, setIsRegister] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        try {
          const profileRef = doc(db, 'users', currentUser.uid);
          const profileSnap = await getDoc(profileRef);

          if (profileSnap.exists()) {
            const data = profileSnap.data();
            setName(data.name || '');
            setPhone(data.phone || '');
            setAddress(data.address || '');
          } else {
            setName('');
            setPhone('');
            setAddress('');
          }
        } catch (error) {
          console.log('Profile loading error:', error);
        }
      }
    });

    return unsubscribe;
  }, []);

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password.');
      return;
    }

    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password);
        Alert.alert('Success', 'Account created successfully!');
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        Alert.alert('Success', 'Login successful!');
      }
    } catch (error: any) {
      Alert.alert('Authentication Error', error.message);
    }
  };

  const saveProfile = async () => {
    if (!user) return;

    if (!name.trim() || !phone.trim() || !address.trim()) {
      Alert.alert('Required', 'Please fill all profile details.');
      return;
    }

    try {
      setSaving(true);

      await setDoc(doc(db, 'users', user.uid), {
        name: name.trim(),
        email: user.email,
        phone: phone.trim(),
        address: address.trim(),
      });

      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.log('Profile save error:', error);
      Alert.alert('Error', 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setName('');
      setPhone('');
      setAddress('');
      Alert.alert('Success', 'Logged out successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  if (user) {
    return (
      <ScrollView style={styles.container}>
        <Text style={styles.title}>My Profile</Text>
        <Text style={styles.subtitle}>Manage your account details</Text>

        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your full name"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={[styles.input, styles.readOnly]}
          value={user.email || ''}
          editable={false}
        />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter phone number"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />

        <Text style={styles.label}>Delivery Address</Text>
        <TextInput
          style={[styles.input, styles.address]}
          placeholder="Enter your address"
          multiline
          value={address}
          onChangeText={setAddress}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={saveProfile}
          disabled={saving}
        >
          <Text style={styles.buttonText}>
            {saving ? 'Saving...' : 'Save Profile'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AquaPure</Text>

      <Text style={styles.subtitle}>
        {isRegister ? 'Create Your Account' : 'Customer Login'}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Email address"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={handleAuth}>
        <Text style={styles.buttonText}>
          {isRegister ? 'Register' : 'Login'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setIsRegister(!isRegister)}>
        <Text style={styles.switchText}>
          {isRegister
            ? 'Already have an account? Login'
            : "Don't have an account? Register"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f8fb',
    padding: 25,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#087e8b',
    textAlign: 'center',
    marginTop: 45,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 25,
    marginTop: 10,
    color: '#123b52',
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#123b52',
    marginBottom: 7,
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  readOnly: {
    color: '#777',
    backgroundColor: '#e9eef2',
  },
  address: {
    height: 90,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#087e8b',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  logoutButton: {
    backgroundColor: '#d9534f',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 40,
  },
  buttonText: {
    color: 'white',
    fontSize: 17,
    fontWeight: 'bold',
  },
  switchText: {
    textAlign: 'center',
    color: '#087e8b',
    marginTop: 25,
    fontWeight: 'bold',
  },
});
