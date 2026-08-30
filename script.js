async function submitBookingForm(e) {
  e.preventDefault();
  const form = e.target;
  const submitBtn = form.querySelector('.btn-submit');

  const booking = {
    name: form.name.value.trim(),
    phone: form.phone.value.trim(),
    email: form.email.value.trim(),
    service: form.service.value,
    date: form.date.value,
    time: form.time.value,
    address: form.address.value.trim(),
    notes: form.notes.value.trim(),
    status: 'Pending',
    source: 'Main Form'
  };

  if (!db) {
    alert('Booking system is not connected yet. Please add your Firebase config in index.html.');
    return;
  }

  try {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Booking...';
    await addDoc(collection(db, 'bookings'), {...booking, createdAt: serverTimestamp() });
    
    // NEW: Show success message instead of alert
    document.getElementById('booking').style.display = 'none';
    document.getElementById('successMessage').style.display = 'block';
    form.reset();

  } catch (err) {
    console.error('Booking failed:', err);
    alert('Something went wrong while submitting your booking. Please try again.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Confirm Booking';
  }
}