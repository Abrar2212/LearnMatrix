// Paste this in your browser console (F12) to debug admin status

console.clear();
console.log('=== Admin Dashboard Debug ===\n');

// 1. Check localStorage
const token = localStorage.getItem('accessToken');
console.log('1. Token exists:', !!token);

// 2. Test API
if (token) {
    fetch('http://localhost:8080/api/profile/me', {
        headers: { 'Authorization': 'Bearer ' + token }
    })
    .then(r => r.json())
    .then(data => {
        console.log('2. API Response:', data);
        console.log('3. isAdmin value:', data.isAdmin);
        console.log('4. User roles:', data);
        
        if (data.isAdmin === true) {
            console.log('\n✅ Backend says you ARE admin!');
            console.log('   If sidebar not showing, it\'s a React state issue.');
        } else {
            console.log('\n❌ Backend says you are NOT admin!');
            console.log('   Check database: SELECT * FROM user_roles WHERE user_id = ' + data.id);
        }
    })
    .catch(err => console.error('API Error:', err));
} else {
    console.log('❌ No token found. Please log in.');
}
