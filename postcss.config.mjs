// Used by the webpack build (Windows blocks Next's native compiler on this laptop, so we build with webpack + the WASM compiler).
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
