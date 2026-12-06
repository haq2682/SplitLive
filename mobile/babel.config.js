// NativeWind v5 needs no Babel preset (Metro handles it), and babel-preset-expo adds the worklets plugin itself
module.exports = function (api) {
  api.cache(true);

  return {
    presets: ['babel-preset-expo'],
  };
};
