// Sembunyikan halaman sampai status login dicek
document.documentElement.style.visibility = 'hidden';
db.auth.getSession().then(({ data }) => {
  if (!data.session) { location.replace('login.html'); return; }
  document.documentElement.style.visibility = 'visible';
});
function logout() {
  db.auth.signOut().then(() => location.replace('login.html'));
}
