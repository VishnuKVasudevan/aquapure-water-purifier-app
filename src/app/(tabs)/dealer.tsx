
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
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
  setDoc,
  getDoc,
} from 'firebase/firestore';

import { auth, db } from '@/firebaseConfig';

export default function DealerScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const [user, setUser] = useState<User | null>(null);
  const [dealerData, setDealerData] = useState<any>(null);
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        try {
          const userDoc = await getDoc(
            doc(db, 'users', currentUser.uid)
          );

          if (userDoc.exists()) {
            setDealerData(userDoc.data());
          } else {
            setDealerData(null);
          }
        } catch (error) {
          console.log(error);
        }
      } else {
        setDealerData(null);
      }
    });

    return unsubscribe;
  }, []);

  const handleAuth = async () => {
    if (!email || !password || (isRegister && !name.trim())) {
      Alert.alert('Required', 'Please fill all required fields.');
      return;
    }

    try {
      setLoading(true);

      if (isRegister) {
        const result = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

        const newDealer = {
          name: name.trim(),
          email: email,
          role: 'DEALER',
          status: 'PENDING',
        };

        await setDoc(
          doc(db, 'users', result.user.uid),
          newDealer
        );

        setDealerData(newDealer);

        Alert.alert(
          'Registration Successful',
          'Your dealer account is waiting for admin approval.'
        );

      } else {
        const result = await signInWithEmailAndPassword(
          auth,
          email,
          password
        );

        const userDoc = await getDoc(
          doc(db, 'users', result.user.uid)
        );

        if (!userDoc.exists() || userDoc.data().role !== 'DEALER') {
          await signOut(auth);
          Alert.alert(
            'Access Denied',
            'This account is not registered as a dealer.'
          );
          return;
        }

        setDealerData(userDoc.data());

        Alert.alert('Success', 'Dealer login successful!');
      }

    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setDealerData(null);
    setEmail('');
    setPassword('');
    setName('');
  };

  if (user && dealerData?.role === 'DEALER') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>AquaPure Dealer Portal</Text>

        <Text style={styles.info}>
          Welcome, {dealerData.name}
        </Text>

        <Text style={styles.email}>{user.email}</Text>

        <Text style={styles.status}>
          Account Status: {dealerData.status}
        </Text>

        {dealerData.status === 'PENDING' ? (
          <Text style={styles.message}>
            Your account is waiting for admin approval.
          </Text>
        ) : dealerData.status === 'APPROVED' ? (
          <Text style={styles.message}>
            Your dealer account is approved!
          </Text>
        ) : (
          <Text style={styles.message}>
            Your dealer account has not been approved.
          </Text>
        )}

        <TouchableOpacity
          style={styles.button}
          onPress={handleLogout}
        >
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (user && !dealerData) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Dealer Portal</Text>
        <Text style={styles.message}>Loading dealer account...</Text>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AquaPure</Text>

      <Text style={styles.subtitle}>Dealer Portal</Text>

      <Text style={styles.heading}>
        {isRegister ? 'Dealer Registration' : 'Dealer Login'}
      </Text>

      {isRegister && (
        <TextInput
          style={styles.input}
          placeholder="Dealer / Business Name"
          value={name}
          onChangeText={setName}
        />
      )}

      <TextInput
        style={styles.input}
        placeholder="Email Address"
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

      <TouchableOpacity
        style={styles.button}
        onPress={handleAuth}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading
            ? 'Please wait...'
            : isRegister
              ? 'Register as Dealer'
              : 'Dealer Login'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => setIsRegister(!isRegister)}
      >
        <Text style={styles.switchText}>
          {isRegister
            ? 'Already registered? Login'
            : "New dealer? Register here"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f8fb',
    justifyContent: 'center',
    padding: 25,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#087e8b',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 20,
    color: '#123b52',
    textAlign: 'center',
    marginBottom: 25,
  },
  heading: {
    fontSize: 19,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  button: {
    backgroundColor: '#087e8b',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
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
  info: {
    fontSize: 21,
    textAlign: 'center',
    marginTop: 20,
  },
  email: {
    textAlign: 'center',
    marginTop: 10,
  },
  status: {
    textAlign: 'center',
    fontWeight: 'bold',
    marginTop: 25,
    fontSize: 17,
  },
  message: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#087e8b',
  },
});
