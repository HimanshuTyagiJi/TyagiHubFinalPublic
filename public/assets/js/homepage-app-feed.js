/* Shared English/Hindi app-home recent guides and safety feed. */
(function () {
  if (!document.documentElement.classList.contains('is-app')) return;

  var isHindi = (document.documentElement.lang || '').toLowerCase().startsWith('hi');
  var suffix = isHindi ? '-hi' : '';

  function renderPosts(containerId, items, limit, fallbackImage) {
    var container = document.getElementById(containerId);
    if (!container || !Array.isArray(items)) return;
    var filtered = items.filter(function (item) {
      if (!item || !item.url) return false;
      return item.url.indexOf('/hi/') === 0 === isHindi;
    }).slice(0, limit);

    if (!filtered.length) return; // Preserve existing fallback link.
    var fragment = document.createDocumentFragment();
    filtered.forEach(function (item) {
      var link = document.createElement('a');
      link.className = 'app-post-item';
      link.href = item.url;
      var photo = document.createElement('img');
      photo.className = 'app-post-thumb';
      photo.loading = 'lazy';
      photo.alt = '';
      photo.src = item.image || item.thumbnail || fallbackImage;
      var title = document.createElement('div');
      title.className = 'app-post-title';
      title.textContent = item.title || (isHindi ? 'पढ़ें' : 'Read Guide');
      link.appendChild(photo);
      link.appendChild(title);
      fragment.appendChild(link);
    });
    container.replaceChildren(fragment);
  }

  fetch('/posts.json')
    .then(function (response) { if (!response.ok) throw Error('Guide feed unavailable'); return response.json(); })
    .then(function (items) { renderPosts('app-recent-guides' + suffix, items, 5, '/assets/images/app/guides-thumb.jpg?v=4'); })
    .catch(function () {});

  fetch('/shield.json')
    .then(function (response) { if (!response.ok) throw Error('Safety feed unavailable'); return response.json(); })
    .then(function (items) { renderPosts('app-recent-safety' + suffix, items, 3, '/assets/images/app/safety-thumb.jpg?v=4'); })
    .catch(function () {});
})();
