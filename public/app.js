// Initialize Firebase (must be before DOMContentLoaded logic)
const firebaseConfig = {
  apiKey: 'AIzaSyCQrPVpxmMEQefsBVZqhHmdLf151fcuBX0',
  authDomain: 'campus-connect-fbb65.firebaseapp.com',
  projectId: 'campus-connect-fbb65',
  storageBucket: 'campus-connect-fbb65.appspot.com', // fixed typo: .app -> .appspot.com
  messagingSenderId: '599736894840',
  appId: '1:599736894840:web:15ec32aacec5648667748d',
  measurementId: 'G-LDC3PJ4SL2',
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const authForm = document.getElementById('authForm');
  const resetForm = document.getElementById('resetForm');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const resetEmailInput = document.getElementById('resetEmail');
  const loginBtn = document.getElementById('loginBtn');
  const registerBtn = document.getElementById('registerBtn');
  const resetPasswordBtn = document.getElementById('resetPasswordBtn');
  const forgotPasswordLink = document.getElementById('forgotPasswordLink');
  const backToLoginLink = document.getElementById('backToLoginLink');
  const statusMessage = document.getElementById('statusMessage');

  // Toggle between auth and reset forms
  function toggleForms(showAuth) {
    if (authForm && resetForm) {
      authForm.style.display = showAuth ? 'block' : 'none';
      resetForm.style.display = showAuth ? 'none' : 'block';
    }
  }

  // Show status message
  function showStatus(message, type = 'info') {
    if (statusMessage) {
      statusMessage.textContent = message;
      statusMessage.className = `status-${type}`;
    }
  }

  // Login Function
  if (loginBtn) {
    loginBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      const email = emailInput.value;
      const password = passwordInput.value;

      if (!email || !password) {
        showStatus('Please fill in all fields', 'error');
        return;
      }

      try {
        showStatus('Signing in...', 'info');
        const userCredential = await auth.signInWithEmailAndPassword(
          email,
          password
        );

        // Update last login in Firestore
        await db.collection('users').doc(userCredential.user.uid).set(
          {
            lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
          },
          { merge: true }
        );

        showStatus('Login successful! Redirecting...', 'success');
        setTimeout(() => (window.location.href = 'dashboard.html'), 1500);
      } catch (error) {
        handleAuthError(error);
      }
    });
  }

  // Register Function
  if (registerBtn) {
    registerBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      const email = emailInput.value;
      const password = passwordInput.value;

      if (!email || !password) {
        showStatus('Please fill in all fields', 'error');
        return;
      }

      if (password.length < 6) {
        showStatus('Password must be at least 6 characters', 'error');
        return;
      }

      try {
        showStatus('Creating account...', 'info');
        const userCredential = await auth.createUserWithEmailAndPassword(
          email,
          password
        );

        // Create user document in Firestore
        await db.collection('users').doc(userCredential.user.uid).set({
          email: email,
          createdAt: firebase.firestore.FieldValue.serverTimestamp(),
          lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
          role: 'student',
        });

        showStatus('Account created successfully!', 'success');
      } catch (error) {
        handleAuthError(error);
      }
    });
  }

  // Password Reset Function
  if (resetPasswordBtn) {
    resetPasswordBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      const email = resetEmailInput.value;

      if (!email) {
        showStatus('Please enter your email', 'error');
        return;
      }

      try {
        showStatus('Sending reset email...', 'info');
        await auth.sendPasswordResetEmail(email);
        showStatus('Password reset email sent! Check your inbox.', 'success');
        toggleForms(true);
      } catch (error) {
        handleAuthError(error);
      }
    });
  }

  // Forgot Password Link
  if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener('click', (e) => {
      e.preventDefault();
      toggleForms(false);
    });
  }

  // Back to Login Link
  if (backToLoginLink) {
    backToLoginLink.addEventListener('click', (e) => {
      e.preventDefault();
      toggleForms(true);
    });
  }

  // Handle auth errors
  function handleAuthError(error) {
    let message = 'An error occurred';

    switch (error.code) {
      case 'auth/invalid-email':
        message = 'Invalid email address';
        break;
      case 'auth/user-disabled':
        message = 'Account disabled';
        break;
      case 'auth/user-not-found':
        message = 'Account not found';
        break;
      case 'auth/wrong-password':
        message = 'Incorrect password';
        break;
      case 'auth/email-already-in-use':
        message = 'Email already in use';
        break;
      case 'auth/weak-password':
        message = 'Password should be at least 6 characters';
        break;
      case 'auth/too-many-requests':
        message = 'Too many attempts. Try again later.';
        break;
      default:
        message = error.message;
    }

    showStatus(message, 'error');
    console.error('Auth error:', error);
  }

  // Check auth state
  auth.onAuthStateChanged((user) => {
    if (user) {
      console.log('User logged in:', user.email);
      // You can redirect logged-in users here if needed
    }
  });
});
