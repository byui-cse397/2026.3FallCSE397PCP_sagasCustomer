module.exports = function geojsonSource(source) {
  return 'export default ' + JSON.stringify(source);
};
