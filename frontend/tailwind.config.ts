import type { Config } from 'tailwindcss'

const withMT = require("@material-tailwind/react/utils/withMT");

export default withMT({
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#cf0f47',
      },
    },
  },
  plugins: [],
}) as Config;
