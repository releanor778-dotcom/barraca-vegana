const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Barraca Vegana API',
      version: '1.0.0',
      description: 'API para gestão de estoque e pratos da Barraca Vegana',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor de desenvolvimento',
      },
    ],
  },
  apis: ['./server.js', './src/**/*.js'],
};

const specs = swaggerJsdoc(options);

module.exports = { specs, swaggerUi };
