module.exports = ({ config }) => ({
  ...config,
  expo: {
    ...config.expo,
    extra: {
      ...config.expo?.extra,
      apiUrl: process.env.EXPO_PUBLIC_API_URL || config.expo?.extra?.apiUrl || 'http://10.0.2.2:4000/api'
    }
  }
});
