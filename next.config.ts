import type { NextConfig } from 'next'

const config: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [{ source: '/posts', destination: '/', permanent: false }]
  },
}

export default config
