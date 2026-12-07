(function () {
  var apps = ["devbites", "pokeverse", "nexshop", "socialgallery"];
  var path = window.location.pathname || "/";
  var match = path.match(/^\/projects\/([^/]+)(\/.*)?$/);
  if (match && apps.indexOf(match[1]) !== -1) {
    var slug = match[1];
    var subPath = match[2] || "/";
    var search = window.location.search ? "&" + window.location.search.slice(1) : "";
    var hash = window.location.hash || "";
    window.location.replace(
      "/projects/" + slug + "/?p=" + encodeURIComponent(subPath) + search + hash,
    );
    return;
  }
  window.location.replace("/");
})();
