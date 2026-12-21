function setupProxy({ tls }) {
  const serverResources = ['/api', '/services', '/management', '/v3/api-docs', '/h2-console', '/health'];
  const sertPaths = [
    '/api/search',
    '/api/position',
    '/api/token',
    '/api/extra',
    '/api/transfers',
    '/api/workflows',
    '/api/bulk',
    '/api/fdr',
  ];

  return [
    {
      context: pathname => pathname.startsWith('/sert/') || sertPaths.some(p => pathname.startsWith(p)),
      pathRewrite: { '^/sert/': '/' },
      // target: `http${tls ? 's' : ''}://localhost:8081`,
      target: 'https://api.dev.platform.pagopa.it/smo/cruscotto-sert/v1',
      secure: false,
      changeOrigin: true,
    },
    {
      context: serverResources,
      // target: `http${tls ? 's' : ''}://localhost:8080`,
      target: 'https://api.dev.platform.pagopa.it/smo/cruscotto/v1',
      secure: false,
      changeOrigin: true,
    },
  ];
}

module.exports = setupProxy;

// function setupProxy({ tls }) {
//   const serverResources = ['/api'];
//   return [
//     {
//       context: serverResources,
//       target: 'https://api.dev.platform.pagopa.it',
//       secure: false,
//       changeOrigin: tls,
//     },
//   ];
// }

// module.exports = setupProxy;
