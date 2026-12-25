// Theme Toggle Logic
function toggleTheme(e) {
  e.preventDefault();
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  
  if (newTheme === 'dark') {
    document.body.classList.add('dark-mode');
  } else {
    document.body.classList.remove('dark-mode');
  }
  
  localStorage.setItem('theme', newTheme);
}

document.addEventListener('DOMContentLoaded', () => {
  const toggleDesk = document.getElementById('theme-toggle-desktop');
  if (toggleDesk) toggleDesk.addEventListener('click', toggleTheme);

  const toggleMob = document.getElementById('theme-toggle-mobile');
  if (toggleMob) toggleMob.addEventListener('click', toggleTheme);
});