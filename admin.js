// admin.js
// Vanilla JS for the GlowAtHome admin dashboard: live bookings table + delete.
// Firebase (db) is initialized in admin.html's module script and exposed on
// window.__firebase once ready, since this file is a plain (non-module) script.

let db, collection, getDocs, deleteDoc, doc, onSnapshot;

/**
 * Wires up the Firebase references exposed by the module script in admin.html.
 */
function initFirebase() {
  const fb = window.__firebase;
  if (!fb) {
    console.error('Firebase failed to initialize. Check your firebaseConfig in admin.html.');
    return;
  }
  db = fb.db;
  collection = fb.collection;
  getDocs = fb.getDocs;
  deleteDoc = fb.deleteDoc;
  doc = fb.doc;
  onSnapshot = fb.onSnapshot;

  loadBookings();
}

/**
 * Formats an ISO date string (from the <input type="date">) into a
 * friendlier "DD Mon YYYY" format. Falls back to the raw value if parsing fails.
 */
function formatDate(rawDate) {
  if (!rawDate) return '—';
  const parsed = new Date(rawDate);
  if (isNaN(parsed.getTime())) return rawDate;
  return parsed.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

/**
 * Escapes a value before inserting it into innerHTML, to avoid
 * accidentally rendering booking data (e.g. an address) as markup.
 */
function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = value ?? '';
  return div.innerHTML;
}

/**
 * Subscribes to the "bookings" collection in real time and renders each
 * document as a row in #bookingsTable's tbody.
 */
function loadBookings() {
  const tbody = document.getElementById('bookingsTableBody');
  const countBadge = document.getElementById('bookingCount');
  const bookingsCol = collection(db, 'bookings');

  onSnapshot(
    bookingsCol,
    (snapshot) => {
      if (snapshot.empty) {
        tbody.innerHTML = `<tr><td colspan="8" class="empty-state">No bookings yet.</td></tr>`;
        countBadge.textContent = '0 bookings';
        return;
      }

      countBadge.textContent = `${snapshot.size} booking${snapshot.size === 1 ? '' : 's'}`;

      const rows = snapshot.docs
        .map((docSnap) => {
          const b = docSnap.data();
          return `
            <tr>
              <td>${escapeHtml(b.name)}</td>
              <td>${escapeHtml(b.phone)}</td>
              <td>${escapeHtml(b.email)}</td>
              <td>${escapeHtml(b.service)}</td>
              <td>${formatDate(b.date)}</td>
              <td>${escapeHtml(b.time)}</td>
              <td class="wrap-cell">${escapeHtml(b.address)}</td>
              <td><button class="btn-delete" onclick="deleteBooking('${docSnap.id}')">Delete</button></td>
            </tr>
          `;
        })
        .join('');

      tbody.innerHTML = rows;
    },
    (err) => {
      console.error('Failed to load bookings:', err);
      tbody.innerHTML = `<tr><td colspan="8" class="empty-state">Could not load bookings. Check your Firebase config.</td></tr>`;
    }
  );
}

/**
 * Deletes a booking document by ID, after user confirmation.
 * Attached to window so the inline onclick="deleteBooking(id)" handlers work.
 */
async function deleteBooking(id) {
  if (!confirm('Delete this booking? This cannot be undone.')) return;
  try {
    await deleteDoc(doc(db, 'bookings', id));
  } catch (err) {
    console.error('Delete failed:', err);
    alert('Could not delete this booking. Please try again.');
  }
}
window.deleteBooking = deleteBooking;

// ===================== INIT =====================
document.addEventListener('DOMContentLoaded', () => {
  if (window.__firebase) {
    initFirebase();
  } else {
    window.addEventListener('firebase-ready', initFirebase);
  }
});